// The facility's doctors on a day, with their sittings and queues (contract §4–5), as every
// front desk page shows them.
import type { PILL_TONES } from "@/config/ui.config";

/** What the doctor set for today (contract §5.1). */
export const DOCTOR_PRESENCES = ["AVAILABLE", "IN_CONSULTATION", "AWAY", "OFF_TODAY", "OFFLINE"] as const;

export const DESK_DOCTORS_CONFIG = {
  presences: {
    AVAILABLE: { label: "Available", tone: "good" },
    IN_CONSULTATION: { label: "In consultation", tone: "teal" },
    AWAY: { label: "Away", tone: "warn" },
    OFF_TODAY: { label: "Off today", tone: "muted" },
    OFFLINE: { label: "Offline", tone: "muted" },
  },
  room: "Room {room}",
  sittings: {
    range: "{start} – {end}",
    meta: "{issued} tokens · next #{next} · {waiting} waiting",
  },
  loading: "Loading doctors…",
  retry: "Try again",
  noSittings: "No sittings that day.",
  errors: {
    default: "Couldn't load the doctors for that day.",
    NO_FACILITY: "No facility to work at, so there are no doctors to show.",
  },
} as const satisfies {
  presences: Record<(typeof DOCTOR_PRESENCES)[number], { label: string; tone: (typeof PILL_TONES)[number] }>;
  [key: string]: unknown;
};
