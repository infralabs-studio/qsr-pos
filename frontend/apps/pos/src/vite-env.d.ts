/// <reference types="vite/client" />
interface ImportMetaEnv {
  /** Backend base URL. Leave unset to use the built-in mock menu. */
  readonly VITE_API_URL?: string
  readonly VITE_API_TOKEN?: string
}
