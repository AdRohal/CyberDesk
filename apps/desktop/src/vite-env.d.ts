/// <reference types="vite/client" />

/**
 * Vite environment type declarations.
 *
 * Provides typed access to import.meta.env for environment variables.
 */
interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_VERSION: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
