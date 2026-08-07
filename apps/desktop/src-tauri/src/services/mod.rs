/**
 * Application services.
 *
 * Services implement use cases by orchestrating domain models and
 * infrastructure adapters. Each feature should have its own service module.
 */

pub mod app_service;
pub mod system_service;
pub mod password_service;
pub mod hash_service;
pub mod entropy_service;
pub mod file_service;

pub use app_service::AppService;
pub use system_service::SystemService;
pub use password_service::{PasswordService, PasswordOptions, GeneratedPassword};
pub use hash_service::{HashService, HashAlgorithm, TextHash};
pub use entropy_service::{EntropyService, EntropyResult};
pub use file_service::{FileService, FileHashResult};
