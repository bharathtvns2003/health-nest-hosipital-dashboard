import type { STAFF_TYPES } from "@/config/auth/workspace.config";
import { BRAND } from "@/config/brand.config";
import { FRONTDESK_ROUTES } from "./routes.config";

/** Sidebar + header of every front desk workspace page. */
export const FRONTDESK_SHELL_CONFIG = {
  brandName: BRAND.name,
  roleLabel: "Front Desk",
  /** Roles whose session may open the front desk: a facility admin may use every desk route. */
  staffTypes: ["FRONT_DESK", "FACILITY_ADMIN"],
  navSection: "Workspace",
  navLabel: "Front desk",
  logoSize: 38,
  // `activeOn`: pages that highlight this item; the longest matching path wins.
  // `roles`: only sessions with one of these roles see the item (all when left out).
  nav: [
    {
      id: "appointments",
      label: "Appointments",
      icon: "calendar",
      href: FRONTDESK_ROUTES.appointments,
      activeOn: [FRONTDESK_ROUTES.appointments],
    },
    {
      id: "doctorHours",
      label: "Doctor hours",
      icon: "clock",
      href: FRONTDESK_ROUTES.doctorHours,
      activeOn: [FRONTDESK_ROUTES.doctorHours],
    },
    {
      id: "trail",
      label: "Review trail",
      icon: "shield",
      href: FRONTDESK_ROUTES.trail,
      activeOn: [FRONTDESK_ROUTES.trail],
      roles: ["FACILITY_ADMIN"],
    },
  ],
} as const satisfies {
  nav: readonly {
    id: string;
    label: string;
    icon: string;
    href: string;
    activeOn: readonly string[];
    roles?: readonly (typeof STAFF_TYPES)[number][];
  }[];
  [key: string]: unknown;
};

export type FrontdeskNavItem = (typeof FRONTDESK_SHELL_CONFIG.nav)[number];
