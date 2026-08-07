use crate::models::NetworkInfo;
use crate::services::NetworkService;
use crate::AppResult;
use tauri::command;

/// Get comprehensive network information
///
/// Returns system network configuration including hostname, IP addresses,
/// DNS servers, gateway, and internet connectivity status.
#[command]
pub async fn get_network_info() -> AppResult<NetworkInfo> {
    NetworkService::get_network_info().await
}
