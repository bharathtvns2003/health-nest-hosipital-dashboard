import { MODULES } from "@/constants/modules";

const BASE = MODULES.frontdesk.basePath;

/** Every page URL in the front desk module. */
export const FRONTDESK_ROUTES = {
  appointments: BASE,
  doctorHours: `${BASE}/doctor-hours`,
  /** Facility admins only (front-desk contract §13). */
  trail: `${BASE}/trail`,
} as const;
