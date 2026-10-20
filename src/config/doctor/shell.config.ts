import { DOCTOR_ROUTES } from "./routes.config";

/** Sidebar + header of every doctor page. */
export const DOCTOR_SHELL_CONFIG = {
  brandName: "CareContext",
  roleLabel: "Doctor",
  navSection: "Clinical",
  searchPlaceholder: "Search patients, ABHA ID…",
  notificationsLabel: "Notifications",
  signOutLabel: "Sign out",
  signOutHref: "/",
  logoSize: 38,
  // Placeholder until the signed-in doctor's profile comes from the API.
  defaultProfile: { name: "Dr. R. Nair", specialty: "Cardiology" },
  nav: [
    { id: "dashboard", label: "Dashboard", icon: "grid", href: DOCTOR_ROUTES.dashboard },
    { id: "online", label: "Online consults", icon: "video", badge: 2 },
    { id: "schedule", label: "Schedule", icon: "calendar", href: DOCTOR_ROUTES.schedule },
    { id: "analytics", label: "Analytics", icon: "chart" },
  ],
} as const;

export type DoctorNavItem = (typeof DOCTOR_SHELL_CONFIG.nav)[number];
export type DoctorNavId = DoctorNavItem["id"];
