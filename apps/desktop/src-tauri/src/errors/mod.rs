/**
 * Error types and result aliases used across the CyberDesk backend.
 */

pub mod app_error;

pub use app_error::AppError;

/// Convenience result type using AppError.
pub type AppResult<T> = Result<T, AppError>;
