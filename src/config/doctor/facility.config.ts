// The facility picker: shown after sign-in to a doctor who works at several facilities.
export const FACILITY_CONFIG = {
  labels: {
    title: "Where are you working today?",
    subtitle: "Your queue, schedule and patients are separate at each facility.",
    loading: "Loading your facilities…",
    current: "Current facility",
    doctor: "Doctor",
    suspended: "Suspended by CareContext. Not available.",
    opening: "Opening…",
    empty: "You aren't enrolled as a doctor at any facility.",
    backToSignIn: "← Back to sign-in",
  },
  errors: {
    default: "Couldn't load your facilities. Please try again.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
} as const;
