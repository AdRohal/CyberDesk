# CyberDesk Architecture

## Overview

CyberDesk is a **completely stateless** defensive cybersecurity toolkit for Windows and Linux.

Built with:
- **Frontend**: React 19, TypeScript 5, Vite 6, Tailwind CSS, shadcn/ui
- **Desktop**: Tauri v2
- **Backend**: Rust 1.77+
- **Communication**: Tauri IPC (Inter-Process Communication)

The application follows a clean, modular architecture with clear separation between frontend and backend layers.

## Core Philosophy: Stateless Design

### Principle

CyberDesk is **intentionally stateless**. No database, no persistence, no user accounts.

Every operation follows the same pattern:

```
Frontend Request
    ↓
Tauri Command (IPC)
    ↓
Rust Service (execute)
    ↓
Return Result
    ↓
Frontend Display
    ↓
Nothing Stored
```

### What This Means

- ❌ **No Database** — SQLite, PostgreSQL, MongoDB, or any database
- ❌ **No Persistence** — Results are not automatically saved
- ❌ **No User Accounts** — No login, authentication, or user management
- ❌ **No History** — No scan history, bookmarks, or saved sessions
- ❌ **No Cloud Sync** — No synchronization or cloud backend
- ✅ **In-Memory Only** — All state lives in RAM during the session
- ✅ **Session-Bound** — Results are lost when the app closes (unless exported)

### Why This Design?

| Benefit | Impact |
|---------|--------|
| **Simplicity** | Fewer components, fewer bugs, easier to maintain |
| **Security** | No sensitive data persisted to disk |
| **Performance** | No database I/O, instant startup |
| **Clarity** | Users know nothing is being saved automatically |
| **Scope** | Keeps V1 focused on core security tools |
| **Deployment** | No setup, migrations, or configuration needed |

### Future Persistence (V2+)

If persistence is needed in the future, it will be **user-controlled export only**:
- Export to JSON
- Export to CSV
- Export to PDF

**Never automatic persistence. Never a database for V1.**

## Frontend Architecture

```
apps/desktop/src/
├── app/                   # Routing and top-level layout
│   ├── router.tsx         # Route definitions (React Router v7)
│   ├── routes.ts          # Route configuration and navigation
│   └── layout/
│       ├── AppLayout.tsx  # Root layout wrapper
│       ├── Sidebar.tsx    # Feature navigation
│       ├── TopBar.tsx     # Header with theme and shortcuts
│       └── ToastContainer.tsx
│
├── features/              # Feature-based modules (security tools)
│   ├── dashboard/
│   │   ├── pages/
│   │   ├── components/
│   │   └── hooks/
│   ├── network/ (future)
│   ├── dns/ (future)
│   ├── ssl/ (future)
│   ├── hashing/ (future)
│   ├── password/ (future)
│   └── ... (add more tools)
│
├── shared/                # Reusable across all features
│   ├── components/
│   │   ├── ui/            # Primitive UI components (button, input, card, etc.)
│   │   └── providers/     # Context providers (Theme, CommandPalette)
│   ├── hooks/
│   │   ├── useTheme.ts
│   │   ├── useToast.ts
│   │   └── useKeyboardShortcuts.ts
│   ├── types/
│   │   └── index.ts       # Shared TypeScript interfaces
│   ├── lib/
│   │   ├── utils.ts
│   │   ├── animations.ts
│   │   └── glass.ts
│   └── styles/
│
├── stores/                # Global UI state (Zustand)
│   └── uiStore.ts         # Ephemeral state: toasts, modals, sidebar
│
├── App.tsx                # Root component
├── main.tsx               # React entry point
└── index.css              # Global styles
```

### Key Principles

- **Feature Isolation** — Each tool lives in its own feature directory
- **Reusable UI Primitives** — Shared components in `shared/components/ui/`
- **Ephemeral State** — Zustand store contains only UI state (no persistence)
- **Central Command Palette** — Keyboard shortcuts registered globally
- **In-Memory Caching** — TanStack Query caches results in RAM only

### State Management

- **Zustand Store** (`stores/uiStore.ts`) — Ephemeral UI state only
  - Toast notifications
  - Command palette visibility
  - Sidebar state
  - Theme selection (in-memory only)

- **TanStack Query** — In-memory caching of command results

- **React Context** — Theme provider, command palette context

- **Component State** — Local form state, loading indicators

**Nothing persists to disk.**

## Backend Architecture

```
apps/desktop/src-tauri/src/
├── commands/              # Tauri IPC handlers (thin wrappers)
│   ├── mod.rs
│   ├── app_commands.rs    # Application metadata
│   ├── system_commands.rs # System information
│   ├── network.rs         # Network tools (future)
│   ├── dns.rs             # DNS tools (future)
│   ├── ssl.rs             # SSL analysis (future)
│   ├── hashing.rs         # Hashing utilities (future)
│   ├── password.rs        # Password tools (future)
│   └── ...
│
├── services/              # Stateless business logic
│   ├── mod.rs
│   ├── app_service.rs
│   ├── system_service.rs
│   ├── network_service.rs (future)
│   ├── dns_service.rs     (future)
│   └── ...
│
├── models/                # Pure data structures
│   ├── mod.rs
│   ├── app.rs
│   ├── system.rs
│   ├── network.rs         (future)
│   ├── dns.rs             (future)
│   └── ...
│
├── core/                  # Global application state
│   ├── mod.rs
│   └── app_state.rs       # AppState: config + services
│
├── errors/                # Error handling
│   ├── mod.rs
│   └── app_error.rs       # AppError: serializable errors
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
├── lib.rs                 # Tauri app initialization
└── main.rs                # Binary entry point
```

### Layer Responsibilities

| Layer | Responsibility | Key Constraint |
|-------|----------------|----------------|
| **Commands** | Deserialize IPC input, call service, serialize output | **Thin wrapper only** |
| **Services** | Business logic, operation orchestration, zero persistence | **Completely stateless** |
| **Models** | Data structures, type definitions, serialization | **No business logic** |
| **Errors** | Error types, conversion, serialization | **User-friendly messages** |
| **Core** | AppState initialization, service wiring | **Lightweight, no persistence** |
| **Utils** | Logging, validation, shared helpers | **Reusable, no state** |

### Architecture Principles

1. **Modular by Category** — Each security capability has its own commands/services/models
2. **Stateless Services** — No database, no global mutable state
3. **Thin Commands** — Commands only deserialize, call services, and serialize results
4. **Type Safety** — Strong typing ensures frontend-backend compatibility
5. **Error Handling** — All errors convert to `AppError` for serialization

### Command Flow Example

```
React Component
    ↓
invoke<DnsResult>("dns_lookup", { request })
    ↓
[IPC Boundary]
    ↓
commands::dns::dns_lookup(state, request)
    ↓
state.dns_service.lookup(request)
    ↓
Perform DNS resolution
    ↓
Return DnsResult
    ↓
[IPC Boundary]
    ↓
React receives result
    ↓
Display to user
    ↓
Nothing stored
```

## Security Considerations

### Input Validation

- Commands validate all input before processing
- User input is never passed directly to shell commands or system calls
- IP addresses are parsed with `std::net::IpAddr`
- Hostnames are validated against allowed character sets
- File paths are canonicalized and checked for directory traversal
- URLs are parsed with strict schemes before use

### Privilege Model

- No privilege escalation is implicit
- Privileged operations will request elevation explicitly (platform-specific)
- All privilege requests are logged
- Graceful degradation when privileges are unavailable

### Data Security

- No sensitive data is persisted to disk
- All data in transit is handled by Tauri (subprocess isolation)
- No user data collection or telemetry
- Results can be manually exported by user (controlled by user)

### Dependency Security

- Network operations use audited Rust crates (`tokio`, `rustls`)
- Shell execution is avoided; native APIs are preferred
- Dependencies are pinned in `Cargo.lock` and reviewed before updates
- Security advisories are monitored and addressed promptly

### Stateless Design Security Benefit

Because CyberDesk is stateless:
- ✅ No persistent sensitive data on disk
- ✅ No database breach exposure
- ✅ Results are lost on app close (unless user exports)
- ✅ Minimal attack surface
- ✅ No user tracking or profiling data

## Extensibility

CyberDesk is designed to be extended easily:

### Adding a New Tool

1. Create request/response models in `models/[category].rs`
2. Implement stateless service in `services/[category]_service.rs`
3. Add command handler in `commands/[category].rs`
4. Register command in `lib.rs`
5. Create React feature in `src/features/[tool]/`
6. Invoke command from React

### Design Patterns Used

- **Service Locator** — `AppState` provides access to services
- **Command Pattern** — Tauri commands encapsulate operations
- **Factory Pattern** — `AppState::new()` constructs services
- **Data Transfer Objects** — Models for serialization
- **Error Envelope** — `AppError` wraps all errors for serialization

## Deployment Model

### Standalone Desktop Application

- Single binary (Windows EXE, Linux AppImage)
- No server required
- No internet connection required
- No installation database
- Instant startup
- Cross-platform (Windows 10+, Ubuntu 18.04+)

### Distribution

- GitHub Releases
- Direct downloads
- Platform-specific installers
- Auto-update capability (optional)

## Summary

CyberDesk is a **stateless, modular cybersecurity toolkit** with:

- ✅ Clean, layered architecture
- ✅ Type-safe frontend and backend
- ✅ No persistence layer
- ✅ Easy to extend with new tools
- ✅ Secure by design (minimal data footprint)
- ✅ High performance (no I/O overhead)
- ✅ Beautiful, accessible UI
- ✅ Cross-platform support
