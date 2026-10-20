import { MODULES } from "@/constants/modules";

const BASE = MODULES.doctor.basePath;

/** API paths owned by the doctor module, relative to API_BASE_URL. */
export const DOCTOR_ENDPOINTS = {
  dashboard: `${BASE}/dashboard`,
  schedule: `${BASE}/schedule`,
} as const;
