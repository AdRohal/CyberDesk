# CyberDesk Development Workflow

## Project Philosophy

CyberDesk is a **modern defensive cybersecurity toolkit** designed for:

- **Network Diagnostics** — Analyze network configuration and connectivity
- **Security Analysis** — Inspect and evaluate security posture
- **System Inspection** — Examine system components and settings
- **Learning** — Educational resource for cybersecurity concepts
- **Reporting** — Generate exportable reports and findings

CyberDesk is **NOT** intended to become an offensive security framework.

---

## Stateless Architecture

CyberDesk is **completely stateless by design**. This is an intentional architectural decision for Version 1.

### Core Principle: Zero Persistence

- ❌ **No Database**: No SQLite, PostgreSQL, MongoDB, or any database
- ❌ **No Local Storage**: No localStorage, sessionStorage, IndexedDB
- ❌ **No User Accounts**: No login, authentication, or user management
- ❌ **No History**: No scan history, saved sessions, or bookmarks
- ❌ **No Cloud Sync**: No cloud synchronization or automatic backups
- ✅ **In-Memory Only**: All state lives in RAM during the session
- ✅ **Session-Bound Results**: Closing the app loses all results (unless exported)

### Why This Design?

| Benefit | Reason |
|---------|--------|
| **Simplicity** | Fewer components, fewer failure points, easier to maintain |
| **Security** | Minimal data footprint, no sensitive data persisted to disk |
| **Performance** | Zero database I/O, instant startup, immediate response |
| **Clarity** | Users understand nothing is being saved automatically |
| **Scope** | Version 1 stays focused on core tools, not persistence |
| **Deployment** | No migrations, no setup scripts, no database configuration |

### Application Flow

Every tool follows the same pattern:

```
┌─────────────────────────────────────────────────────┐
│ Frontend (React + TypeScript)                       │
│  • User triggers action                             │
│  • Sends request to Tauri command                   │
└──────────────────────┬──────────────────────────────┘
                       │ Tauri Command
                       │ (IPC boundary)
                       ↓
┌──────────────────────────────────────────────────────┐
│ Rust Backend (Tauri v2)                             │
│  • Receives and validates request                   │
│  • Calls stateless service                          │
│  • Service performs operation                       │
│  • Returns structured result                        │
└──────────────────────┬──────────────────────────────┘
                       │ Result
                       │ (serialized)
                       ↓
┌──────────────────────────────────────────────────────┐
│ Frontend (React)                                    │
│  • Receives result                                  │
│  • Displays to user                                 │
│  • User can export (manual)                         │
│  • Nothing is stored                                │
└─────────────────────────────────────────────────────┘
```

### Future: Export-Only Persistence (V1.1+)

If users need to save results, use **manual export only**:

- **JSON Export** — Full structured data
- **CSV Export** — Tabular format for spreadsheets
- **PDF Export** — Formatted reports

These are file operations controlled by the user, never automatic persistence.

---

## Backend Architecture

The Rust backend is organized by **security capability/category**, not technical layer.

### Structure

```
apps/desktop/src-tauri/src/
├── commands/              # Thin Tauri IPC handlers (deserialize → call service → serialize)
│   ├── mod.rs
│   ├── app_commands.rs    # Application metadata, version
│   ├── system_commands.rs # System diagnostics
│   ├── network.rs         # Network tools (future)
│   ├── dns.rs             # DNS tools (future)
│   ├── ssl.rs             # SSL/TLS analysis (future)
│   ├── hashing.rs         # Hashing utilities (future)
│   ├── password.rs        # Password tools (future)
│   └── ...
│
├── services/              # Stateless business logic (pure operations)
│   ├── mod.rs
│   ├── app_service.rs
│   ├── system_service.rs
│   ├── network_service.rs (future)
│   ├── dns_service.rs     (future)
│   ├── ssl_service.rs     (future)
│   ├── hashing_service.rs (future)
│   ├── password_service.rs (future)
│   └── ...
│
├── models/                # Pure data structures (no business logic)
│   ├── mod.rs
│   ├── app.rs             # App-level entities
│   ├── system.rs          # System-level models
│   ├── network.rs         # Network models (future)
│   ├── dns.rs             # DNS models (future)
│   ├── ssl.rs             # SSL models (future)
│   ├── hashing.rs         # Hashing models (future)
│   ├── password.rs        # Password models (future)
│   └── ...
│
├── core/                  # Global application state (config + services)
│   ├── mod.rs
│   └── app_state.rs
│
├── errors/                # Error types (serializable)
│   ├── mod.rs
│   └── app_error.rs
│
├── config/                # Static configuration
│   ├── mod.rs
│   └── app_config.rs
│
├── utils/                 # Shared utilities
│   ├── mod.rs
│   ├── logging.rs
│   └── ...
│
├── lib.rs                 # Entry point (initializes Tauri)
└── main.rs                # Binary wrapper
```

### Layer Responsibilities

| Layer | Responsibility | Key Constraint |
|-------|-----------------|----------------|
| **Commands** | Deserialize input, call service, serialize output | **Thin wrapper only** |
| **Services** | Business logic, operations, orchestration | **Stateless** |
| **Models** | Data structures, validation, serialization | **No logic** |
| **Errors** | Error types, conversion, serialization | **User-friendly** |
| **Core** | AppState, config, service initialization | **Lightweight** |
| **Utils** | Logging, helpers, validation utilities | **Reusable** |

### Key Principle

**Each category is isolated and self-contained.**

This makes CyberDesk:
- ✅ Easy to extend (add new tools without touching existing ones)
- ✅ Easy to test (feature tests are independent)
- ✅ Easy to maintain (changes are localized)
- ✅ Easy to understand (related code is colocated)

---

## Frontend Architecture

The React frontend is organized by **feature**, using clean separation of concerns.

### Structure

```
apps/desktop/src/
├── app/                   # Routing and layout
│   ├── router.tsx         # Route definitions
│   ├── routes.ts          # Route configuration
│   └── layout/
│       ├── AppLayout.tsx
│       ├── Sidebar.tsx
│       ├── TopBar.tsx
│       └── ToastContainer.tsx
│
├── features/              # Feature-specific components
│   ├── dashboard/
│   │   ├── pages/
│   │   │   └── DashboardPage.tsx
│   │   ├── components/
│   │   │   └── WelcomeCard.tsx
│   │   └── hooks/
│   │
│   ├── network/ (future)
│   │   ├── pages/
│   │   │   └── NetworkPage.tsx
│   │   ├── components/
│   │   │   ├── PingTool.tsx
│   │   │   ├── TracertTool.tsx
│   │   │   └── ...
│   │   ├── hooks/
│   │   │   └── useNetwork.ts
│   │   ├── types/
│   │   │   └── network.ts
│   │   └── utils/
│   │       └── networkHelpers.ts
│   │
│   ├── dns/ (future)
│   ├── ssl/ (future)
│   ├── hashing/ (future)
│   ├── password/ (future)
│   └── ...
│
├── shared/                # Reusable across features
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── spinner.tsx
│   │   │   └── toast.tsx
│   │   └── providers/
│   │       ├── ThemeProvider.tsx
│   │       └── CommandPaletteProvider.tsx
│   │
│   ├── hooks/
│   │   ├── useTheme.ts
│   │   ├── useToast.ts
│   │   ├── useKeyboardShortcuts.ts
│   │   └── ...
│   │
│   ├── types/
│   │   └── index.ts       # Shared TypeScript types
│   │
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── animations.ts
│   │   └── glass.ts
│   │
│   └── styles/
│       └── globals.css
│
├── stores/                # Ephemeral UI state (Zustand)
│   └── uiStore.ts         # Toasts, command palette, sidebar
│
├── App.tsx                # Root component
├── main.tsx               # React entry point
└── index.css              # Global styles
```

### State Management

- **Zustand Store** (`stores/uiStore.ts`): Ephemeral UI state only (toasts, modals, sidebar visibility)
- **TanStack Query**: In-memory caching of Tauri command results
- **React Context**: Theme, command palette
- **Component State**: Local form state, loading indicators

**Nothing persists to disk.**

---

## Building a New Security Tool

Follow this checklist to add a new cybersecurity feature.

### Checklist

- [ ] **1. Create Models** — Define request/response types
- [ ] **2. Implement Service** — Write stateless business logic
- [ ] **3. Add Commands** — Create Tauri command handlers
- [ ] **4. Register Commands** — Add to `lib.rs` handler list
- [ ] **5. Create Frontend Page** — React component
- [ ] **6. Add UI Components** — Reusable tool-specific UI
- [ ] **7. Implement Tauri Invocation** — Call backend from frontend
- [ ] **8. Add Error Handling** — Graceful error display
- [ ] **9. Write Tests** — Backend and frontend tests
- [ ] **10. Add Documentation** — JSDoc, doc comments, README
- [ ] **11. Add Keyboard Shortcuts** — Register in command palette
- [ ] **12. Add Export (Optional)** — JSON/CSV/PDF export

### Example: Building a DNS Tool

#### Step 1: Define Models

File: `apps/desktop/src-tauri/src/models/dns.rs`

```rust
use serde::{Deserialize, Serialize};

/// Request to resolve a DNS query
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DnsLookupRequest {
    /// Domain name to resolve
    pub domain: String,
    /// Record type (A, AAAA, MX, TXT, etc.)
    pub record_type: DnsRecordType,
}

/// Response from DNS resolution
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct DnsLookupResponse {
    /// Domain that was queried
    pub domain: String,
    /// Record type
    pub record_type: DnsRecordType,
    /// Resolved records
    pub records: Vec<String>,
    /// Query duration in milliseconds
    pub duration_ms: u64,
}

/// DNS record types
#[derive(Debug, Serialize, Deserialize, Clone, PartialEq)]
pub enum DnsRecordType {
    #[serde(rename = "A")]
    A,
    #[serde(rename = "AAAA")]
    AAAA,
    #[serde(rename = "MX")]
    MX,
    #[serde(rename = "TXT")]
    TXT,
    #[serde(rename = "NS")]
    NS,
    #[serde(rename = "CNAME")]
    CNAME,
}
```

#### Step 2: Implement Service

File: `apps/desktop/src-tauri/src/services/dns_service.rs`

```rust
use crate::errors::AppResult;
use crate::models::dns::{DnsLookupRequest, DnsLookupResponse, DnsRecordType};
use std::time::Instant;

/// Stateless DNS resolution service
#[derive(Debug, Clone, Default)]
pub struct DnsService {}

impl DnsService {
    pub fn new() -> Self {
        Self {}
    }

    /// Resolves a DNS query
    pub fn lookup(&self, req: DnsLookupRequest) -> AppResult<DnsLookupResponse> {
        let start = Instant::now();

        // Perform DNS resolution (implementation varies by OS)
        let records = self.resolve_records(&req.domain, &req.record_type)?;

        let duration_ms = start.elapsed().as_millis() as u64;

        Ok(DnsLookupResponse {
            domain: req.domain,
            record_type: req.record_type,
            records,
            duration_ms,
        })
    }

    /// Resolves records for a domain
    fn resolve_records(
        &self,
        domain: &str,
        record_type: &DnsRecordType,
    ) -> AppResult<Vec<String>> {
        // Placeholder: implement actual DNS resolution
        // In production, use `trust-dns-resolver` crate
        Ok(vec![])
    }
}
```

#### Step 3: Add Command

File: `apps/desktop/src-tauri/src/commands/dns.rs`

```rust
use tauri::State;
use crate::core::AppState;
use crate::models::dns::{DnsLookupRequest, DnsLookupResponse};
use crate::errors::AppResult;

/// Perform a DNS lookup
#[tauri::command]
pub fn dns_lookup(
    state: State<AppState>,
    request: DnsLookupRequest,
) -> AppResult<DnsLookupResponse> {
    // Thin wrapper: validate input, call service, return result
    state.dns_service.lookup(request)
}
```

#### Step 4: Register Command

File: `apps/desktop/src-tauri/src/lib.rs`

```rust
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_shell::init())
        .manage(AppState::new())
        .invoke_handler(tauri::generate_handler![
            commands::app_commands::get_app_metadata,
            commands::system_commands::get_platform_info,
            commands::dns::dns_lookup,  // Add this line
        ])
        .setup(|app| {
            log::info!("CyberDesk backend initialized");
            if let Some(window) = app.get_webview_window("main") {
                window.show()?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running CyberDesk application");
}
```

#### Step 5: Create Frontend Page

File: `apps/desktop/src/features/dns/pages/DnsPage.tsx`

```typescript
import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { DnsLookupRequest, DnsLookupResponse } from "@/shared/types";
import { useToast } from "@/shared/hooks/useToast";
import { DnsLookupTool } from "../components/DnsLookupTool";

export function DnsPage() {
  const [results, setResults] = useState<DnsLookupResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleLookup = async (request: DnsLookupRequest) => {
    setLoading(true);
    try {
      const response = await invoke<DnsLookupResponse>("dns_lookup", {
        request,
      });
      setResults(response);
    } catch (error) {
      addToast({
        id: Date.now().toString(),
        title: "DNS Lookup Failed",
        message: String(error),
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">DNS Lookup</h1>
      <DnsLookupTool onLookup={handleLookup} loading={loading} />
      {results && <DnsResults results={results} />}
    </div>
  );
}
```

#### Step 6: Add UI Components

File: `apps/desktop/src/features/dns/components/DnsLookupTool.tsx`

```typescript
import { useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";
import type { DnsLookupRequest } from "@/shared/types";

interface DnsLookupToolProps {
  onLookup: (request: DnsLookupRequest) => Promise<void>;
  loading: boolean;
}

export function DnsLookupTool({ onLookup, loading }: DnsLookupToolProps) {
  const [domain, setDomain] = useState("");
  const [recordType, setRecordType] = useState("A");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain.trim()) return;

    await onLookup({
      domain: domain.trim(),
      record_type: recordType as any,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
      <Input
        placeholder="example.com"
        value={domain}
        onChange={(e) => setDomain(e.target.value)}
        disabled={loading}
      />
      <select
        value={recordType}
        onChange={(e) => setRecordType(e.target.value)}
        disabled={loading}
        className="px-3 py-2 border rounded"
      >
        <option value="A">A</option>
        <option value="AAAA">AAAA</option>
        <option value="MX">MX</option>
        <option value="TXT">TXT</option>
      </select>
      <Button type="submit" disabled={loading}>
        {loading ? <Spinner /> : "Lookup"}
      </Button>
    </form>
  );
}
```

---

## Quality Standards

Build CyberDesk with these priorities:

### Architecture
- ✅ **Clean Architecture** — Separation of concerns
- ✅ **SOLID Principles** — Single responsibility, Open/closed, etc.
- ✅ **Modular Design** — Features are independent
- ✅ **No Duplication** — Reusable components and utilities

### Code Quality
- ✅ **Type Safety** — Strong TypeScript and Rust typing
- ✅ **Error Handling** — Graceful errors, user-friendly messages
- ✅ **Testing** — Unit tests, integration tests, E2E tests
- ✅ **Documentation** — JSDoc, doc comments, README files

### User Experience
- ✅ **Beautiful UI** — Apple-inspired, glassmorphism
- ✅ **Light & Dark Mode** — Theme support throughout
- ✅ **Accessibility** — WCAG compliance, keyboard navigation
- ✅ **Performance** — Fast startup, responsive interactions
- ✅ **Feedback** — Loading states, error messages, success toasts

### Cross-Platform
- ✅ **Windows Support** — Tested on Windows 10/11
- ✅ **Linux Support** — Tested on Ubuntu, Fedora
- ✅ **Responsive** — Works on different screen sizes
- ✅ **Reliable** — Handles edge cases gracefully

---

## Forbidden Patterns

❌ **Never** do these:

```typescript
// ❌ DO NOT: Save to localStorage
localStorage.setItem("scanResults", JSON.stringify(results));

// ❌ DO NOT: Save to IndexedDB
db.open().onsuccess = () => { db.put(results); };

// ❌ DO NOT: Use file I/O for auto-save
await writeFile("results.json", JSON.stringify(results));

// ❌ DO NOT: Add database ORM
use sqlx::PgPool;
use prisma_client_rust::PrismaClient;

// ❌ DO NOT: Create user accounts
pub fn create_user(username: &str, password: &str) -> Result<()> {
    // Save to database...
}

// ❌ DO NOT: Store scan history
pub struct ScanHistory {
    id: i32,
    scan_date: DateTime,
    results: String,
}

// ❌ DO NOT: Implement cloud sync
pub async fn sync_to_cloud(data: &str) -> Result<()> {
    // POST to cloud API...
}
```

---

## Allowed Patterns

✅ **DO** use these:

```typescript
// ✅ DO: Zustand store (ephemeral)
export const useUiStore = create((set) => ({
  toasts: [],
  addToast: (toast) => set((state) => ({ toasts: [...state.toasts, toast] })),
}));

// ✅ DO: Tauri commands
await invoke<DnsResult>("dns_lookup", { request });

// ✅ DO: In-memory TanStack Query
const { data, isLoading } = useQuery({
  queryKey: ["dns", domain],
  queryFn: () => invoke<DnsResult>("dns_lookup", { request }),
});

// ✅ DO: Stateless services
pub fn lookup(&self, domain: &str) -> AppResult<Vec<IpAddr>> {
    // Perform DNS resolution
    // Return results
    // Don't save anything
}

// ✅ DO: User-initiated export
function exportAsJSON() {
  const json = JSON.stringify(results);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "results.json";
  a.click();
}

// ✅ DO: Error handling
pub fn lookup(&self, domain: &str) -> AppResult<Vec<IpAddr>> {
    if domain.is_empty() {
        return Err(AppError::InvalidInput("domain cannot be empty".into()));
    }
    Ok(resolve(domain)?)
}
```

---

## Testing

### Backend Testing

Test services in isolation without persistence:

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_dns_lookup_is_stateless() {
        let service = DnsService::new();

        let req1 = DnsLookupRequest {
            domain: "example.com".to_string(),
            record_type: DnsRecordType::A,
        };
        let res1 = service.lookup(req1).unwrap();

        let req2 = DnsLookupRequest {
            domain: "example.com".to_string(),
            record_type: DnsRecordType::A,
        };
        let res2 = service.lookup(req2).unwrap();

        // Same input = same output (deterministic, no state)
        assert_eq!(res1, res2);
    }
}
```

### Frontend Testing

Test that UI state is ephemeral:

```typescript
import { render, screen } from "@testing-library/react";
import { DnsPage } from "./DnsPage";

describe("DnsPage", () => {
  it("should display results", async () => {
    render(<DnsPage />);
    // Perform lookup
    // Verify results shown
  });

  it("should lose results on component unmount", () => {
    const { unmount } = render(<DnsPage />);
    // Perform lookup
    // Verify results shown
    unmount();
    // Results should be gone (no localStorage)
  });
});
```

---

## Deployment

### No Setup Required

- ✅ No database migrations
- ✅ No environment configuration
- ✅ No initialization scripts
- ✅ No data loading on startup
- ✅ Instant startup

### Build & Package

```bash
# Development
pnpm tauri:dev

# Production build
pnpm tauri:build

# Output: installer for Windows, AppImage for Linux
```

---

## Future: If Persistence Becomes Necessary (V2+)

If future versions need to save data:

1. **User-Controlled Export** — Add explicit export buttons
2. **File APIs Only** — Write to user-selected directory
3. **No Auto-Save** — Never save without user consent
4. **Encryption** — If storing sensitive data, encrypt at rest
5. **Privacy** — Clear data on uninstall or user request
6. **No Cloud** — Keep data local unless opt-in

**Never add a database or ORM for Version 1.**

---

## Resources

- [Architecture Guide](./docs/architecture.md) — System design overview
- [Backend Guide](./docs/backend.md) — Rust implementation details
- [Frontend Guide](./docs/frontend.md) — React patterns and structure
- [Security Guide](./docs/security.md) — Input validation and security
- [Tauri Documentation](https://tauri.app/) — IPC, plugins, commands
- [React Documentation](https://react.dev/) — Component patterns
- [Rust Documentation](https://doc.rust-lang.org/) — Language reference
```
