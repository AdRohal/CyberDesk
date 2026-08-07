import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tsconfigPaths from "vite-tsconfig-paths";

/**
 * Vite configuration for the CyberDesk desktop application.
 *
 * - react-swc plugin for fast builds and HMR.
 * - tsconfigPaths resolves the path aliases defined in tsconfig.json.
 * - Port 1420 is the conventional Tauri development server port.
 */
export default defineConfig(async () => ({
  plugins: [react(), tsconfigPaths()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
  envPrefix: ["VITE_", "TAURI_"],
}));
