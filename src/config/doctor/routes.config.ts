import { MODULES } from "@/constants/modules";

const BASE = MODULES.doctor.basePath;

/** Every page URL in the doctor module. Pages that take an id are built with joinPath:
 *  summary + appointmentId, consultation + consultationId, patientRecord + patientId. */
export const DOCTOR_ROUTES = {
  // Workspace pages (with the sidebar).
  dashboard: BASE,
  schedule: `${BASE}/schedule`,
  online: `${BASE}/online`,
  analytics: `${BASE}/analytics`,
  consultation: `${BASE}/consultation`,
  summary: `${BASE}/summary`,
  patients: `${BASE}/patients`,
  settings: `${BASE}/settings`,
  // Pages without the sidebar (app/doctor/(auth)).
  landing: `${BASE}/landing`,
  signIn: `${BASE}/sign-in`,
  facility: `${BASE}/facility`,
  welcome: `${BASE}/welcome`,
} as const;
