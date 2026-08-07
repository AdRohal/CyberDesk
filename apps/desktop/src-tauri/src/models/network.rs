use serde::{Deserialize, Serialize};

/// Network information collected from the system
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NetworkInfo {
    /// System hostname
    pub hostname: String,
    /// Local IPv4 address
    pub ipv4: Option<String>,
    /// Local IPv6 address
    pub ipv6: Option<String>,
    /// Public IP address
    pub public_ip: Option<String>,
    /// Active network interface name
    pub active_interface: Option<String>,
    /// DNS servers configured on the system
    pub dns_servers: Vec<String>,
    /// Default gateway IP
    pub default_gateway: Option<String>,
    /// Whether the system can reach the internet
    pub is_internet_connected: bool,
}

impl Default for NetworkInfo {
    fn default() -> Self {
        Self {
            hostname: String::new(),
            ipv4: None,
            ipv6: None,
            public_ip: None,
            active_interface: None,
            dns_servers: Vec::new(),
            default_gateway: None,
            is_internet_connected: false,
        }
    }
}
