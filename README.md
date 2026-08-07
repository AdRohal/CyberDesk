# CyberDesk

A modern, open-source cybersecurity toolkit for Windows and Linux.

CyberDesk delivers a premium desktop experience for security professionals, developers, and enthusiasts. Built with [Tauri v2](https://tauri.app/), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/), and [shadcn/ui](https://ui.shadcn.com/).

## Features

- Beautiful glassmorphism UI with light and dark themes
- Modular architecture ready for cybersecurity tools
- Cross-platform support for Windows and Linux
- Strongly typed frontend and backend
- Command palette, keyboard shortcuts, and responsive layout

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Framer Motion, TanStack Query, React Router, Lucide Icons
- **Desktop:** Tauri v2
- **Backend:** Rust
- **Testing:** Vitest, Playwright

## Architecture

CyberDesk is intentionally stateless. There is no database, no local persistence,
no user accounts, and no cloud synchronization. Each tool receives a request,
performs the operation, returns the result, and does not store any data.
Future persistence needs (such as exported reports) will be handled through
user-controlled files (JSON, CSV, PDF).

## Project Structure

```
cyberdesk/
├── apps/desktop/          # Tauri desktop application
├── packages/ui/           # Shared UI component library
├── packages/theme/        # Tailwind theme and CSS variables
├── packages/types/        # Shared TypeScript types
├── packages/config/       # Shared tooling configuration
├── docs/                  # Documentation
└── tests/                 # End-to-end and unit tests
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 20
- [pnpm](https://pnpm.io/) >= 9
- [Rust](https://www.rust-lang.org/tools/install)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/CyberDesk.git
cd CyberDesk

# Install dependencies
pnpm install
```

### Development

#### Option 1: Full Tauri Development (Recommended)

Runs both frontend and backend in an integrated Tauri window:

```bash
# From project root
cd apps/desktop
pnpm tauri:dev
```

This starts:

- Vite dev server (frontend) on port 1420
- Tauri/Rust backend with full IPC support
- Opens a native window with HMR enabled

#### Option 2: Frontend Only (For UI Development)

Run just the Vite dev server:

```bash
# From project root
cd apps/desktop
pnpm dev
```

Opens at `http://localhost:1420` (browser only, no backend access)

#### Option 3: Backend Only (For API Development on NixOS)

Requires Nix development environment:

```bash
# From project root
nix develop
cd apps/desktop
cargo run --no-default-features --manifest-path=src-tauri/Cargo.toml
```

Then in another terminal, start the frontend dev server from the project root.

### Build

```bash
# Production build
pnpm build

# Build desktop app
cd apps/desktop
pnpm tauri:build
```

### Test

```bash
# Run all tests
pnpm test

# Watch mode
pnpm test:watch

# E2E tests
pnpm test:e2e
```

## Development Paths

### Quick Reference

| Goal                 | Command                           | Location                  |
| -------------------- | --------------------------------- | ------------------------- |
| Full dev environment | `pnpm tauri:dev`                  | `apps/desktop/`           |
| Frontend only        | `pnpm dev`                        | `apps/desktop/`           |
| Backend only         | `cargo run --no-default-features` | `apps/desktop/src-tauri/` |
| Run tests            | `pnpm test`                       | Project root              |
| Check linting        | `pnpm lint`                       | Project root              |
| Type check           | `pnpm typecheck`                  | Project root              |

### Directory Structure for Development

```
From project root:

# Frontend development
cd apps/desktop                      # Enter desktop app directory
pnpm dev                            # Start Vite dev server

# Backend development
cd apps/desktop/src-tauri           # Enter Rust backend
cargo run                           # Compile and run backend

# Full Tauri development
cd apps/desktop                      # Enter desktop app directory
pnpm tauri:dev                      # Start integrated dev environment
```

## License

[MIT](./LICENSE)
