use std::net::{Ipv4Addr, Ipv6Addr, SocketAddr};
use std::time::Duration;

use tokio::net::TcpStream;
use tokio::time::timeout;

use crate::models::network::NetworkInfo;
use crate::AppResult;

/// Public endpoints used only to check that an outbound connection works.
/// Nothing is sent: the connection is opened and closed.
const CONNECTIVITY_PROBES: [([u8; 4], u16); 2] = [([1, 1, 1, 1], 443), ([8, 8, 8, 8], 53)];
const PROBE_TIMEOUT: Duration = Duration::from_millis(2000);

/// Network Information Service
///
/// Reads the network configuration of the machine with native OS APIs (through the
/// `netdev` crate), the same way on Windows and Linux. No shell commands are started.
pub struct NetworkService;

/// What we learn about the default (active) network interface.
#[derive(Debug, Default, PartialEq, Eq)]
struct InterfaceSnapshot {
    name: Option<String>,
    ipv4: Option<String>,
    ipv6: Option<String>,
    dns_servers: Vec<String>,
    gateway: Option<String>,
}

impl NetworkService {
    /// Get comprehensive network information
    pub async fn get_network_info() -> AppResult<NetworkInfo> {
        let hostname = Self::get_hostname()?;

        // Reading the adapters is blocking OS work, so keep it off the async workers.
        // The connectivity probe runs at the same time instead of after it.
        let (snapshot, is_internet_connected) = tokio::join!(
            async {
                tokio::task::spawn_blocking(Self::read_default_interface)
                    .await
                    .unwrap_or_default()
            },
            Self::check_internet_connectivity()
        );

        Ok(NetworkInfo {
            hostname,
            ipv4: snapshot.ipv4,
            ipv6: snapshot.ipv6,
            dns_servers: snapshot.dns_servers,
            default_gateway: snapshot.gateway,
            active_interface: snapshot.name,
            is_internet_connected,
            public_ip: None,
        })
    }

    /// Get system hostname
    fn get_hostname() -> AppResult<String> {
        match hostname::get() {
            Ok(hostname_osstr) => match hostname_osstr.into_string() {
                Ok(hostname_string) => Ok(hostname_string),
                Err(_) => Err("Failed to parse hostname as UTF-8".into()),
            },
            Err(_) => Err("Failed to get hostname from system".into()),
        }
    }

    /// Reads the default interface from the OS. Returns an empty snapshot when there is none
    /// (for example when the machine is offline), instead of failing the whole dashboard.
    fn read_default_interface() -> InterfaceSnapshot {
        match netdev::get_default_interface() {
            Ok(interface) => Self::snapshot_from(&interface),
            Err(reason) => {
                log::debug!("No default network interface: {reason}");
                InterfaceSnapshot::default()
            }
        }
    }

    fn snapshot_from(interface: &netdev::Interface) -> InterfaceSnapshot {
        let v4: Vec<Ipv4Addr> = interface.ipv4.iter().map(|net| net.addr()).collect();
        let v6: Vec<Ipv6Addr> = interface.ipv6.iter().map(|net| net.addr()).collect();

        let gateway = interface.gateway.as_ref().and_then(|device| {
            device
                .ipv4
                .first()
                .map(|ip| ip.to_string())
                .or_else(|| device.ipv6.first().map(|ip| ip.to_string()))
        });

        // Windows gives a readable name ("Wi-Fi"); elsewhere the system name ("eth0") is used.
        let name = interface
            .friendly_name
            .clone()
            .filter(|n| !n.trim().is_empty())
            .or_else(|| Some(interface.name.clone()).filter(|n| !n.trim().is_empty()));

        InterfaceSnapshot {
            name,
            ipv4: Self::preferred_ipv4(&v4).map(|ip| ip.to_string()),
            ipv6: Self::preferred_ipv6(&v6).map(|ip| ip.to_string()),
            dns_servers: unique_in_order(interface.dns_servers.iter().map(|ip| ip.to_string())),
            gateway,
        }
    }

    /// The address worth showing: not loopback, not self-assigned (169.254.x.x).
    fn preferred_ipv4(addresses: &[Ipv4Addr]) -> Option<Ipv4Addr> {
        addresses
            .iter()
            .copied()
            .find(|ip| !ip.is_loopback() && !ip.is_link_local() && !ip.is_unspecified())
    }

    /// Prefers a global address over a unique-local one (fc00::/7); never shows loopback or link-local (fe80::/10).
    fn preferred_ipv6(addresses: &[Ipv6Addr]) -> Option<Ipv6Addr> {
        let usable = |ip: &&Ipv6Addr| {
            !ip.is_loopback() && !ip.is_unspecified() && (ip.segments()[0] & 0xffc0) != 0xfe80
        };
        let is_unique_local = |ip: &Ipv6Addr| (ip.segments()[0] & 0xfe00) == 0xfc00;

        addresses
            .iter()
            .filter(usable)
            .find(|ip| !is_unique_local(ip))
            .or_else(|| addresses.iter().find(usable))
            .copied()
    }

    /// Whether an outbound connection to the internet can be opened right now.
    async fn check_internet_connectivity() -> bool {
        for (octets, port) in CONNECTIVITY_PROBES {
            let target = SocketAddr::from((octets, port));
            if let Ok(Ok(_)) = timeout(PROBE_TIMEOUT, TcpStream::connect(target)).await {
                return true;
            }
        }
        false
    }
}

/// Removes repeats but keeps the order (Windows can list the same DNS server twice).
fn unique_in_order(items: impl Iterator<Item = String>) -> Vec<String> {
    let mut seen = std::collections::HashSet::new();
    items.filter(|item| seen.insert(item.clone())).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn v4(a: u8, b: u8, c: u8, d: u8) -> Ipv4Addr {
        Ipv4Addr::new(a, b, c, d)
    }

    #[test]
    fn ipv4_skips_loopback_and_self_assigned() {
        let addresses = [v4(127, 0, 0, 1), v4(169, 254, 10, 3), v4(192, 168, 1, 24)];
        assert_eq!(
            NetworkService::preferred_ipv4(&addresses),
            Some(v4(192, 168, 1, 24))
        );
    }

    #[test]
    fn ipv4_is_none_when_nothing_is_usable() {
        assert_eq!(
            NetworkService::preferred_ipv4(&[v4(127, 0, 0, 1), v4(0, 0, 0, 0)]),
            None
        );
        assert_eq!(NetworkService::preferred_ipv4(&[]), None);
    }

    #[test]
    fn ipv6_prefers_a_global_address_over_unique_local() {
        let unique_local: Ipv6Addr = "fd12:3456:789a::1".parse().unwrap();
        let global: Ipv6Addr = "2001:db8::42".parse().unwrap();
        let link_local: Ipv6Addr = "fe80::1".parse().unwrap();

        assert_eq!(
            NetworkService::preferred_ipv6(&[link_local, unique_local, global]),
            Some(global)
        );
        // with nothing better, a unique-local address is still shown
        assert_eq!(
            NetworkService::preferred_ipv6(&[link_local, unique_local]),
            Some(unique_local)
        );
    }

    #[test]
    fn ipv6_never_shows_link_local_or_loopback() {
        let link_local: Ipv6Addr = "fe80::abcd".parse().unwrap();
        assert_eq!(
            NetworkService::preferred_ipv6(&[link_local, Ipv6Addr::LOCALHOST]),
            None
        );
    }

    #[test]
    fn repeated_dns_servers_are_listed_once_in_order() {
        let list = unique_in_order(
            ["fe80::1", "192.168.1.1", "fe80::1"]
                .into_iter()
                .map(String::from),
        );
        assert_eq!(list, vec!["fe80::1", "192.168.1.1"]);
    }

    #[test]
    fn snapshot_is_empty_without_an_interface() {
        assert_eq!(InterfaceSnapshot::default().ipv4, None);
        assert!(InterfaceSnapshot::default().dns_servers.is_empty());
    }
}
