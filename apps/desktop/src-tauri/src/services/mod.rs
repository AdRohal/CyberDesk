/**
 * Application services.
 *
 * Services implement use cases by orchestrating domain models and
 * infrastructure adapters. Each feature should have its own service module.
 */
pub mod app_service;
pub mod diagnostics_service;
pub mod dns_service;
pub mod entropy_service;
pub mod file_service;
pub mod hash_service;
pub mod network_service;
pub mod password_service;
pub mod system_service;
pub mod target;
pub mod task_service;
pub mod tls_service;
#[cfg(target_os = "windows")]
pub mod windows_native;

pub use app_service::AppService;
pub use entropy_service::{EntropyResult, EntropyService};
pub use file_service::{FileHashResult, FileService};
pub use hash_service::{HashAlgorithm, HashService, TextHash};
pub use network_service::NetworkService;
pub use password_service::{GeneratedPassword, PasswordOptions, PasswordService};
pub use system_service::SystemService;
