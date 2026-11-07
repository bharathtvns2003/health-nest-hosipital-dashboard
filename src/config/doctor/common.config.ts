// Values shared by more than one doctor feature.
import type { AccessProblem } from "@/config/errors.config";

/** Pill colour variants (see components/doctor/Pill/Pill.module.scss). */
export const PILL_TONES = ["good", "warn", "muted", "teal", "danger"] as const;

/** Avatar gradients; must match $avatar-gradients in styles/abstracts/_variables.scss. */
export const AVATAR_TINTS = ["emerald", "teal", "amber", "rose"] as const;

/** KpiCard icons and trend tones (components/doctor/KpiCard). */
export const KPI_ICONS = ["users", "clock", "video", "activity"] as const;
export const KPI_TONES = ["good", "warn", "muted"] as const;

/** Patient gender as the API sends it (contract §18). */
export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;

/** Appointment status as the API sends it (contract §18). */
export const APPOINTMENT_STATUSES = [
  "SCHEDULED",
  "CHECKED_IN",
  "WAITING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;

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
  accessProblems: {
    WRONG_ROLE: {
      title: "This account can't open the doctor workspace here",
      body: "The backend has no doctor profile for you at this facility. Ask your facility admin to add you as a doctor, or switch to another facility.",
      canSwitchFacility: true,
    },
    DEV_TOKEN_REJECTED: {
      title: "The dev access token was rejected",
      body: "NEXT_PUBLIC_DEV_ACCESS_TOKEN in .env.local is invalid or has expired. Replace it and restart the dev server, or remove it to sign in by phone.",
      canSwitchFacility: false,
    },
  },
  switchFacility: "Switch facility",
} as const satisfies {
  accessProblems: Record<AccessProblem, { title: string; body: string; canSwitchFacility: boolean }>;
  genderLabels: Record<(typeof GENDERS)[number], string>;
  genderShort: Record<(typeof GENDERS)[number], string>;
  appointmentStatuses: Record<(typeof APPOINTMENT_STATUSES)[number], { label: string; tone: PillTone }>;
  [key: string]: unknown;
};

/** Brand text shown on the sidebar, landing, sign-in and welcome pages. */
export const DOCTOR_BRAND = {
  name: "CareContext",
  product: "Clinical Workspace",
  company: "CareContext HealthTech Pvt. Ltd.",
  taglineLead: "Every patient.",
  taglineAccent: "Complete context.",
  copyright: "© {company}",
  /** LogoMark size in px on the brand pages. */
  logoSize: 44,
} as const;

/** Upload limits the backend enforces (contract §1): 10 MB per file, 50 MB per request, 1–5 files. */
export const FILE_UPLOAD_CONFIG = {
  accept: ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png",
  types: ["application/pdf", "image/jpeg", "image/png"],
  maxFiles: 5,
  maxFileBytes: 10 * 1024 * 1024,
  maxTotalBytes: 50 * 1024 * 1024,
  labels: {
    drop: "Drag & drop or click to browse",
    hint: "PDF / JPG / PNG · up to {max} files · 10 MB each",
    remove: "Remove {name}",
    size: "{kb} KB",
    badType: "{name}: only PDF, JPG or PNG",
    tooBig: "{name} is over 10 MB",
    tooMany: "At most {max} files",
    totalTooBig: "Together the files must be under 50 MB",
  },
} as const;

/** Shared dialog chrome (components/doctor/Modal). */
export const MODAL_CONFIG = { closeLabel: "Close" } as const;
