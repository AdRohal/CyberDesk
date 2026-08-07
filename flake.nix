{
  description = "CyberDesk - Stateless Cybersecurity Desktop Toolkit";
  
  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };
  
  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            # Rust toolchain
            cargo
            rustc
            rust-analyzer
            
            # GTK and GUI dependencies
            gtk3
            glib
            gobject-introspection
            atk
            pango
            cairo
            gdk-pixbuf
            
            # WebKit
            webkitgtk_4_1
            
            # System libraries
            dbus
            libdbus
            openssl
            pkg-config
            libayatana-appindicator
            
            # Development tools
            nodejs
            pnpm
          ];
          
          shellHook = ''
            export PKG_CONFIG_PATH="${pkgs.gtk3}/lib/pkgconfig:${pkgs.glib}/lib/pkgconfig:${pkgs.gobject-introspection}/lib/pkgconfig:${pkgs.atk}/lib/pkgconfig:${pkgs.pango}/lib/pkgconfig:${pkgs.cairo}/lib/pkgconfig:${pkgs.gdk-pixbuf}/lib/pkgconfig:${pkgs.dbus}/lib/pkgconfig:${pkgs.openssl}/lib/pkgconfig:${pkgs.libayatana-appindicator}/lib/pkgconfig:${pkgs.webkitgtk_4_1}/lib/pkgconfig:$PKG_CONFIG_PATH"
            echo "🚀 CyberDesk development environment loaded"
            echo "   Run: cd apps/desktop && cargo run --no-default-features --manifest-path=src-tauri/Cargo.toml"
            echo "   Or:  pnpm dev (for frontend only)"
          '';
        };
      }
    );
}
