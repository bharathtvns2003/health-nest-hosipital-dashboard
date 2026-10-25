// The welcome splash shown right after sign-in.
export const WELCOME_CONFIG = {
  /** Then it opens the dashboard. Keep above duration(splash) in styles/abstracts/_tokens.scss. */
  redirectAfterMs: 1850,
  labels: {
    greeting: "Welcome,",
    fallbackName: "Doctor",
    subtitle: "{workspace} · preparing your day",
    workspace: "{specialty} workspace",
    fallbackWorkspace: "Clinical workspace",
  },
} as const;
