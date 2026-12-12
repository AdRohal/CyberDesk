//! TLS certificate inspector.
//!
//! Opens one TLS connection, reads the certificate chain and reports on it. The handshake
//! deliberately continues when verification fails, so broken certificates can still be
//! inspected; the verification result is recorded and reported separately as "trusted".
//! Trust is judged against the Mozilla root list bundled with CyberDesk, not the OS store.
//! No request is sent after the handshake.

use std::net::IpAddr;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use rustls::client::danger::{HandshakeSignatureValid, ServerCertVerified, ServerCertVerifier};
use rustls::client::WebPkiServerVerifier;
use rustls::pki_types::{CertificateDer, ServerName, UnixTime};
use rustls::{
    ClientConfig, DigitallySignedStruct, Error as TlsError, RootCertStore, SignatureScheme,
};
use sha2::{Digest, Sha256};
use tokio::net::TcpStream;
use tokio::time::timeout;
use tokio_rustls::TlsConnector;
use x509_parser::prelude::*;
use x509_parser::public_key::PublicKey;

use crate::errors::AppError;
use crate::models::{CertSummary, TlsFinding, TlsReport};
use crate::services::target::{resolve, validate_host, validate_port};
use crate::AppResult;

const OVERALL_TIMEOUT: Duration = Duration::from_secs(8);
const EXPIRY_WARNING_DAYS: i64 = 30;

pub struct TlsService;

impl TlsService {
    pub async fn inspect(host: &str, port: u32) -> AppResult<TlsReport> {
        let host = validate_host(host)?;
        let port = validate_port(port)?;

        timeout(OVERALL_TIMEOUT, Self::inspect_inner(host.clone(), port))
            .await
            .map_err(|_| AppError::Internal(format!(
                "No answer from {host}:{port} within {} seconds. The name lookup or the connection is too slow, or a firewall is blocking it.",
                OVERALL_TIMEOUT.as_secs()
            )))?
    }

    async fn inspect_inner(host: String, port: u16) -> AppResult<TlsReport> {
        let address = resolve(&host, port).await?;
        let verdict = Arc::new(Mutex::new(None::<String>));
        let config = client_config(verdict.clone())?;

        let started = Instant::now();
        let tcp = TcpStream::connect(address)
            .await
            .map_err(|e| AppError::Internal(format!("Could not connect to {host}:{port}: {e}")))?;
        let server_name = ServerName::try_from(host.clone()).map_err(|_| {
            AppError::Validation(format!("\"{host}\" cannot be used as a TLS server name"))
        })?;
        let stream = TlsConnector::from(Arc::new(config))
            .connect(server_name, tcp)
            .await
            .map_err(|e| AppError::Internal(format!("TLS handshake failed: {e}")))?;
        let handshake_ms = ((started.elapsed().as_secs_f64() * 1000.0) * 10.0).round() / 10.0;

        let (_, connection) = stream.get_ref();
        let protocol = connection
            .protocol_version()
            .map(|v| {
                format!("{v:?}")
                    .replace("TLSv1_", "TLS 1.")
                    .replace("TLSv", "TLS ")
            })
            .unwrap_or_else(|| "unknown".into());
        let cipher_suite = connection
            .negotiated_cipher_suite()
            .map(|c| format!("{:?}", c.suite()))
            .unwrap_or_else(|| "unknown".into());
        let chain: Vec<Vec<u8>> = connection
            .peer_certificates()
            .map(|certs| certs.iter().map(|c| c.as_ref().to_vec()).collect())
            .unwrap_or_default();

        let trust_error = verdict.lock().ok().and_then(|v| v.clone());
        build_report(
            &host,
            port,
            address.ip(),
            protocol,
            cipher_suite,
            &chain,
            trust_error,
            handshake_ms,
        )
    }
}

/// Verifier that checks like a normal client but never aborts the handshake.
#[derive(Debug)]
struct RecordingVerifier {
    inner: Arc<WebPkiServerVerifier>,
    verdict: Arc<Mutex<Option<String>>>,
}

impl ServerCertVerifier for RecordingVerifier {
    fn verify_server_cert(
        &self,
        end_entity: &CertificateDer<'_>,
        intermediates: &[CertificateDer<'_>],
        server_name: &ServerName<'_>,
        ocsp_response: &[u8],
        now: UnixTime,
    ) -> Result<ServerCertVerified, TlsError> {
        if let Err(error) = self.inner.verify_server_cert(
            end_entity,
            intermediates,
            server_name,
            ocsp_response,
            now,
        ) {
            if let Ok(mut slot) = self.verdict.lock() {
                *slot = Some(readable_trust_error(&error));
            }
        }
        Ok(ServerCertVerified::assertion())
    }

    fn verify_tls12_signature(
        &self,
        message: &[u8],
        cert: &CertificateDer<'_>,
        dss: &DigitallySignedStruct,
    ) -> Result<HandshakeSignatureValid, TlsError> {
        self.inner.verify_tls12_signature(message, cert, dss)
    }

    fn verify_tls13_signature(
        &self,
        message: &[u8],
        cert: &CertificateDer<'_>,
        dss: &DigitallySignedStruct,
    ) -> Result<HandshakeSignatureValid, TlsError> {
        self.inner.verify_tls13_signature(message, cert, dss)
    }

    fn supported_verify_schemes(&self) -> Vec<SignatureScheme> {
        self.inner.supported_verify_schemes()
    }
}

fn readable_trust_error(error: &TlsError) -> String {
    let text = format!("{error:?}");
    if text.contains("UnknownIssuer") {
        "The certificate was not issued by a trusted authority".into()
    } else if text.contains("Expired") {
        "The certificate has expired".into()
    } else if text.contains("NotValidYet") {
        "The certificate is not valid yet".into()
    } else if text.contains("NotValidForName") {
        "The certificate is not valid for this host name".into()
    } else {
        format!("Certificate verification failed: {error}")
    }
}

fn client_config(verdict: Arc<Mutex<Option<String>>>) -> AppResult<ClientConfig> {
    // Post-quantum key exchange is irrelevant for reading a certificate, so the plain provider is fine
    #[allow(deprecated)]
    let provider = Arc::new(rustls::crypto::ring::default_provider());
    let roots = RootCertStore {
        roots: webpki_roots::TLS_SERVER_ROOTS.to_vec(),
    };
    let inner = WebPkiServerVerifier::builder_with_provider(Arc::new(roots), provider.clone())
        .build()
        .map_err(|e| AppError::Internal(format!("TLS setup failed: {e}")))?;

    Ok(ClientConfig::builder_with_provider(provider)
        .with_safe_default_protocol_versions()
        .map_err(|e| AppError::Internal(format!("TLS setup failed: {e}")))?
        .dangerous()
        .with_custom_certificate_verifier(Arc::new(RecordingVerifier { inner, verdict }))
        .with_no_client_auth())
}

#[allow(clippy::too_many_arguments)]
fn build_report(
    host: &str,
    port: u16,
    ip: IpAddr,
    protocol: String,
    cipher_suite: String,
    chain: &[Vec<u8>],
    trust_error: Option<String>,
    handshake_ms: f64,
) -> AppResult<TlsReport> {
    let leaf_der = chain
        .first()
        .ok_or_else(|| AppError::Internal("The server did not send a certificate".into()))?;
    let (_, leaf) = parse_x509_certificate(leaf_der)
        .map_err(|e| AppError::Internal(format!("Could not read the certificate: {e}")))?;

    let now = chrono::Utc::now().timestamp();
    let not_after = leaf.validity().not_after.timestamp();
    let not_before = leaf.validity().not_before.timestamp();
    let days_remaining = (not_after - now).div_euclid(86_400);
    let expired = not_after < now;

    let san = subject_alternative_names(&leaf);
    let hostname_matches = host_matches(host, &san, &leaf);
    let self_signed = leaf.subject().as_raw() == leaf.issuer().as_raw();
    let signature_algorithm = signature_name(&leaf.signature_algorithm.algorithm.to_id_string());
    let key_description = key_description(&leaf);
    let trusted = trust_error.is_none();

    let findings = findings(
        trusted,
        &trust_error,
        expired,
        days_remaining,
        hostname_matches,
        self_signed,
        &signature_algorithm,
        &key_description,
        &protocol,
    );

    let chain_summary = chain
        .iter()
        .filter_map(|der| parse_x509_certificate(der).ok())
        .map(|(_, c)| CertSummary {
            subject: c.subject().to_string(),
            issuer: c.issuer().to_string(),
            not_before: format_time(c.validity().not_before.timestamp()),
            not_after: format_time(c.validity().not_after.timestamp()),
        })
        .collect();

    Ok(TlsReport {
        host: host.to_string(),
        port,
        address: ip.to_string(),
        protocol,
        cipher_suite,
        subject: leaf.subject().to_string(),
        issuer: leaf.issuer().to_string(),
        serial: leaf.raw_serial_as_string(),
        not_before: format_time(not_before),
        not_after: format_time(not_after),
        days_remaining,
        expired,
        san,
        signature_algorithm,
        key_description,
        sha256_fingerprint: fingerprint(leaf_der),
        self_signed,
        hostname_matches,
        trusted,
        trust_error,
        chain: chain_summary,
        findings,
        handshake_ms,
        timestamp: chrono::Local::now().to_rfc3339(),
    })
}

fn subject_alternative_names(cert: &X509Certificate<'_>) -> Vec<String> {
    let Ok(Some(ext)) = cert.subject_alternative_name() else {
        return Vec::new();
    };
    ext.value
        .general_names
        .iter()
        .filter_map(|name| match name {
            GeneralName::DNSName(dns) => Some(dns.to_string()),
            GeneralName::IPAddress(bytes) => match bytes.len() {
                4 => <[u8; 4]>::try_from(*bytes)
                    .ok()
                    .map(|b| IpAddr::from(b).to_string()),
                16 => <[u8; 16]>::try_from(*bytes)
                    .ok()
                    .map(|b| IpAddr::from(b).to_string()),
                _ => None,
            },
            _ => None,
        })
        .collect()
}

/// Whether the certificate covers `host` (SAN entries, with single-label wildcards).
pub fn host_matches(host: &str, san: &[String], cert: &X509Certificate<'_>) -> bool {
    let host = host.to_lowercase();
    if san.is_empty() {
        // Legacy certificates without SAN: fall back to the common name
        let common_name = cert
            .subject()
            .iter_common_name()
            .next()
            .and_then(|cn| cn.as_str().ok())
            .map(str::to_lowercase);
        return common_name
            .map(|cn| wildcard_match(&cn, &host))
            .unwrap_or(false);
    }
    san.iter()
        .any(|entry| wildcard_match(&entry.to_lowercase(), &host))
}

pub fn wildcard_match(pattern: &str, host: &str) -> bool {
    if pattern == host {
        return true;
    }
    match (pattern.strip_prefix("*."), host.split_once('.')) {
        (Some(rest), Some((first, host_rest))) => {
            !first.is_empty() && rest == host_rest && !host.parse::<IpAddr>().is_ok()
        }
        _ => false,
    }
}

fn fingerprint(der: &[u8]) -> String {
    Sha256::digest(der)
        .iter()
        .map(|b| format!("{b:02X}"))
        .collect::<Vec<_>>()
        .join(":")
}

fn format_time(timestamp: i64) -> String {
    chrono::DateTime::from_timestamp(timestamp, 0)
        .map(|t| t.format("%Y-%m-%d %H:%M UTC").to_string())
        .unwrap_or_else(|| "unknown".into())
}

fn signature_name(oid: &str) -> String {
    match oid {
        "1.2.840.113549.1.1.5" => "SHA-1 with RSA".into(),
        "1.2.840.113549.1.1.11" => "SHA-256 with RSA".into(),
        "1.2.840.113549.1.1.12" => "SHA-384 with RSA".into(),
        "1.2.840.113549.1.1.13" => "SHA-512 with RSA".into(),
        "1.2.840.113549.1.1.10" => "RSA-PSS".into(),
        "1.2.840.10045.4.3.2" => "ECDSA with SHA-256".into(),
        "1.2.840.10045.4.3.3" => "ECDSA with SHA-384".into(),
        "1.2.840.10045.4.3.4" => "ECDSA with SHA-512".into(),
        "1.3.101.112" => "Ed25519".into(),
        "1.2.840.113549.1.1.4" => "MD5 with RSA".into(),
        other => other.to_string(),
    }
}

fn key_description(cert: &X509Certificate<'_>) -> String {
    match cert.public_key().parsed() {
        Ok(PublicKey::RSA(rsa)) => format!("RSA {} bit", rsa.key_size()),
        Ok(PublicKey::EC(ec)) => format!("Elliptic curve {} bit", ec.key_size()),
        Ok(_) => "Other key type".into(),
        Err(_) => "Unknown".into(),
    }
}

#[allow(clippy::too_many_arguments)]
fn findings(
    trusted: bool,
    trust_error: &Option<String>,
    expired: bool,
    days_remaining: i64,
    hostname_matches: bool,
    self_signed: bool,
    signature: &str,
    key: &str,
    protocol: &str,
) -> Vec<TlsFinding> {
    let mut out = Vec::new();
    fn add(out: &mut Vec<TlsFinding>, severity: &str, message: String) {
        out.push(TlsFinding {
            severity: severity.into(),
            message,
        });
    }

    if expired {
        add(
            &mut out,
            "critical",
            "The certificate has expired. Browsers will refuse the connection.".into(),
        );
    } else if days_remaining <= EXPIRY_WARNING_DAYS {
        add(
            &mut out,
            "warning",
            format!("The certificate expires in {days_remaining} day(s). Renew it soon."),
        );
    }
    if !hostname_matches {
        add(
            &mut out,
            "critical",
            "The certificate does not cover this host name.".into(),
        );
    }
    if self_signed {
        add(
            &mut out,
            "warning",
            "Self-signed certificate: no outside authority vouches for it.".into(),
        );
    } else if !trusted && !expired && hostname_matches {
        if let Some(reason) = trust_error {
            add(&mut out, "critical", format!("{reason}."));
        }
    }
    if signature.contains("SHA-1") || signature.contains("MD5") {
        add(
            &mut out,
            "critical",
            format!("Weak signature algorithm ({signature})."),
        );
    }
    if let Some(bits) = key
        .strip_prefix("RSA ")
        .and_then(|r| r.split(' ').next())
        .and_then(|b| b.parse::<u32>().ok())
    {
        if bits < 2048 {
            add(
                &mut out,
                "critical",
                format!("RSA key is only {bits} bit. Use at least 2048."),
            );
        }
    }
    if protocol.contains("1.2") || protocol.contains("1.3") {
        add(&mut out, "info", format!("Negotiated {protocol}."));
    }
    if out.iter().all(|f| f.severity == "info") {
        add(
            &mut out,
            "info",
            "No problems found with this certificate.".into(),
        );
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn wildcard_covers_exactly_one_label() {
        assert!(wildcard_match("*.example.com", "www.example.com"));
        assert!(!wildcard_match("*.example.com", "example.com"));
        assert!(!wildcard_match("*.example.com", "a.b.example.com"));
        assert!(!wildcard_match("*.example.com", ".example.com"));
        assert!(wildcard_match("example.com", "example.com"));
        assert!(
            !wildcard_match("*.0.0.1", "127.0.0.1"),
            "wildcards never match IP addresses"
        );
    }

    #[test]
    fn signature_names_are_readable() {
        assert_eq!(signature_name("1.2.840.113549.1.1.11"), "SHA-256 with RSA");
        assert_eq!(signature_name("9.9.9"), "9.9.9");
    }

    #[test]
    fn findings_flag_the_serious_problems() {
        let f = findings(
            false,
            &Some("The certificate has expired".into()),
            true,
            -3,
            false,
            false,
            "SHA-1 with RSA",
            "RSA 1024 bit",
            "TLS 1.2",
        );
        let critical = f.iter().filter(|x| x.severity == "critical").count();
        assert!(
            critical >= 4,
            "expired + wrong host + SHA-1 + 1024-bit key, got {critical}"
        );

        let clean = findings(
            true,
            &None,
            false,
            200,
            true,
            false,
            "SHA-256 with RSA",
            "RSA 2048 bit",
            "TLS 1.3",
        );
        assert!(clean.iter().all(|x| x.severity == "info"));
    }

    #[test]
    fn fingerprint_is_colon_separated_sha256() {
        let fp = fingerprint(b"abc");
        assert_eq!(fp.split(':').count(), 32);
        assert!(fp.starts_with("BA:78:16:BF"));
    }
}

/// Needs internet access; run with `cargo test -- --ignored`.
#[cfg(test)]
mod live_tests {
    use super::*;

    #[tokio::test]
    #[ignore]
    async fn reads_a_real_certificate() {
        let r = TlsService::inspect("example.com", 443).await.unwrap();
        println!("{r:#?}");
        assert!(r.trusted, "{:?}", r.trust_error);
        assert!(r.hostname_matches && !r.expired);
        assert!(r.protocol.starts_with("TLS 1."));
        assert!(!r.chain.is_empty());
    }

    #[tokio::test]
    #[ignore]
    async fn flags_a_bad_certificate() {
        let r = TlsService::inspect("expired.badssl.com", 443)
            .await
            .unwrap();
        assert!(r.expired && !r.trusted);
        assert!(r.findings.iter().any(|f| f.severity == "critical"));
        let wrong = TlsService::inspect("wrong.host.badssl.com", 443)
            .await
            .unwrap();
        assert!(!wrong.hostname_matches);
    }
}
