/**
 * Tauri build script.
 *
 * Generates the Tauri application assets and permissions at compile time, and records which
 * Rust compiler built the app so the System page can show the real version.
 */
fn main() {
    let rustc = std::env::var("RUSTC").unwrap_or_else(|_| "rustc".into());
    let version = std::process::Command::new(rustc)
        .arg("--version")
        .output()
        .ok()
        .and_then(|out| String::from_utf8(out.stdout).ok())
        // "rustc 1.99.0 (abcdef 2026-01-01)" -> "1.99.0"
        .and_then(|text| text.split_whitespace().nth(1).map(str::to_string))
        .unwrap_or_else(|| "unknown".into());
    println!("cargo:rustc-env=CYBERDESK_RUSTC_VERSION={version}");

    tauri_build::build();
}
