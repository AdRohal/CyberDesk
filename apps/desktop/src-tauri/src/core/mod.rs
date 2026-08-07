/**
 * Core application layer.
 *
 * Holds the global application state and any cross-cutting concerns that do
 * not belong to a specific feature.
 */

pub mod app_state;

pub use app_state::AppState;
