// Values shared by more than one doctor feature.

/** Pill colour variants (see components/doctor/Pill/Pill.module.scss). */
export const PILL_TONES = ["good", "warn", "muted", "teal", "danger"] as const;

/** Avatar gradients; must match $avatar-gradients in styles/abstracts/_variables.scss. */
export const AVATAR_TINTS = ["emerald", "teal", "amber", "rose"] as const;

/** KpiCard icons and trend tones (components/doctor/KpiCard). */
export const KPI_ICONS = ["users", "clock", "video", "activity"] as const;
export const KPI_TONES = ["good", "warn", "muted"] as const;

export const PATIENT_SEXES = ["male", "female", "other"] as const;

export const DOCTOR_COMMON_CONFIG = {
  backLabel: "Back",
  separator: " · ",
  abhaMask: "•••",
  sexLabels: { male: "Male", female: "Female", other: "Other" },
} as const satisfies {
  sexLabels: Record<(typeof PATIENT_SEXES)[number], string>;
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
