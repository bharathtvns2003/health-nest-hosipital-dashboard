// The front desk's Doctor hours page: a doctor's usual week and date changes, which the desk of
// the doctor's facility may change (doctor contract §4). The editors' own copy is HOURS_CONFIG.
import { HOURS_CONFIG } from "@/config/hours.config";

export const DOCTOR_HOURS_CONFIG = {
  title: "Doctor hours",
  description: "Change a doctor's usual week, or add a day off or different hours on one date.",
  doctor: "Doctor",
  loading: "Loading…",
  noDoctors: "No doctors are enrolled at this facility.",
  weekSubtitle: "{name}'s usual week. Use several shifts for a split day.",
  toastMs: 2_800,
  toasts: {
    week: "Weekly hours saved",
    overrideSaved: "Date change saved",
    overrideDeleted: "Date change removed",
  },
  errors: { default: "Couldn't load these hours. Please try again." },
  saveErrors: {
    ...HOURS_CONFIG.saveErrors,
    default: "That didn't save. Please try again.",
    ACCESS_DENIED: "Only the doctor, their facility admin or its front desk can change these hours.",
  },
} as const;
