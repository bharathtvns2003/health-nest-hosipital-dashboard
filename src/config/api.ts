// Where API requests go. NEXT_PUBLIC_ vars are inlined at build time.
//   unset  -> this app's own mock route handlers, which mirror the backend paths
//   set    -> the CareContext backend, e.g. https://backend-ut4e.onrender.com
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/$/, "");

/**
 * Local testing only: an access token sent on every API call instead of the signed-in one.
 * Set NEXT_PUBLIC_DEV_ACCESS_TOKEN in .env.local (git-ignored); leave it unset for real sign-in.
 * It can't be refreshed, so a 401 ends the session as usual.
 */
export const DEV_ACCESS_TOKEN = process.env.NEXT_PUBLIC_DEV_ACCESS_TOKEN?.trim() ?? "";

/** True when the mock route handlers answer (no backend configured). */
export const USES_MOCK_API = API_BASE_URL === "";

export const API_CONFIG = {
  /** Most calls. */
  timeoutMs: 30_000,
  /** Login (the hosted server can take ~40s to wake), uploads and completing a consultation (~20s). */
  longTimeoutMs: 120_000,
  /**
   * GET requests retry by themselves after a passing failure (no connection, or the
   * hosted server's 502/503/504 while it wakes). Saves are never retried: they may
   * have gone through.
   */
  retry: {
    delaysMs: [1_000, 3_000],
    codes: ["NETWORK", "HTTP_502", "HTTP_503", "HTTP_504"],
  },
  /** localStorage keys. */
  storageKeys: {
    tokens: "cc.tokens",
    session: "cc.session",
    consultations: "cc.consultations",
    handwritten: "cc.handwritten",
  },
} as const;

/** Firebase web app config (public values) for phone OTP. */
export const FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
} as const;
