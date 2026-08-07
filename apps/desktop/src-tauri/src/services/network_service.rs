use crate::errors::AppError;
use crate::models::network::NetworkInfo;
use crate::AppResult;

/// Network Information Service
///
/// Collects network configuration and status information from the system.
/// Uses system commands and platform-specific APIs to gather data.
pub struct NetworkService;

impl NetworkService {
    /// Get comprehensive network information
    pub async fn get_network_info() -> AppResult<NetworkInfo> {
        let mut info = NetworkInfo::default();

        // Get hostname
        info.hostname = Self::get_hostname()?;

        // Get IPv4 address
        info.ipv4 = Self::get_ipv4_address().await;

        // Get IPv6 address
        info.ipv6 = Self::get_ipv6_address().await;

        // Get DNS servers
        info.dns_servers = Self::get_dns_servers().await.unwrap_or_default();

        // Get default gateway
        info.default_gateway = Self::get_default_gateway().await;

        // Get active network interface
        info.active_interface = Self::get_active_interface().await;

        // Check internet connectivity
        info.is_internet_connected = Self::check_internet_connectivity().await;

        Ok(info)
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

    /// Get local IPv4 address
    async fn get_ipv4_address() -> Option<String> {
        #[cfg(target_os = "linux")]
        {
            Self::get_ipv4_linux().await
        }

        #[cfg(target_os = "windows")]
        {
            Self::get_ipv4_windows().await
        }

        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
        {
            None
        }
    }

    /// Get local IPv6 address
    async fn get_ipv6_address() -> Option<String> {
        #[cfg(target_os = "linux")]
        {
            Self::get_ipv6_linux().await
        }

        #[cfg(target_os = "windows")]
        {
            Self::get_ipv6_windows().await
        }

        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
        {
            None
        }
    }

    /// Get active network interface name
    async fn get_active_interface() -> Option<String> {
        #[cfg(target_os = "linux")]
        {
            Self::get_active_interface_linux().await
        }

        #[cfg(target_os = "windows")]
        {
            Self::get_active_interface_windows().await
        }

        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
        {
            None
        }
    }

    /// Get DNS servers
    async fn get_dns_servers() -> AppResult<Vec<String>> {
        #[cfg(target_os = "linux")]
        {
            Self::get_dns_servers_linux()
        }

        #[cfg(target_os = "windows")]
        {
            Self::get_dns_servers_windows().await
        }

        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
        {
            Ok(Vec::new())
        }
    }

    /// Get default gateway
    async fn get_default_gateway() -> Option<String> {
        #[cfg(target_os = "linux")]
        {
            Self::get_default_gateway_linux().await
        }

        #[cfg(target_os = "windows")]
        {
            Self::get_default_gateway_windows().await
        }

        #[cfg(not(any(target_os = "linux", target_os = "windows")))]
        {
            None
        }
    }

    /// Check if system can reach the internet
    async fn check_internet_connectivity() -> bool {
        // Try to resolve a reliable DNS name
        match tokio::net::lookup_host("8.8.8.8:53").await {
            Ok(mut addrs) => addrs.next().is_some(),
            Err(_) => false,
        }
    }

    // Linux implementations
    #[cfg(target_os = "linux")]
    async fn get_ipv4_linux() -> Option<String> {
        use std::process::Command;

        let output = Command::new("sh")
            .arg("-c")
            .arg("hostname -I | awk '{print $1}'")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    #[cfg(target_os = "linux")]
    async fn get_ipv6_linux() -> Option<String> {
        use std::process::Command;

        let output = Command::new("sh")
            .arg("-c")
            .arg("hostname -I | awk '{for(i=1;i<=NF;i++) if(index($i,\":\")) print $i; exit}'")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    #[cfg(target_os = "linux")]
    async fn get_active_interface_linux() -> Option<String> {
        use std::process::Command;

        let output = Command::new("sh")
            .arg("-c")
            .arg("ip route | grep default | awk '{print $5}' | head -1")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    #[cfg(target_os = "linux")]
    fn get_dns_servers_linux() -> AppResult<Vec<String>> {
        use std::fs;

        let contents = fs::read_to_string("/etc/resolv.conf")
            .map_err(|_| AppError::from("Failed to read /etc/resolv.conf"))?;

        let servers: Vec<String> = contents
            .lines()
            .filter(|line| line.starts_with("nameserver"))
            .filter_map(|line| line.split_whitespace().nth(1).map(|s| s.to_string()))
            .collect();

        Ok(servers)
    }

    #[cfg(target_os = "linux")]
    async fn get_default_gateway_linux() -> Option<String> {
        use std::process::Command;

        let output = Command::new("sh")
            .arg("-c")
            .arg("ip route | grep default | awk '{print $3}' | head -1")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    // Windows implementations
    #[cfg(target_os = "windows")]
    async fn get_ipv4_windows() -> Option<String> {
        use std::process::Command;

        let output = Command::new("powershell")
            .arg("-Command")
            .arg("(Get-NetIPAddress -AddressFamily IPv4 -PrefixOrigin Dhcp,Manual | Select-Object -First 1).IPAddress")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    #[cfg(target_os = "windows")]
    async fn get_ipv6_windows() -> Option<String> {
        use std::process::Command;

        let output = Command::new("powershell")
            .arg("-Command")
            .arg("(Get-NetIPAddress -AddressFamily IPv6 | Where-Object {$_.PrefixOrigin -eq 'RouterAdvertisement' -or $_.PrefixOrigin -eq 'Dhcp'} | Select-Object -First 1).IPAddress")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    #[cfg(target_os = "windows")]
    async fn get_active_interface_windows() -> Option<String> {
        use std::process::Command;

        let output = Command::new("powershell")
            .arg("-Command")
            .arg("(Get-NetAdapter -Physical | Where-Object {$_.Status -eq 'Up'} | Select-Object -First 1).Name")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }

    #[cfg(target_os = "windows")]
    async fn get_dns_servers_windows() -> AppResult<Vec<String>> {
        use std::process::Command;

        let output = Command::new("powershell")
            .arg("-Command")
            .arg("Get-DnsClientServerAddress -AddressFamily IPv4 | Where-Object {$_.ServerAddresses} | ForEach-Object {$_.ServerAddresses}")
            .output()
            .map_err(|_| "Failed to get DNS servers".into())?;

        let servers: Vec<String> = String::from_utf8(output.stdout)
            .unwrap_or_default()
            .lines()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();

        Ok(servers)
    }

    #[cfg(target_os = "windows")]
    async fn get_default_gateway_windows() -> Option<String> {
        use std::process::Command;

        let output = Command::new("powershell")
            .arg("-Command")
            .arg("(Get-NetRoute -DestinationPrefix '0.0.0.0/0' -AddressFamily IPv4 | Select-Object -First 1).NextHop")
            .output()
            .ok()?;

        String::from_utf8(output.stdout)
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
    }
}
