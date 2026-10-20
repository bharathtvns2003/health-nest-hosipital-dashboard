// Everything the doctor Schedule page displays or tunes. No literals in the
// feature or its components; add them here instead.

/** Slot states, in the order they appear in the legend and summary. */
export const SLOT_STATUSES = ["available", "booked", "blocked"] as const;

export const SCHEDULE_CONFIG = {
  title: "Schedule",
  locale: "en-GB",
  weekdayFormat: { weekday: "short" },
  dateFormat: { day: "2-digit", month: "short" },
  toastDurationMs: 2800,
  labels: {
    heading: "My availability",
    description:
      "Set the hours you're open for consultations. Patients can only book available slots.",
    working: "Working",
    off: "Off",
    workingDay: "Working day",
    dayOff: "Marked as off — no bookings this day.",
    tip: "Tip: tap a slot to block or re-open it. Booked slots can't be changed here.",
    summaryTitle: "Day summary",
    save: "Save availability",
    saving: "Saving…",
    saved: "Availability saved successfully",
    loading: "Loading schedule…",
  },
  statusLabels: {
    available: "Available",
    booked: "Booked",
    blocked: "Blocked",
  },
} as const satisfies {
  weekdayFormat: Intl.DateTimeFormatOptions;
  dateFormat: Intl.DateTimeFormatOptions;
  statusLabels: Record<(typeof SLOT_STATUSES)[number], string>;
  [key: string]: unknown;
};
