/**
 * Application services.
 *
 * Services implement use cases by orchestrating domain models and
 * infrastructure adapters. Each feature should have its own service module.
 */

pub mod app_service;

pub use app_service::AppService;
