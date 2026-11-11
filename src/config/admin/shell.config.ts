import { BRAND } from "@/config/brand.config";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { ADMIN_ROUTES } from "./routes.config";

/** Sidebar + header of every console page. */
export const ADMIN_SHELL_CONFIG = {
  brandName: BRAND.name,
  roleLabel: "Super admin",
  navSection: "Console",
  navLabel: "Console",
  logoSize: 38,
  // `activeOn`: pages that highlight this item; the longest matching path wins.
  nav: [
    {
      id: "facilities",
      label: "Facilities",
      icon: "grid",
      href: ADMIN_ROUTES.facilities,
      activeOn: [ADMIN_ROUTES.facilities, ADMIN_ROUTES.facility],
    },
    { id: "admins", label: "Super admins", icon: "shield", href: ADMIN_ROUTES.admins, activeOn: [ADMIN_ROUTES.admins] },
    { id: "audit", label: "Audit log", icon: "history", href: ADMIN_ROUTES.audit, activeOn: [ADMIN_ROUTES.audit] },
  ],
  session: {
    signedInAs: "Signed in as",
    switchWorkspace: "Switch workspace",
    switchHref: AUTH_ROUTES.workspace,
    signOut: "Sign out",
    signingOut: "Signing out…",
  },
} as const;

export type AdminNavItem = (typeof ADMIN_SHELL_CONFIG.nav)[number];
