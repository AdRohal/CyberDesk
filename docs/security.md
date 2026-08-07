# CyberDesk Security Guide

## Stateless Operation

CyberDesk is designed to be stateless. No database, local storage, or cloud
synchronization is used. Each tool performs an operation and returns a result
without retaining data.

## Input Validation

All user input must be validated on both the frontend and backend:

- IP addresses use typed parsing (`std::net::IpAddr`).
- Hostnames are validated against allowed character sets.
- File paths are canonicalized and checked for traversal.
- URLs are parsed with strict schemes before network requests.

## Privilege Model

Some future tools may require elevated privileges (e.g., raw sockets). These
features will:

- Degrade gracefully when privileges are unavailable.
- Display clear UI messaging about permission requirements.
- Never silently escalate privileges.

## Dependencies

- Network operations use audited Rust crates (`tokio`, `reqwest`, `rustls`).
- Shell execution is avoided; native APIs are preferred.
- Dependencies are pinned and reviewed before updates.

## Reporting Issues

Security issues should be reported through the project's issue tracker or
security contact email.
