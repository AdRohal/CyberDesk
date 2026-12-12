//! Network diagnostics: TCP latency, port check and interface details.
//!
//! Everything uses native sockets and OS APIs. No ping/tracert/netstat processes are started.
//! Latency is measured as TCP connect time, which needs no elevated privileges (ICMP would).

use std::io::ErrorKind;
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::{Duration, Instant};

use tokio::net::TcpStream;
use tokio::sync::Semaphore;
use tokio::task::JoinSet;
use tokio::time::{sleep, timeout};

use crate::errors::AppError;
use crate::models::{InterfaceDetails, LatencyResult, PortCheckResult, PortStatus, ProbeAttempt};
use crate::services::target::{resolve, validate_host, validate_port};
use crate::AppResult;

pub const MAX_PROBES: u32 = 10;
pub const MAX_PORTS: usize = 32;
const MIN_TIMEOUT_MS: u64 = 200;
const MAX_TIMEOUT_MS: u64 = 5_000;
const PORT_CHECK_CONCURRENCY: usize = 8;
const PROBE_GAP: Duration = Duration::from_millis(150);

pub struct DiagnosticsService;

impl DiagnosticsService {
    /// Measures TCP connect time to host:port, `count` times.
    pub async fn tcp_latency(
        host: &str,
        port: u32,
        count: u32,
        timeout_ms: u64,
    ) -> AppResult<LatencyResult> {
        let host = validate_host(host)?;
        let port = validate_port(port)?;
        if count == 0 || count > MAX_PROBES {
            return Err(AppError::Validation(format!(
                "Use between 1 and {MAX_PROBES} probes"
            )));
        }
        let limit = clamp_timeout(timeout_ms);
        let address = resolve(&host, port).await?;

        let mut attempts = Vec::with_capacity(count as usize);
        for seq in 1..=count {
            attempts.push(probe(address, seq, limit).await);
            if seq < count {
                sleep(PROBE_GAP).await;
            }
        }

        let times: Vec<f64> = attempts.iter().filter_map(|a| a.ms).collect();
        let stats = Stats::from(&times);
        let received = times.len() as u32;

        Ok(LatencyResult {
            host,
            port,
            address: address.ip().to_string(),
            sent: count,
            received,
            loss_percent: round1((count - received) as f64 * 100.0 / count as f64),
            min_ms: stats.min,
            avg_ms: stats.avg,
            max_ms: stats.max,
            jitter_ms: stats.jitter,
            attempts,
            timestamp: chrono::Local::now().to_rfc3339(),
        })
    }

    /// Checks which of the given TCP ports accept a connection.
    pub async fn port_check(
        host: &str,
        ports: Vec<u32>,
        timeout_ms: u64,
    ) -> AppResult<PortCheckResult> {
        let host = validate_host(host)?;
        if ports.is_empty() {
            return Err(AppError::Validation("Add at least one port".into()));
        }
        if ports.len() > MAX_PORTS {
            return Err(AppError::Validation(format!(
                "Check at most {MAX_PORTS} ports at a time"
            )));
        }

        let mut unique: Vec<u16> = Vec::new();
        for port in ports {
            let port = validate_port(port)?;
            if !unique.contains(&port) {
                unique.push(port);
            }
        }

        let limit = clamp_timeout(timeout_ms);
        let first = resolve(&host, unique[0]).await?;
        let ip = first.ip();

        let gate = Arc::new(Semaphore::new(PORT_CHECK_CONCURRENCY));
        let mut tasks = JoinSet::new();
        for port in unique {
            let gate = gate.clone();
            tasks.spawn(async move {
                let _permit = gate.acquire().await;
                check_port(SocketAddr::new(ip, port), limit).await
            });
        }

        let mut results = Vec::new();
        while let Some(joined) = tasks.join_next().await {
            if let Ok(status) = joined {
                results.push(status);
            }
        }
        results.sort_by_key(|p| p.port);
        let open_count = results.iter().filter(|p| p.state == "open").count() as u32;

        Ok(PortCheckResult {
            host,
            address: ip.to_string(),
            ports: results,
            open_count,
            timestamp: chrono::Local::now().to_rfc3339(),
        })
    }

    /// Every network adapter with its addresses, state and counters.
    pub fn interfaces() -> Vec<InterfaceDetails> {
        let mut list: Vec<InterfaceDetails> = netdev::get_interfaces()
            .into_iter()
            .map(|i| InterfaceDetails {
                kind: format!("{:?}", i.if_type),
                mac: i.mac_addr.map(|m| m.to_string()),
                ipv4: i
                    .ipv4
                    .iter()
                    .map(|n| format!("{}/{}", n.addr(), n.prefix_len()))
                    .collect(),
                ipv6: i
                    .ipv6
                    .iter()
                    .map(|n| format!("{}/{}", n.addr(), n.prefix_len()))
                    .collect(),
                is_up: i.is_up(),
                is_default: i.default,
                is_loopback: i.is_loopback(),
                mtu: i.mtu,
                link_speed_mbps: i
                    .transmit_speed
                    .map(|bps| bps / 1_000_000)
                    .filter(|m| *m > 0),
                gateway: i.gateway.as_ref().and_then(|g| {
                    g.ipv4
                        .first()
                        .map(|a| a.to_string())
                        .or_else(|| g.ipv6.first().map(|a| a.to_string()))
                }),
                dns_servers: i.dns_servers.iter().map(|d| d.to_string()).collect(),
                rx_bytes: i.stats.as_ref().map(|s| s.rx_bytes),
                tx_bytes: i.stats.as_ref().map(|s| s.tx_bytes),
                friendly_name: i.friendly_name,
                description: i.description,
                name: i.name,
            })
            .collect();

        // Default route first, then active adapters, then the rest
        list.sort_by_key(|i| (!i.is_default, !i.is_up, i.is_loopback));
        list
    }
}

async fn probe(address: SocketAddr, seq: u32, limit: Duration) -> ProbeAttempt {
    let started = Instant::now();
    match timeout(limit, TcpStream::connect(address)).await {
        Ok(Ok(_)) => ProbeAttempt {
            seq,
            ok: true,
            ms: Some(round2(elapsed_ms(started))),
            error: None,
        },
        Ok(Err(e)) => ProbeAttempt {
            seq,
            ok: false,
            ms: None,
            error: Some(describe(&e)),
        },
        Err(_) => ProbeAttempt {
            seq,
            ok: false,
            ms: None,
            error: Some("Timed out".into()),
        },
    }
}

async fn check_port(address: SocketAddr, limit: Duration) -> PortStatus {
    let port = address.port();
    let started = Instant::now();
    let (state, ms) = match timeout(limit, TcpStream::connect(address)).await {
        Ok(Ok(_)) => ("open", Some(round2(elapsed_ms(started)))),
        Ok(Err(e)) if e.kind() == ErrorKind::ConnectionRefused => {
            ("closed", Some(round2(elapsed_ms(started))))
        }
        _ => ("filtered", None),
    };
    PortStatus {
        port,
        service: service_name(port).map(str::to_string),
        state: state.into(),
        ms,
    }
}

fn describe(error: &std::io::Error) -> String {
    match error.kind() {
        ErrorKind::ConnectionRefused => "Connection refused".into(),
        ErrorKind::TimedOut => "Timed out".into(),
        _ => error.to_string(),
    }
}

fn clamp_timeout(ms: u64) -> Duration {
    Duration::from_millis(ms.clamp(MIN_TIMEOUT_MS, MAX_TIMEOUT_MS))
}

fn elapsed_ms(started: Instant) -> f64 {
    started.elapsed().as_secs_f64() * 1000.0
}

fn round1(v: f64) -> f64 {
    (v * 10.0).round() / 10.0
}

fn round2(v: f64) -> f64 {
    (v * 100.0).round() / 100.0
}

/// Well-known service for a port, for display only.
pub fn service_name(port: u16) -> Option<&'static str> {
    Some(match port {
        20 | 21 => "FTP",
        22 => "SSH",
        23 => "Telnet",
        25 => "SMTP",
        53 => "DNS",
        80 => "HTTP",
        110 => "POP3",
        123 => "NTP",
        143 => "IMAP",
        389 => "LDAP",
        443 => "HTTPS",
        445 => "SMB",
        465 | 587 => "SMTP (TLS)",
        636 => "LDAPS",
        993 => "IMAPS",
        995 => "POP3S",
        1433 => "SQL Server",
        3306 => "MySQL",
        3389 => "RDP",
        5432 => "PostgreSQL",
        5900 => "VNC",
        6379 => "Redis",
        8080 | 8000 | 8888 => "HTTP (alt)",
        8443 => "HTTPS (alt)",
        27017 => "MongoDB",
        _ => return None,
    })
}

struct Stats {
    min: Option<f64>,
    avg: Option<f64>,
    max: Option<f64>,
    jitter: Option<f64>,
}

impl Stats {
    fn from(times: &[f64]) -> Self {
        if times.is_empty() {
            return Stats {
                min: None,
                avg: None,
                max: None,
                jitter: None,
            };
        }
        let min = times.iter().copied().fold(f64::INFINITY, f64::min);
        let max = times.iter().copied().fold(f64::NEG_INFINITY, f64::max);
        let avg = times.iter().sum::<f64>() / times.len() as f64;
        // Jitter: mean absolute difference between consecutive probes
        let jitter = (times.len() > 1).then(|| {
            let total: f64 = times.windows(2).map(|w| (w[1] - w[0]).abs()).sum();
            total / (times.len() - 1) as f64
        });
        Stats {
            min: Some(round2(min)),
            avg: Some(round2(avg)),
            max: Some(round2(max)),
            jitter: jitter.map(round2),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tokio::net::TcpListener;

    #[test]
    fn stats_min_avg_max_and_jitter() {
        let s = Stats::from(&[10.0, 20.0, 15.0]);
        assert_eq!((s.min, s.avg, s.max), (Some(10.0), Some(15.0), Some(20.0)));
        assert_eq!(s.jitter, Some(7.5)); // (10 + 5) / 2
        assert!(Stats::from(&[]).avg.is_none());
        assert!(Stats::from(&[5.0]).jitter.is_none());
    }

    #[tokio::test]
    async fn latency_against_a_local_listener_has_no_loss() {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port() as u32;
        tokio::spawn(async move {
            loop {
                let _ = listener.accept().await;
            }
        });

        let r = DiagnosticsService::tcp_latency("127.0.0.1", port, 3, 1000)
            .await
            .unwrap();
        assert_eq!((r.sent, r.received, r.loss_percent), (3, 3, 0.0));
        assert!(r.avg_ms.is_some());
    }

    #[tokio::test]
    async fn port_check_tells_open_from_closed() {
        let open = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let open_port = open.local_addr().unwrap().port();
        tokio::spawn(async move {
            loop {
                let _ = open.accept().await;
            }
        });
        // a port that was just free: nothing listens on it any more
        let closed_port = {
            let l = TcpListener::bind("127.0.0.1:0").await.unwrap();
            l.local_addr().unwrap().port()
        };

        let r = DiagnosticsService::port_check(
            "127.0.0.1",
            vec![open_port as u32, closed_port as u32, open_port as u32],
            1000,
        )
        .await
        .unwrap();
        assert_eq!(r.ports.len(), 2, "duplicates are merged");
        assert_eq!(r.open_count, 1);
        assert!(r
            .ports
            .iter()
            .any(|p| p.port == open_port && p.state == "open"));
        assert!(r
            .ports
            .iter()
            .any(|p| p.port == closed_port && p.state != "open"));
    }

    #[tokio::test]
    async fn bad_input_is_rejected_before_any_connection() {
        assert!(DiagnosticsService::tcp_latency("not a host", 80, 1, 500)
            .await
            .is_err());
        assert!(DiagnosticsService::tcp_latency("127.0.0.1", 0, 1, 500)
            .await
            .is_err());
        assert!(DiagnosticsService::tcp_latency("127.0.0.1", 80, 0, 500)
            .await
            .is_err());
        assert!(DiagnosticsService::tcp_latency("127.0.0.1", 80, 11, 500)
            .await
            .is_err());
        assert!(DiagnosticsService::port_check("127.0.0.1", vec![], 500)
            .await
            .is_err());
        assert!(
            DiagnosticsService::port_check("127.0.0.1", (1..=40).collect(), 500)
                .await
                .is_err()
        );
    }

    #[test]
    fn interfaces_include_a_loopback() {
        assert!(DiagnosticsService::interfaces()
            .iter()
            .any(|i| i.is_loopback));
    }
}
