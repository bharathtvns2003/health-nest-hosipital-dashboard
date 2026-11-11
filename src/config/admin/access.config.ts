import { AUTH_ROUTES } from "@/config/auth/routes.config";

/** The console's access check (GET /api/platform/me, contract §15.1). */
export const ACCESS_CONFIG = {
  checking: "Checking your access…",
  denied: {
    title: "This account isn't a CareContext super admin",
    body: "The console is only for the CareContext team. Ask a super admin to add you, or open one of your other workspaces.",
    action: "Go to your workspaces",
    href: AUTH_ROUTES.workspace,
  },
  retry: "Try again",
  errors: {
    default: "We couldn't check your access to the console. Please try again.",
  },
} as const;
