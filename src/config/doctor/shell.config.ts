import { DOCTOR_BRAND } from "./common.config";
import { DOCTOR_ROUTES } from "./routes.config";

/** Sidebar + header of every doctor workspace page. */
export const DOCTOR_SHELL_CONFIG = {
  brandName: DOCTOR_BRAND.name,
  roleLabel: "Doctor",
  navSection: "Clinical",
  searchPlaceholder: "Search patients, ABHA ID…",
  notificationsLabel: "Notifications",
  signOutHref: DOCTOR_ROUTES.landing,
  logoSize: 38,
  // `activeOn`: pages that highlight this item. The longest matching path
  // wins, so Dashboard also covers consultation and summary, which open from it.
  nav: [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: "grid",
      href: DOCTOR_ROUTES.dashboard,
      activeOn: [DOCTOR_ROUTES.dashboard, DOCTOR_ROUTES.consultation, DOCTOR_ROUTES.summary],
    },
    {
      id: "online",
      label: "Online consults",
      icon: "video",
      href: DOCTOR_ROUTES.online,
      badge: 2,
      activeOn: [DOCTOR_ROUTES.online],
    },
    {
      id: "schedule",
      label: "Schedule",
      icon: "calendar",
      href: DOCTOR_ROUTES.schedule,
      activeOn: [DOCTOR_ROUTES.schedule],
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: "chart",
      href: DOCTOR_ROUTES.analytics,
      activeOn: [DOCTOR_ROUTES.analytics],
    },
  ],
} as const;

export type DoctorNavItem = (typeof DOCTOR_SHELL_CONFIG.nav)[number];
export type DoctorNavId = DoctorNavItem["id"];
