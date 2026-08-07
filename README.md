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
pnpm install
```

### Development

```bash
pnpm dev
```

### Build

```bash
pnpm build
```

### Test

```bash
pnpm test
```

## License

[MIT](./LICENSE)
