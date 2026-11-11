import { MODULES } from "@/constants/modules";

const BASE = MODULES.admin.basePath;

/** Page URLs of the CareContext console (super admins, contract §15). */
export const ADMIN_ROUTES = {
  home: BASE,
  /** The facilities list is the console's home. */
  facilities: BASE,
  /** + "/{facilityId}": one facility's staff (joinPath). */
  facility: `${BASE}/facilities`,
  admins: `${BASE}/admins`,
  audit: `${BASE}/audit`,
} as const;
