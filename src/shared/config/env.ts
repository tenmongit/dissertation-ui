/** Runtime configuration read from Vite env variables (see .env.example). */
export const env = {
  /** Serve /api/* from MSW in the browser. On by default: there is no real backend yet. */
  enableMocks: import.meta.env.VITE_ENABLE_MOCKS !== 'false',
  apiBaseUrl: '/api',
} as const
