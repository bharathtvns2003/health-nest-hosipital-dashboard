// Values shared by more than one doctor feature.
import type { PILL_TONES } from "@/config/ui.config";
import type { APPOINTMENT_STATUSES, GENDERS } from "@/constants/enums";

/** KpiCard icons and trend tones (components/doctor/KpiCard). */
export const KPI_ICONS = ["users", "clock", "video", "activity"] as const;
export const KPI_TONES = ["good", "warn", "muted"] as const;

type PillTone = (typeof PILL_TONES)[number];

export const DOCTOR_COMMON_CONFIG = {
  backLabel: "Back",
  separator: " · ",
  /** Shown when a first load or sign-in is still waiting after `afterMs` (the hosted backend sleeps when idle). */
  slowServer: {
    afterMs: 5_000,
    message: "The server is waking up. The first request after a quiet spell can take up to a minute.",
  },
  /** Dates and times are shown in the browser's locale conventions for India. */
  locale: "en-IN",
  genderLabels: { MALE: "Male", FEMALE: "Female", OTHER: "Other" },
  genderShort: { MALE: "M", FEMALE: "F", OTHER: "O" },
  unknownGender: "—",
  appointmentStatuses: {
    SCHEDULED: { label: "Not arrived", tone: "muted" },
    CHECKED_IN: { label: "Checked in", tone: "warn" },
    WAITING: { label: "Waiting", tone: "warn" },
    IN_PROGRESS: { label: "In consultation", tone: "teal" },
    COMPLETED: { label: "Completed", tone: "good" },
    CANCELLED: { label: "Cancelled", tone: "muted" },
    NO_SHOW: { label: "No-show", tone: "danger" },
  },
  /** Shown in place of the page when the account itself can't use the workspace (SessionGuard). */
} as const satisfies {
  genderLabels: Record<(typeof GENDERS)[number], string>;
  genderShort: Record<(typeof GENDERS)[number], string>;
  appointmentStatuses: Record<(typeof APPOINTMENT_STATUSES)[number], { label: string; tone: PillTone }>;
  [key: string]: unknown;
};

