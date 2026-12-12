//! DNS lookups with a built-in resolver (no nslookup/dig processes).

use std::net::IpAddr;
use std::sync::Arc;
use std::time::{Duration, Instant};

use hickory_resolver::config::ResolverConfig;
use hickory_resolver::name_server::TokioConnectionProvider;
use hickory_resolver::proto::rr::RecordType;
use hickory_resolver::{Resolver, TokioResolver};
use tokio::task::JoinSet;

use crate::errors::AppError;
use crate::models::{DnsLookupResult, DnsRecord, DnsTypeError};
use crate::services::target::validate_host;
use crate::AppResult;

const ALLOWED_TYPES: [&str; 9] = ["A", "AAAA", "MX", "TXT", "NS", "CNAME", "SOA", "CAA", "PTR"];

pub struct DnsService;

impl DnsService {
    /// Looks up the given record types. `resolver` is "system", "cloudflare", "google" or "quad9".
    /// For PTR the query must be an IP address (reverse lookup).
    pub async fn lookup(
        query: &str,
        record_types: Vec<String>,
        resolver: &str,
    ) -> AppResult<DnsLookupResult> {
        let query = validate_host(query)?;
        let types = normalize_types(record_types)?;
        let resolver_name = resolver.trim().to_lowercase();
        let client = Arc::new(build_resolver(&resolver_name)?);

        let started = Instant::now();
        let mut tasks = JoinSet::new();
        for record_type in types {
            let client = client.clone();
            let query = query.clone();
            tasks.spawn(async move {
                (
                    record_type.clone(),
                    lookup_one(&client, &query, &record_type).await,
                )
            });
        }

        let mut records = Vec::new();
        let mut errors = Vec::new();
        while let Some(Ok((record_type, outcome))) = tasks.join_next().await {
            match outcome {
                Ok(mut found) => records.append(&mut found),
                Err(message) => errors.push(DnsTypeError {
                    record_type,
                    message,
                }),
            }
        }
        records.sort_by(|a, b| {
            type_rank(&a.record_type)
                .cmp(&type_rank(&b.record_type))
                .then(a.value.cmp(&b.value))
        });
        errors.sort_by(|a, b| a.record_type.cmp(&b.record_type));

        Ok(DnsLookupResult {
            query,
            resolver: resolver_name,
            records,
            errors,
            elapsed_ms: ((started.elapsed().as_secs_f64() * 1000.0) * 10.0).round() / 10.0,
            timestamp: chrono::Local::now().to_rfc3339(),
        })
    }
}

fn normalize_types(requested: Vec<String>) -> AppResult<Vec<String>> {
    if requested.is_empty() {
        return Err(AppError::Validation(
            "Choose at least one record type".into(),
        ));
    }
    let mut out: Vec<String> = Vec::new();
    for item in requested {
        let upper = item.trim().to_uppercase();
        if !ALLOWED_TYPES.contains(&upper.as_str()) {
            return Err(AppError::Validation(format!(
                "Unsupported record type: {item}"
            )));
        }
        if !out.contains(&upper) {
            out.push(upper);
        }
    }
    Ok(out)
}

fn build_resolver(name: &str) -> AppResult<TokioResolver> {
    let mut builder = match name {
        "" | "system" => Resolver::builder_tokio().map_err(|e| {
            AppError::Internal(format!("Could not read the system DNS settings: {e}"))
        })?,
        "cloudflare" => Resolver::builder_with_config(
            ResolverConfig::cloudflare(),
            TokioConnectionProvider::default(),
        ),
        "google" => Resolver::builder_with_config(
            ResolverConfig::google(),
            TokioConnectionProvider::default(),
        ),
        "quad9" => Resolver::builder_with_config(
            ResolverConfig::quad9(),
            TokioConnectionProvider::default(),
        ),
        other => return Err(AppError::Validation(format!("Unknown resolver: {other}"))),
    };
    let options = builder.options_mut();
    options.timeout = Duration::from_secs(4);
    options.attempts = 2;
    Ok(builder.build())
}

async fn lookup_one(
    client: &TokioResolver,
    query: &str,
    record_type: &str,
) -> Result<Vec<DnsRecord>, String> {
    let (name, kind) = if record_type == "PTR" {
        let ip: IpAddr = query
            .parse()
            .map_err(|_| "Reverse lookup (PTR) needs an IP address".to_string())?;
        (reverse_name(ip), RecordType::PTR)
    } else {
        (
            format!("{query}."),
            record_type
                .parse::<RecordType>()
                .map_err(|e| e.to_string())?,
        )
    };

    match client.lookup(name, kind).await {
        Ok(found) => Ok(found
            .record_iter()
            .filter(|r| r.record_type() == kind)
            .map(|r| DnsRecord {
                record_type: record_type.to_string(),
                name: r.name().to_string().trim_end_matches('.').to_string(),
                ttl: r.ttl(),
                value: r.data().to_string().trim_end_matches('.').to_string(),
            })
            .collect()),
        // "No such record" is an ordinary answer, not a failure
        Err(e) if e.is_no_records_found() || e.is_nx_domain() => Ok(Vec::new()),
        Err(e) => Err(e.to_string()),
    }
}

/// 1.2.3.4 -> 4.3.2.1.in-addr.arpa. ; IPv6 uses the nibble form under ip6.arpa.
pub fn reverse_name(ip: IpAddr) -> String {
    match ip {
        IpAddr::V4(v4) => {
            let o = v4.octets();
            format!("{}.{}.{}.{}.in-addr.arpa.", o[3], o[2], o[1], o[0])
        }
        IpAddr::V6(v6) => {
            let nibbles: Vec<String> = v6
                .octets()
                .iter()
                .rev()
                .flat_map(|b| [format!("{:x}", b & 0x0f), format!("{:x}", b >> 4)])
                .collect();
            format!("{}.ip6.arpa.", nibbles.join("."))
        }
    }
}

fn type_rank(record_type: &str) -> usize {
    ALLOWED_TYPES
        .iter()
        .position(|t| *t == record_type)
        .unwrap_or(usize::MAX)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reverse_names() {
        assert_eq!(
            reverse_name("192.0.2.10".parse().unwrap()),
            "10.2.0.192.in-addr.arpa."
        );
        let v6 = reverse_name("2001:db8::1".parse().unwrap());
        assert!(v6.starts_with("1.0.0.0.") && v6.ends_with("8.b.d.0.1.0.0.2.ip6.arpa."));
        assert_eq!(v6.matches('.').count(), 32 + 2);
    }

    #[test]
    fn record_types_are_checked_and_deduplicated() {
        assert_eq!(
            normalize_types(vec!["a".into(), "A".into(), " mx ".into()]).unwrap(),
            vec!["A", "MX"]
        );
        assert!(normalize_types(vec![]).is_err());
        assert!(
            normalize_types(vec!["AXFR".into()]).is_err(),
            "zone transfers are not offered"
        );
    }

    #[test]
    fn unknown_resolver_is_refused() {
        assert!(build_resolver("evil.example").is_err());
    }
}

/// Needs internet access; run with `cargo test -- --ignored`.
#[cfg(test)]
mod live_tests {
    use super::*;

    #[tokio::test]
    #[ignore]
    async fn resolves_real_records_with_each_resolver() {
        for resolver in ["system", "cloudflare", "google"] {
            let r = DnsService::lookup(
                "example.com",
                vec!["A".into(), "MX".into(), "NS".into(), "TXT".into()],
                resolver,
            )
            .await
            .unwrap();
            println!(
                "{resolver}: {} records, errors {:?}",
                r.records.len(),
                r.errors
            );
            assert!(r.records.iter().any(|x| x.record_type == "A"), "{resolver}");
        }
        let ptr = DnsService::lookup("1.1.1.1", vec!["PTR".into()], "cloudflare")
            .await
            .unwrap();
        println!("{:?}", ptr.records);
        let missing = DnsService::lookup(
            "does-not-exist-cyberdesk.example",
            vec!["A".into()],
            "cloudflare",
        )
        .await
        .unwrap();
        assert!(missing.records.is_empty() && missing.errors.is_empty());
    }
}
