//! Validation of user-supplied network targets.
//!
//! Every diagnostics command passes host names and ports through here first, so the rules
//! are the same everywhere and are checked in the backend, not only in the UI.

use std::net::{IpAddr, SocketAddr};

use tokio::net::lookup_host;

use crate::errors::AppError;
use crate::AppResult;

const MAX_HOST_LEN: usize = 253;

/// Accepts an IPv4/IPv6 address or an ASCII host name; returns it trimmed and without a
/// trailing dot. Rejects URLs, paths, ports, spaces and anything else that is not a host.
pub fn validate_host(input: &str) -> AppResult<String> {
    let host = input.trim().trim_end_matches('.');

    if host.is_empty() {
        return Err(AppError::Validation(
            "Enter a host name or IP address".into(),
        ));
    }
    if host.len() > MAX_HOST_LEN {
        return Err(AppError::Validation("The host name is too long".into()));
    }
    if host.parse::<IpAddr>().is_ok() {
        return Ok(host.to_string());
    }
    if !host.is_ascii() {
        return Err(AppError::Validation(
            "Use the ASCII (punycode) form of international host names".into(),
        ));
    }
    if host.contains("://") || host.contains('/') {
        return Err(AppError::Validation(
            "Enter only the host name, without http:// or a path".into(),
        ));
    }

    for label in host.split('.') {
        let valid_chars = label
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');
        if label.is_empty()
            || label.len() > 63
            || !valid_chars
            || label.starts_with('-')
            || label.ends_with('-')
        {
            return Err(AppError::Validation(format!(
                "\"{host}\" is not a valid host name"
            )));
        }
    }

    Ok(host.to_string())
}

pub fn validate_port(port: u32) -> AppResult<u16> {
    u16::try_from(port)
        .ok()
        .filter(|p| *p != 0)
        .ok_or_else(|| AppError::Validation("Ports must be between 1 and 65535".into()))
}

/// Resolves a validated host to one address, preferring IPv4.
pub async fn resolve(host: &str, port: u16) -> AppResult<SocketAddr> {
    let addrs: Vec<SocketAddr> = lookup_host((host, port))
        .await
        .map_err(|_| AppError::NotFound(format!("Could not resolve \"{host}\"")))?
        .collect();

    addrs
        .iter()
        .find(|a| a.is_ipv4())
        .or_else(|| addrs.first())
        .copied()
        .ok_or_else(|| AppError::NotFound(format!("\"{host}\" has no address")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_hosts_and_ips() {
        assert_eq!(validate_host(" Example.com. ").unwrap(), "Example.com");
        assert_eq!(validate_host("192.168.1.1").unwrap(), "192.168.1.1");
        assert_eq!(validate_host("2001:db8::1").unwrap(), "2001:db8::1");
        assert_eq!(
            validate_host("_dmarc.example.com").unwrap(),
            "_dmarc.example.com"
        );
    }

    #[test]
    fn rejects_things_that_are_not_hosts() {
        for bad in [
            "",
            "   ",
            "https://example.com",
            "example.com/path",
            "exa mple.com",
            "-bad.com",
            "bad-.com",
            "a..b",
            "example.com:443",
            "münchen.de",
            "a;rm -rf /",
            "$(whoami).com",
        ] {
            assert!(validate_host(bad).is_err(), "{bad:?} should be rejected");
        }
        assert!(validate_host(&"a".repeat(64)).is_err());
        assert!(validate_host(&format!("{}.com", "a.".repeat(130))).is_err());
    }

    #[test]
    fn ports_must_be_1_to_65535() {
        assert_eq!(validate_port(443).unwrap(), 443);
        assert_eq!(validate_port(65535).unwrap(), 65535);
        assert!(validate_port(0).is_err());
        assert!(validate_port(65536).is_err());
    }
}
