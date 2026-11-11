// Pages shared by every module: one sign-in, then the workspace chooser.
export const AUTH_ROUTES = {
  signIn: "/sign-in",
  /** Every role and facility the account holds; also where "switch workspace" goes. */
  workspace: "/workspace",
} as const;
