/**
 * Domain models for the CyberDesk backend.
 *
 * This module contains pure data structures that represent the core entities
 * of the application. Keep this module free of infrastructure dependencies.
 */
pub mod app;
pub mod network;

#[cfg(test)]
mod app_test;

pub use app::*;
pub use network::*;
