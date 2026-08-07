# CyberDesk Backend Guide

## Technology Stack

- **Language**: Rust 1.77+
- **Runtime**: Tauri v2
- **Async Runtime**: Tokio (with `full` features)
- **Serialization**: serde + serde_json
- **Error Handling**: thiserror, anyhow
- **Logging**: log, tauri-plugin-log
- **Time**: chrono
- **Platform Info**: tauri-plugin-os, tauri-plugin-shell

## Stateless Architecture

**All services are stateless.** They receive input, perform an operation, and return a result. No data is persisted between commands.

### Service Pattern

```rust
#[derive(Debug, Clone, Default)]
pub struct DnsService {}

impl DnsService {
    pub fn new() -> Self {
        Self {}
    }

    /// Performs a DNS lookup.
    /// Returns results immediately.
    /// Nothing is stored.
    pub fn lookup(&self, domain: &str) -> AppResult<Vec<IpAddr>> {
        // 1. Validate input
        // 2. Perform operation
        // 3. Return result
        Ok(vec![])
    }
}
```

## Adding a New Security Tool

### Step 1: Define Models

Create a new file in `models/`:

```rust
// models/dns.rs
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DnsLookupRequest {
    pub domain: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DnsLookupResponse {
    pub domain: String,
    pub records: Vec<String>,
    pub duration_ms: u64,
}
```

Add to `models/mod.rs`:

```rust
pub mod dns;
pub use dns::*;
```

### Step 2: Implement Service

Create a new file in `services/`:

```rust
// services/dns_service.rs
use crate::models::dns::{DnsLookupRequest, DnsLookupResponse};
use crate::errors::AppResult;
use std::time::Instant;

#[derive(Debug, Clone, Default)]
pub struct DnsService {}

impl DnsService {
    pub fn new() -> Self {
        Self {}
    }

    pub fn lookup(&self, domain: &str) -> AppResult<DnsLookupResponse> {
        let start = Instant::now();
        
        // Validate input
        if domain.is_empty() {
            return Err(AppError::InvalidInput("domain cannot be empty".into()));
        }

        // Perform operation (placeholder)
        let records = vec![];
        let duration_ms = start.elapsed().as_millis() as u64;

        Ok(DnsLookupResponse {
            domain: domain.to_string(),
            records,
            duration_ms,
        })
    }
}
```

Add to `services/mod.rs`:

```rust
pub mod dns_service;
pub use dns_service::DnsService;
```

### Step 3: Add Command Handler

Create a new file in `commands/`:

```rust
// commands/dns.rs
use tauri::State;
use crate::core::AppState;
use crate::models::dns::{DnsLookupRequest, DnsLookupResponse};
use crate::errors::AppResult;

/// Performs a DNS lookup
#[tauri::command]
pub fn dns_lookup(
    state: State<AppState>,
    domain: String,
) -> AppResult<DnsLookupResponse> {
    // Thin wrapper: deserialize, call service, serialize result
    state.dns_service.lookup(&domain)
}
```

Add to `commands/mod.rs`:

```rust
pub mod dns;
pub use dns::*;
```

### Step 4: Register Command

Update `lib.rs`:

```rust
.invoke_handler(tauri::generate_handler![
    commands::app_commands::get_app_metadata,
    commands::system_commands::get_platform_info,
    commands::dns::dns_lookup,  // Add this line
])
```

### Step 5: Wire Service in AppState

Update `core/app_state.rs`:

```rust
use crate::services::dns_service::DnsService;

pub struct AppState {
    pub config: AppConfig,
    pub app_service: AppService,
    pub dns_service: DnsService,  // Add this
}

impl AppState {
    pub fn new() -> Self {
        let config = AppConfig::load();
        let app_service = AppService::new();
        let dns_service = DnsService::new();  // Add this

        Self {
            config,
            app_service,
            dns_service,  // Add this
        }
    }
}
```

## Error Handling

All errors must be convertible to `AppError`:

```rust
use crate::errors::{AppError, AppResult};

pub fn lookup(&self, domain: &str) -> AppResult<Vec<IpAddr>> {
    // Validation errors
    if domain.is_empty() {
        return Err(AppError::InvalidInput("domain cannot be empty".into()));
    }

    // Operation errors
    let addresses = resolve(domain)
        .map_err(|e| AppError::OperationFailed(format!("DNS resolution failed: {}", e)))?;

    Ok(addresses)
}
```

### AppError Variants

```rust
pub enum AppError {
    InvalidInput(String),
    OperationFailed(String),
    NotFound(String),
    Unauthorized(String),
    Internal(String),
}
```

All variants serialize to JSON for frontend display.

## Testing

### Unit Tests

Test services directly:

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_lookup_validates_input() {
        let service = DnsService::new();
        let result = service.lookup("");
        assert!(result.is_err());
    }

    #[test]
    fn test_lookup_is_stateless() {
        let service = DnsService::new();
        let res1 = service.lookup("example.com").unwrap();
        let res2 = service.lookup("example.com").unwrap();
        
        // Same input = same output (deterministic)
        assert_eq!(res1, res2);
    }
}
```

## Performance Considerations

- ✅ Services are lightweight and fast
- ✅ No database queries or I/O
- ✅ Results are computed per-request
- ✅ No caching at backend (frontend caches with TanStack Query)
- ✅ Tokio handles concurrent requests efficiently

## Logging

Use the `log` crate:

```rust
pub fn lookup(&self, domain: &str) -> AppResult<DnsLookupResponse> {
    log::info!("DNS lookup for: {}", domain);
    
    match resolve(domain) {
        Ok(records) => {
            log::debug!("Resolved {} records for {}", records.len(), domain);
            Ok(...)
        }
        Err(e) => {
            log::error!("DNS resolution failed: {}", e);
            Err(AppError::OperationFailed(e.to_string()))
        }
    }
}
```

Logs are captured by `tauri-plugin-log` and available in the app logs directory.

## Forbidden Patterns

❌ **DO NOT**:
- Add a database ORM (sqlx, sqlx-sqlx-sqlx, etc.)
- Persist data between commands
- Create user accounts or authentication
- Use global mutable state
- Access the file system for saving results
- Implement cloud synchronization
- Store scan history

❌ **DO NOT** use blocking operations:
```rust
// ❌ WRONG
let result = std::thread::sleep(Duration::from_secs(1));

// ✅ CORRECT (if async is needed)
#[tokio::main]
async fn main() {
    tokio::time::sleep(Duration::from_secs(1)).await;
}
```

## Allowed Patterns

✅ **DO**:
- Write stateless services
- Validate all input
- Handle errors gracefully
- Log important operations
- Write comprehensive tests
- Use strong typing
- Return structured results
- Let frontend handle UI state

## Dependencies

Before adding a new dependency:

1. Check if Rust stdlib provides the functionality
2. Prefer minimal, audited crates
3. Pin versions in `Cargo.toml`
4. Add a comment explaining why it's needed
5. Avoid bloat (many small dependencies = larger binary)

### Current Dependencies

```toml
tauri = "2.4"              # Desktop framework
tokio = { version = "1.44", features = ["full"] }  # Async runtime
serde = { version = "1.0", features = ["derive"] } # Serialization
serde_json = "1.0"         # JSON handling
thiserror = "2.0"          # Error handling
anyhow = "1.0"             # Error context
log = "0.4"                # Logging
chrono = "0.4"             # Time handling
```

## Example: Complete Tool Implementation

See [DEVELOPMENT.md](../DEVELOPMENT.md#example-building-a-dns-tool) for a complete step-by-step example of implementing a new security tool.

