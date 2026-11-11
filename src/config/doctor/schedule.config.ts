// Everything the doctor Schedule page displays or tunes. No literals in the
// feature or its components; add them here instead. The weekly hours and date changes
// themselves are shared with the front desk: HOURS_CONFIG in config/hours.config.ts.
import { HOURS_CONFIG } from "@/config/hours.config";

/** Slot states as the API sends them, in the order of the legend and summary (contract §11). */
export const SLOT_STATUSES = ["AVAILABLE", "BOOKED", "BLOCKED"] as const;

export const SCHEDULE_TABS = ["day", "week", "overrides"] as const;

export const SCHEDULE_CONFIG = {
  title: "Schedule",
  locale: "en-IN",
  dayTitleFormat: { weekday: "short", day: "2-digit", month: "short", year: "numeric" },
  toastDurationMs: 2800,
  /** How often the day grid re-checks which of today's slots have passed. */
  clockTickMs: 60_000,
  labels: {
    heading: "My schedule",
    description: "Patients can only book open slots inside your working hours.",
    loading: "Loading schedule…",
  },
  tabs: { day: "Day view", week: "Weekly hours", overrides: "Date changes" },
  day: {
    previous: "Previous day",
    next: "Next day",
    today: "Today",
    slotLength: "{minutes}-minute slots",
    notWorking: "Not a working day.",
    notWorkingHint: "Change it under Weekly hours, or add extra hours under Date changes.",
    tipPast: "Past days are read-only.",
    /** An open slot today whose start time has gone by. */
    elapsed: "Passed",
    tip: "Select one or more consecutive open slots to block them. Booked slots stay as they are.",
    selected: "Selected",
    summaryTitle: "Summary",
    blockTitle: "Block selected slots",
    blockRange: "{start}–{end} · {count} slot(s)",
    reason: "Reason (optional)",
    reasonPlaceholder: "e.g. Lunch, ward round",
    clear: "Clear",
    block: "Block",
    blocking: "Blocking…",
    blockedTitle: "Blocked",
    blockedRange: "{start}–{end}",
    unblock: "Unblock",
  },
  week: {
    subtitle: "Your usual week. Slots are {minutes} minutes (change in My profile). Use several shifts for a split day.",
  },
  statusLabels: { AVAILABLE: "Open", BOOKED: "Booked", BLOCKED: "Blocked" },
  /** Field limit the backend enforces on a block reason. */
  reasonMax: HOURS_CONFIG.reasonMax,
  toasts: {
    blocked: "Slots blocked",
    unblocked: "Slots re-opened",
    weekSaved: "Weekly hours saved",
    overrideSaved: "Date change saved",
    overrideDeleted: "Date change removed",
  },
  errors: {
    default: "Couldn't load your schedule. Please try again.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
  saveErrors: {
    ...HOURS_CONFIG.saveErrors,
    default: "That didn't save. Please try again.",
    INVALID_TIME_RANGE: "The times must line up with your slots and start before they end.",
    SLOT_ALREADY_BLOCKED: "Part of that range is already blocked.",
    SLOT_HAS_BOOKING: "A patient is booked in that range. Cancel or move the visit first.",
    SLOT_BLOCK_NOT_FOUND: "That block was already removed.",
  },
} as const satisfies {
  dayTitleFormat: Intl.DateTimeFormatOptions;
  tabs: Record<(typeof SCHEDULE_TABS)[number], string>;
  statusLabels: Record<(typeof SLOT_STATUSES)[number], string>;
  [key: string]: unknown;
};
