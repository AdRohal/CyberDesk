<div align="center">

<img src="docs/assets/banner.png" alt="CyberDesk" width="100%" />

<br />

**A modern, local-first security and diagnostics toolkit for your desktop.**
Network checks, DNS, TLS certificates, hashing and a grouped Task Manager, in one fast app that stores nothing.

<br />

<a href="https://ko-fi.com/adrohal" target="_blank"><img height="36" style="border:0px;height:36px;" src="https://storage.ko-fi.com/cdn/kofi3.png?v=3" border="0" alt="Support me on Ko-fi" /></a>
&nbsp;
<a href="https://github.com/AdRohal"><img alt="GitHub: AdRohal" src="https://img.shields.io/badge/GitHub-AdRohal-181717?logo=github&logoColor=white&style=for-the-badge" height="36" /></a>

</div>

---

## Run it

You need [Node.js](https://nodejs.org/) 20 or newer and [Rust](https://www.rust-lang.org/tools/install). On Windows, Rust also needs the **Visual Studio Build Tools** ("Desktop development with C++"). The WebView2 runtime is already part of Windows 11.

```powershell
git clone https://github.com/AdRohal/CyberDesk.git
cd CyberDesk

# install the dependencies (once)
corepack pnpm install

# start the desktop app
cd apps\desktop
corepack pnpm tauri:dev
```

The first start compiles the Rust side, so it takes a few minutes. After that it opens in seconds.

> **`pnpm` is not recognized?** That is why the commands start with `corepack`. It runs the pnpm version this project pins, with nothing to install. If you prefer plain `pnpm`, run `corepack enable` once in an administrator terminal.

**Only the interface, in a browser** (no backend, so the tools cannot run):

```powershell
cd apps\desktop
corepack pnpm dev      # opens http://localhost:1420
```

**Port 1420 already in use?** An earlier run is still alive. Close its window, or stop that `node` process, and start again.

### Task Manager and administrator rights

Windows only lets a normal program end processes that belong to you. System-owned ones (`svchost`, services, Windows Defender) show a lock and **Needs administrator**. To manage those, close CyberDesk and start it with _Run as administrator_.

---

## What is inside

| Tool                  | What it does                                                                                                                                                     |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Network Analysis**  | Your connection overview, TCP latency (loss and jitter), port check, and every adapter with addresses, speed and traffic.                                        |
| **DNS Tools**         | A, AAAA, MX, TXT, NS, CNAME, SOA, CAA and reverse (PTR) lookups. Compare the system, Cloudflare, Google and Quad9 resolvers.                                     |
| **SSL/TLS Inspector** | Reads a server's certificate and chain and explains the problems: expiry, wrong host name, untrusted issuer, weak keys.                                          |
| **System**            | Hardware facts and a one-click connection health check (adapter, gateway, DNS, internet, HTTPS).                                                                 |
| **Task Manager**      | Running programs grouped by app (Discord, Spotify, VS Code, PostgreSQL...), Windows services nested under Windows, drag-to-regroup, search, and a safe End task. |
| **Security Toolbox**  | Password generator, text and file hashes (MD5, SHA-1, SHA-256, SHA-512, BLAKE3), hash compare, password entropy.                                                 |
| **Reports**           | Collect results from any tool and export them as Markdown or JSON.                                                                                               |
| **Guide**             | A searchable in-app guide: how to use every tool and read its results.                                                                                           |

Also: command palette (`Ctrl+K`), keyboard shortcuts (`Ctrl+1` to `Ctrl+9`), light and dark themes with accent colours, and a custom window frame.

## Principles

- **Stateless.** No database, no accounts, no cloud, no telemetry. Settings, groups and reports live in memory and are gone when you close the app. Anything you want to keep, you export yourself.
- **Local by default.** A tool only contacts what you typed. The connection health check uses `1.1.1.1` and `example.com`. Fonts and icons ship inside the app.
- **Defensive.** CyberDesk inspects and explains. Port and TLS checks run at a polite speed with hard limits, and the app tells you to test only systems you own.
- **Native, not shell.** Network and system information comes from native system calls. No `ping`, `netstat` or `tasklist` processes are started.
- **Validated twice.** Hosts, ports, record types and file paths are checked in the Rust backend, not only on screen.
- **Honest about limits.** Results say what they do and do not prove, and what needs administrator rights.

---

## Tech stack

- **Desktop:** [Tauri v2](https://tauri.app/) (Rust backend, WebView2 front end)
- **Interface:** React 19, TypeScript, Vite, Tailwind CSS, Radix UI, Framer Motion, Zustand, React Router, [Phosphor](https://phosphoricons.com/) icons
- **Backend crates:** tokio, `hickory-resolver` (DNS), `rustls` + `x509-parser` (TLS), `netdev` (adapters), `sysinfo` (processes), `windows-sys` (services, windows)
- **Quality:** Vitest, Rust unit tests, ESLint, Clippy, rustfmt

## Project structure

```
CyberDesk/
├── apps/desktop/          # the Tauri desktop app
│   ├── src/               #   React interface (pages, features, shared)
│   └── src-tauri/         #   Rust backend (commands, services, models)
├── packages/ui/           # shared UI components
├── packages/theme/        # Tailwind theme and CSS variables
├── packages/types/        # shared TypeScript types
├── packages/config/       # shared tooling configuration
└── docs/                  # architecture, backend, frontend, security, direction
```

## Build and test

```powershell
# from apps\desktop
corepack pnpm tauri:build       # production build and installer

corepack pnpm test              # interface tests
corepack pnpm typecheck
corepack pnpm lint

# backend tests, from apps\desktop\src-tauri
cargo test --no-default-features
cargo clippy --no-default-features --all-targets
```

> The installer build (`tauri:build`) has not been tested yet. Everything so far was run and tested through `tauri:dev`.

## Platforms

**Windows is the supported and tested platform.** The Rust code is written to build elsewhere, but the Windows service list and window detection in Task Manager are Windows-only, and Linux has not been tested recently.

<details>
<summary><b>Linux / NixOS notes</b></summary>

The original development setup used `nix develop` to provide the GTK libraries Tauri needs on NixOS:

```bash
nix develop
cd apps/desktop
pnpm tauri:dev
```

Adjust the paths to where you cloned the repository.

</details>

## Documentation

- [Architecture](docs/architecture.md)
- [Backend](docs/backend.md)
- [Frontend](docs/frontend.md)
- [Security](docs/security.md)
- [Product direction (working note)](docs/product-direction.md)

---

<div align="center">

### Support the project

CyberDesk is free and made by one person. If it saved you time, a coffee helps a lot.

<a href="https://ko-fi.com/adrohal" target="_blank"><img height="36" style="border:0px;height:36px;" src="https://storage.ko-fi.com/cdn/kofi3.png?v=3" border="0" alt="Support me on Ko-fi" /></a>

Made by [AdRohal](https://github.com/AdRohal) &middot; [MIT License](./LICENSE)

</div>
