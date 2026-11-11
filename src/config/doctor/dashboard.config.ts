// Everything the doctor Dashboard (home) page displays or tunes. No literals
// in the feature or its components; add them here instead.
import type { KPI_ICONS } from "./common.config";
import type { PILL_TONES } from "@/config/ui.config";

export const KPI_IDS = ["patientsToday", "waiting", "avgConsult"] as const;
/** Whether the Mitra summary for a queue row can be opened yet. */
export const MITRA_READINESS = ["ready", "preparing", "unavailable", "notApplicable"] as const;
/** What a queue row offers, by appointment status. */
export const QUEUE_ACTIONS = ["cancel", "open", "resume"] as const;

type PillTone = (typeof PILL_TONES)[number];
type KpiIcon = (typeof KPI_ICONS)[number];

export const DASHBOARD_CONFIG = {
  locale: "en-IN",
  /** Stands in for the QUEUE_UPDATE / MITRA_READY WebSocket topics (contract §16). */
  refreshEveryMs: 15_000,
  /** Minutes past the slot before a patient who hasn't arrived is shown as late. */
  lateAfterMinutes: 10,
  /** How long "Undo" stays after Cancel; the cancel is sent when it closes. */
  undoCancelMs: 6_000,
  /** Queue order: who the doctor sees next comes first; the "#" column keeps the booking number. */
  queueOrder: ["IN_PROGRESS", "CHECKED_IN", "WAITING", "SCHEDULED", "NO_SHOW", "COMPLETED", "CANCELLED"],
  weekdayFormat: { weekday: "narrow" },
  weekdayLongFormat: { weekday: "long" },
  greetings: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", neutral: "Hello" },
  /** IST hours where the greeting changes. */
  greetingHours: { afternoon: 12, evening: 17 },
  labels: {
    loading: "Loading dashboard…",
    queue: "Today's queue",
    updated: "Updated {time} · refreshes every 15s",
    emptyQueue: "No patients in today's queue.",
    queueNote: "Patients check in from their app. You can start a consultation once they have checked in.",
    noComplaint: "No complaint recorded",
    checkedInAt: "in at {time}",
    upNext: "Up next",
    upNextEmpty: "Nobody has checked in yet.",
    openSummary: "Open summary",
    inConsultation: "In consultation",
    resumeConsultation: "Resume consultation",
    week: "This week",
    weekSubtitle: "Completed consultations per day",
    weekBarLabel: "{day}: {count} consultations",
    viewAnalytics: "View analytics",
    avgMinutes: "{minutes}m",
    noValue: "—",
    lateMinutes: "{minutes}m late",
    lateHours: "{hours}h {minutes}m late",
    cancelPending: "{name}'s {time} appointment will be cancelled.",
    undo: "Undo",
    nameSeparator: ", ",
  },
  queueColumns: {
    number: "#",
    patient: "Patient",
    slot: "Slot",
    mitra: "Mitra",
    status: "Status",
  },
  kpis: {
    patientsToday: { label: "Patients today", icon: "users" },
    waiting: { label: "Waiting now", icon: "clock" },
    avgConsult: { label: "Avg consult today", icon: "activity" },
  },
  waitingTrend: "Now",
  mitra: {
    ready: { label: "Mitra ready", tone: "good", spark: true },
    preparing: { label: "Preparing", tone: "warn", spark: false },
    unavailable: { label: "Unavailable", tone: "muted", spark: false },
    notApplicable: { label: "—", tone: "muted", spark: false },
  },
  actionLabels: {
    cancel: "Cancel",
    summary: "Summary",
    start: "Start",
    starting: "Starting…",
    resume: "Resume",
  },
  errors: {
    default: "Couldn't load the dashboard. Please try again.",
    NETWORK: "Couldn't reach the server. Check your connection; it may be waking up.",
  },
  actionErrors: {
    default: "That didn't work. Please try again.",
    INVALID_APPOINTMENT_STATUS: "This visit has moved on; the queue has been refreshed.",
    CONSULTATION_ALREADY_EXISTS: "A consultation was already started for this visit on another device.",
    APPOINTMENT_NOT_FOUND: "This appointment no longer exists.",
    RESUME_UNKNOWN:
      "This consultation was started in another browser, so it can't be reopened here yet. Continue it where it was started.",
  },
} as const satisfies {
  weekdayFormat: Intl.DateTimeFormatOptions;
  weekdayLongFormat: Intl.DateTimeFormatOptions;
  kpis: Record<(typeof KPI_IDS)[number], { label: string; icon: KpiIcon }>;
  mitra: Record<(typeof MITRA_READINESS)[number], { label: string; tone: PillTone; spark: boolean }>;
  [key: string]: unknown;
};
