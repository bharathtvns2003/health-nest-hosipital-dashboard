// A doctor's working hours: the usual week and one-off date changes (doctor contract §4).
// Shared by the doctor's own Schedule page and the front desk's Doctor hours page.

/** Date overrides (doctor contract §4). */
export const OVERRIDE_TYPES = ["DAY_OFF", "MODIFIED_HOURS", "EXTRA_HOURS"] as const;

/** The weekly-hours editor runs Monday to Sunday; the API counts 0 = Sunday. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const HOURS_CONFIG = {
  locale: "en-IN",
  /** How far ahead the date-changes list looks. */
  overridesAheadDays: 365,
  /** A new shift's default hours. */
  defaultShift: { start: "09:00", end: "17:00" },
  nextShiftEnd: "18:00",
  week: {
    title: "Weekly working hours",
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
    subtitle: "One-off changes to the usual week, for the next 12 months.",
    empty: "No date changes. The weekly hours apply every week.",
    note: "To change a date, delete it and add it again.",
    remove: "Delete date change",
    formTitle: "Add a date change",
    date: "Date",
    change: "Change",
    from: "From",
    to: "To",
    extraNote: "Extra hours must not overlap the usual hours that day.",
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
  /** Field limit the backend enforces on an override reason. */
  reasonMax: 255,
  /** Failures of the availability and override writes, by backend code. */
  saveErrors: {
    INVALID_TIME_RANGE: "The times must line up with the slots and start before they end.",
    INVALID_DATE: "Past dates can't be changed.",
    OVERLAPPING_BLOCKS: "Shifts on the same day overlap, or a day off also has shifts.",
    INVALID_OVERRIDE_DATE: "Pick today or a later date.",
    OVERRIDE_CONFLICT: "That date already has a change that conflicts with this one.",
    OVERRIDE_NOT_FOUND: "That date change was already removed.",
  },
} as const satisfies {
  overrideTypes: Record<(typeof OVERRIDE_TYPES)[number], string>;
  overrideTypeShort: Record<(typeof OVERRIDE_TYPES)[number], string>;
  [key: string]: unknown;
};
