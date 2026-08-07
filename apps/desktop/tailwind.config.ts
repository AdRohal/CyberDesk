import type { Config } from "tailwindcss";
import cyberdeskPreset from "@cyberdesk/theme/tailwind";

/**
 * Tailwind CSS configuration for the CyberDesk desktop application.
 *
 * Extends the shared CyberDesk preset and defines the content paths
 * for this application.
 */
const config: Config = {
  presets: [cyberdeskPreset],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/theme/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
