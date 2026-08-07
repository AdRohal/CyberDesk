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

#### NixOS Development Setup

The project uses `nix develop` to provide a reproducible development environment with all required GTK dependencies for Tauri compilation.

**Initial Setup:**

```bash
cd /home/adrohal/Workspace/Development/GitHub/CyberDesk
nix flake update  # Update flake.lock with latest dependencies
nix develop       # Enter the development environment
```

#### Option 1: Full Tauri Development (Both Frontend & Backend)

**Terminal 1 - Start Frontend:**

```bash
cd /home/adrohal/Workspace/Development/GitHub/CyberDesk
nix develop
cd apps/desktop
pnpm dev
```

Opens Vite dev server at `http://localhost:1420`

**Terminal 2 - Start Backend (in parallel):**

```bash
cd /home/adrohal/Workspace/Development/GitHub/CyberDesk
nix develop --command bash -c "cd apps/desktop/src-tauri && cargo run --no-default-features"
```

This connects both systems via Tauri IPC communication.

#### Option 2: Frontend Only (For UI Development)

```bash
cd /home/adrohal/Workspace/Development/GitHub/CyberDesk
nix develop
cd apps/desktop
pnpm dev
```

Opens at `http://localhost:1420` (browser only, no backend access)

#### Option 3: Backend Only (For API Development)

```bash
cd /home/adrohal/Workspace/Development/GitHub/CyberDesk
nix develop --command bash -c "cd apps/desktop/src-tauri && cargo run --no-default-features"
```

Runs Tauri backend standalone without GUI.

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

| Goal                      | Command                                                                                        | Location        |
| ------------------------- | ---------------------------------------------------------------------------------------------- | --------------- |
| Enter dev environment     | `nix develop`                                                                                  | Project root    |
| Frontend only             | `nix develop` → `cd apps/desktop` → `pnpm dev`                                                 | `apps/desktop/` |
| Backend only              | `nix develop --command bash -c "cd apps/desktop/src-tauri && cargo run --no-default-features"` | Project root    |
| Both (separate terminals) | Terminal 1: `nix develop` → `cd apps/desktop` → `pnpm dev`                                     | `apps/desktop/` |
|                           | Terminal 2: `nix develop --command bash -c "...cargo run..."`                                  | Project root    |
| Run tests                 | `pnpm test`                                                                                    | Project root    |
| Check linting             | `pnpm lint`                                                                                    | Project root    |
| Type check                | `pnpm typecheck`                                                                               | Project root    |
| Format code               | `pnpm format`                                                                                  | Project root    |

### Directory Structure for Development

```
From project root:

# 1. Enter development environment (all terminals)
nix develop

# Frontend development (Terminal 1)
cd apps/desktop
pnpm dev
# Opens at http://localhost:1420

# Backend development (Terminal 2, from project root)
nix develop --command bash -c "cd apps/desktop/src-tauri && cargo run --no-default-features"

# Full Tauri development (both frontend and backend running together)
# Run both commands above in separate terminals simultaneously
```

## License

[MIT](./LICENSE)
