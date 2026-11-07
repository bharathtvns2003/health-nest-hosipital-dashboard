// Messages for failures any API call can hit, whatever the feature. A feature's
// config can still word any of these its own way by listing the same code;
// toErrorMessage falls back here before the feature's own `default`.

export const API_ERROR_MESSAGES = {
  NETWORK: "Couldn't reach the server. Check your internet connection and try again.",
  TIMEOUT: "The server is taking too long to answer. It may be waking up; please try again in a moment.",
  /** Any HTTP_5xx: the server failed, not the request. */
  SERVER: "The server ran into a problem. Please try again in a moment.",
  SESSION_EXPIRED: "Your session has ended. Please sign in again.",
  WRONG_ROLE: "Your account isn't set up as a doctor at this facility.",
  UNKNOWN: "Something went wrong. Please try again.",
} as const;

/**
 * Problems with the account itself, which would make every page fail the same way.
 * SessionGuard shows one screen for them instead of an error on each page.
 */
export const ACCESS_PROBLEMS = ["WRONG_ROLE", "DEV_TOKEN_REJECTED"] as const;
export type AccessProblem = (typeof ACCESS_PROBLEMS)[number];
