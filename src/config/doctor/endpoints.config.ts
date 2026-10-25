import { MODULES } from "@/constants/modules";

const BASE = MODULES.doctor.basePath;

/** API paths owned by the doctor module, relative to API_BASE_URL. Add ids with joinPath(). */
export const DOCTOR_ENDPOINTS = {
  dashboard: `${BASE}/dashboard`,
  schedule: `${BASE}/schedule`,
  /** + "/{patientId}": GET the patient summary. */
  patientSummary: `${BASE}/patients`,
  /** + "/{patientId}": GET the consultation setup, POST to complete it. */
  consultations: `${BASE}/consultations`,
  /** GET today's online consultation queue. */
  online: `${BASE}/online`,
  analytics: `${BASE}/analytics`,
  /** GET the signed-in doctor, PUT to save it after sign-in. */
  profile: `${BASE}/profile`,
  /** POST { phone }: sends a one-time code. */
  sendOtp: `${BASE}/auth/otp`,
  /** POST { phone, code }: checks the code. */
  verifyOtp: `${BASE}/auth/otp/verify`,
} as const;
