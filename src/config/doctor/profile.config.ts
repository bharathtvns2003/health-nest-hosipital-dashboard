// The signed-in doctor: sidebar card (name, facility, presence, sign-out).

/** Presence values the backend accepts (contract §18 "Staff current status"). */
export const PRESENCE_STATUSES = ["AVAILABLE", "IN_CONSULTATION", "AWAY", "OFF_TODAY", "OFFLINE"] as const;

/** Presence dot colours (ProfileCard.module.scss). */
export const PRESENCE_TONES = ["good", "warn", "away", "muted"] as const;

export const PROFILE_CONFIG = {
  labels: {
    signOut: "Sign out",
    loading: "Loading…",
    facility: "Facility",
    switchFacility: "Switch workspace",
    presence: "Presence status",
    fallbackSpecialty: "Doctor",
  },
  presence: {
    AVAILABLE: { label: "Available", tone: "good" },
    IN_CONSULTATION: { label: "In consultation", tone: "warn" },
    AWAY: { label: "Away", tone: "away" },
    OFF_TODAY: { label: "Off today", tone: "muted" },
    OFFLINE: { label: "Offline", tone: "muted" },
  },
} as const satisfies {
  presence: Record<
    (typeof PRESENCE_STATUSES)[number],
    { label: string; tone: (typeof PRESENCE_TONES)[number] }
  >;
  [key: string]: unknown;
};
