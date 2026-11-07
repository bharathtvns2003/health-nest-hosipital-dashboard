// Everything the doctor Schedule page displays or tunes. No literals in the
// feature or its components; add them here instead.

/** Slot states as the API sends them, in the order of the legend and summary (contract §11). */
export const SLOT_STATUSES = ["AVAILABLE", "BOOKED", "BLOCKED"] as const;

export const SCHEDULE_TABS = ["day", "week", "overrides"] as const;

/** Date overrides (contract §4). */
export const OVERRIDE_TYPES = ["DAY_OFF", "MODIFIED_HOURS", "EXTRA_HOURS"] as const;

/** The weekly-hours editor runs Monday to Sunday; the API counts 0 = Sunday. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const SCHEDULE_CONFIG = {
  title: "Schedule",
  locale: "en-IN",
  dayTitleFormat: { weekday: "short", day: "2-digit", month: "short", year: "numeric" },
  toastDurationMs: 2800,
  /** How far ahead the date-changes list looks. */
  overridesAheadDays: 365,
  /** How often the day grid re-checks which of today's slots have passed. */
  clockTickMs: 60_000,
  /** A new shift's default hours. */
  defaultShift: { start: "09:00", end: "17:00" },
  nextShiftEnd: "18:00",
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
    title: "Weekly working hours",
    subtitle: "Your usual week. Slots are {minutes} minutes (change in My profile). Use several shifts for a split day.",
    working: "Working",
    dayOff: "Day off",
    to: "to",
    shiftStart: "{day} shift {n} start",
    shiftEnd: "{day} shift {n} end",
    removeShift: "Remove shift",
    addShift: "Add shift",
    note: "A shift ending at midnight must end at 23:59. Existing bookings stay as they are when hours change.",
    save: "Save weekly hours",
    saving: "Saving…",
    invalidRange: "Each shift must start before it ends.",
    overlapping: "Shifts on this day overlap.",
  },
  weekdays: { 0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday" },
  overrides: {
    title: "Upcoming date changes",
    subtitle: "One-off changes to your usual week, for the next 12 months.",
    empty: "No date changes. Your weekly hours apply every week.",
    note: "To change a date, delete it and add it again.",
    remove: "Delete date change",
    formTitle: "Add a date change",
    date: "Date",
    change: "Change",
    from: "From",
    to: "To",
    extraNote: "Extra hours must not overlap your usual hours that day.",
    reason: "Reason (optional)",
    reasonPlaceholder: "e.g. Conference",
    save: "Save date change",
    saving: "Saving…",
    row: "{date} · {type}",
    rowTimed: "{date} · {type} {start}–{end}",
  },
  overrideTypes: {
    DAY_OFF: "Day off",
    MODIFIED_HOURS: "Different hours (replace usual)",
    EXTRA_HOURS: "Extra hours (in addition)",
  },
  overrideTypeShort: { DAY_OFF: "Day off", MODIFIED_HOURS: "Different hours", EXTRA_HOURS: "Extra hours" },
  statusLabels: { AVAILABLE: "Open", BOOKED: "Booked", BLOCKED: "Blocked" },
  /** Field limit the backend enforces on a block or override reason. */
  reasonMax: 255,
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
    default: "That didn't save. Please try again.",
    INVALID_TIME_RANGE: "The times must line up with your slots and start before they end.",
    INVALID_DATE: "Past dates can't be changed.",
    SLOT_ALREADY_BLOCKED: "Part of that range is already blocked.",
    SLOT_HAS_BOOKING: "A patient is booked in that range. Cancel or move the visit first.",
    SLOT_BLOCK_NOT_FOUND: "That block was already removed.",
    OVERLAPPING_BLOCKS: "Shifts on the same day overlap, or a day off also has shifts.",
    INVALID_OVERRIDE_DATE: "Pick today or a later date.",
    OVERRIDE_CONFLICT: "That date already has a change that conflicts with this one.",
    OVERRIDE_NOT_FOUND: "That date change was already removed.",
  },
} as const satisfies {
  dayTitleFormat: Intl.DateTimeFormatOptions;
  tabs: Record<(typeof SCHEDULE_TABS)[number], string>;
  overrideTypes: Record<(typeof OVERRIDE_TYPES)[number], string>;
  overrideTypeShort: Record<(typeof OVERRIDE_TYPES)[number], string>;
  statusLabels: Record<(typeof SLOT_STATUSES)[number], string>;
  [key: string]: unknown;
};
