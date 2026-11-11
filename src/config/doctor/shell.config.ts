import { BRAND } from "@/config/brand.config";
import { DOCTOR_ROUTES } from "./routes.config";

/** Sidebar + header of every doctor workspace page. */
export const DOCTOR_SHELL_CONFIG = {
  brandName: BRAND.name,
  roleLabel: "Doctor",
  /** Roles whose session may open the doctor workspace (SessionGuard). */
  staffTypes: ["DOCTOR"],
  navSection: "Clinical",
  /** Header search: submits ?q= to the patients page. */
  search: {
    action: DOCTOR_ROUTES.patients,
    param: "q",
    placeholder: "Search patients",
    label: "Search patients",
  },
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
      id: "patients",
      label: "Patients",
      icon: "users",
      href: DOCTOR_ROUTES.patients,
      activeOn: [DOCTOR_ROUTES.patients],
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
    {
      id: "online",
      label: "Online consults",
      icon: "video",
      href: DOCTOR_ROUTES.online,
      activeOn: [DOCTOR_ROUTES.online],
    },
    {
      id: "settings",
      label: "My profile",
      icon: "user",
      href: DOCTOR_ROUTES.settings,
      activeOn: [DOCTOR_ROUTES.settings],
    },
  ],
} as const;

export type DoctorNavItem = (typeof DOCTOR_SHELL_CONFIG.nav)[number];
export type DoctorNavId = DoctorNavItem["id"];
