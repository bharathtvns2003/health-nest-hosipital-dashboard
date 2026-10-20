import { MODULES } from "@/constants/modules";

const BASE = MODULES.doctor.basePath;

/** Every page URL in the doctor module. Pages not built yet will 404 until they are. */
export const DOCTOR_ROUTES = {
  dashboard: BASE,
  schedule: `${BASE}/schedule`,
  online: `${BASE}/online`,
  analytics: `${BASE}/analytics`,
  consultation: `${BASE}/consultation`,
  summary: `${BASE}/summary`,
} as const;
