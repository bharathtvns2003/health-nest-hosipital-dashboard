// Everything the doctor Dashboard (home) page displays or tunes. No literals
// in the feature or its components; add them here instead.

export const KPI_IDS = ["patientsToday", "waiting", "onlineConsults", "avgConsult"] as const;
export const QUEUE_FILTERS = ["all", "inPerson", "online"] as const;
export const CONSULT_TYPES = ["inPerson", "online"] as const;
export const QUEUE_CONTEXTS = ["mitraReady", "intakePending"] as const;
export const QUEUE_STATUSES = ["waiting", "intakeDone", "vitals", "scheduled"] as const;
export const QUEUE_ACTIONS = ["start", "open"] as const;
export const TREND_TONES = ["good", "warn"] as const;
/** Pill colour variants (see Pill.module.scss). */
export const PILL_TONES = ["good", "warn", "muted", "teal"] as const;
/** Avatar gradients; must match $avatar-gradients in styles/abstracts/_variables.scss. */
export const AVATAR_TINTS = ["emerald", "teal", "amber", "rose"] as const;

type PillTone = (typeof PILL_TONES)[number];
type KpiIcon = "users" | "clock" | "video" | "activity";

export const DASHBOARD_CONFIG = {
  greeting: "Good morning",
  locale: "en-GB",
  weekdayFormat: { weekday: "narrow" },
  labels: {
    loading: "Loading dashboard…",
    liveQueue: "Live queue",
    emptyQueue: "No patients in this view.",
    upNext: "Up next",
    upNextEmpty: "No more patients today.",
    mitraSummary: "Dr. Mitra summary ready — BP trend, active meds & intake.",
    openSummary: "Open summary",
    week: "This week",
    weekSubtitle: "Consultations per day",
    viewAnalytics: "View analytics",
    abhaPrefix: "ABHA •••",
    separator: " · ",
    nameSeparator: ", ",
  },
  queueColumns: {
    patient: "Patient",
    type: "Type",
    time: "Time",
    context: "Context",
    status: "Status",
  },
  kpis: {
    patientsToday: { label: "Patients today", icon: "users" },
    waiting: { label: "Waiting", icon: "clock" },
    onlineConsults: { label: "Online consults", icon: "video" },
    avgConsult: { label: "Avg consult", icon: "activity" },
  },
  filterLabels: { all: "All", inPerson: "In-person", online: "Online" },
  types: {
    inPerson: { label: "In-person", tone: "good" },
    online: { label: "Online", tone: "teal" },
  },
  contexts: {
    mitraReady: { label: "Mitra ready", tone: "good", spark: true },
    intakePending: { label: "Intake pending", tone: "warn", spark: false },
  },
  statuses: {
    waiting: { label: "Waiting", tone: "warn" },
    intakeDone: { label: "Intake done", tone: "muted" },
    vitals: { label: "Vitals", tone: "muted" },
    scheduled: { label: "Scheduled", tone: "muted" },
  },
  actionLabels: { start: "Start", join: "Join", open: "Open" },
} as const satisfies {
  weekdayFormat: Intl.DateTimeFormatOptions;
  kpis: Record<(typeof KPI_IDS)[number], { label: string; icon: KpiIcon }>;
  filterLabels: Record<(typeof QUEUE_FILTERS)[number], string>;
  types: Record<(typeof CONSULT_TYPES)[number], { label: string; tone: PillTone }>;
  contexts: Record<(typeof QUEUE_CONTEXTS)[number], { label: string; tone: PillTone; spark: boolean }>;
  statuses: Record<(typeof QUEUE_STATUSES)[number], { label: string; tone: PillTone }>;
  [key: string]: unknown;
};
