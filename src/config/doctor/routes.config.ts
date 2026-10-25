import { MODULES } from "@/constants/modules";

const BASE = MODULES.doctor.basePath;

/** Every page URL in the doctor module.
 *  `summary` and `consultation` take a patient id: joinPath(DOCTOR_ROUTES.summary, id). */
export const DOCTOR_ROUTES = {
  // Workspace pages (with the sidebar).
  dashboard: BASE,
  schedule: `${BASE}/schedule`,
  online: `${BASE}/online`,
  analytics: `${BASE}/analytics`,
  consultation: `${BASE}/consultation`,
  summary: `${BASE}/summary`,
  // Pages without the sidebar (app/doctor/(auth)).
  landing: `${BASE}/landing`,
  signIn: `${BASE}/sign-in`,
  welcome: `${BASE}/welcome`,
} as const;
