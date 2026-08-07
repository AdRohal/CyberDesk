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
        
        buildInputsList = with pkgs; [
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
          openssl
          pkg-config
          libayatana-appindicator
          
          # Development tools
          nodejs
          pnpm
        ];
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = buildInputsList;
          
          shellHook = ''
            export PKG_CONFIG_PATH="${pkgs.lib.makeSearchPath "lib/pkgconfig" buildInputsList}:$PKG_CONFIG_PATH"
            export LD_LIBRARY_PATH="${pkgs.lib.makeSearchPath "lib" buildInputsList}:$LD_LIBRARY_PATH"
            echo "🚀 CyberDesk development environment loaded"
            echo "   Run: cd apps/desktop && cargo run --no-default-features --manifest-path=src-tauri/Cargo.toml"
            echo "   Or:  pnpm dev (for frontend only)"
          '';
        };
      }
    );
}
