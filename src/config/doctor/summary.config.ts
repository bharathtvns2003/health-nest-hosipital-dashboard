// Everything the visit Summary page (before and during a consultation) displays or tunes.
export const SUMMARY_CONFIG = {
  locale: "en-IN",
  /** While Mitra is still writing (404 SUMMARY_NOT_GENERATED), ask again this often (contract §13). */
  mitraPollMs: 10_000,
  /** The list the model appends when something is ambiguous or conflicting. */
  needsReviewMarker: "Needs review:",
  labels: {
    loading: "Loading visit…",
    startConsultation: "Start consultation",
    starting: "Starting…",
    resumeConsultation: "Resume consultation",
    notCheckedIn: "{name} hasn't checked in yet. Their record opens to you once they check in from the patient app.",
    aiSummary: "Dr. Mitra summary:",
    needsReview: "Needs review",
    needsReviewHint: "Open the original document from Full history once the consultation starts.",
    aiMeta: "AI-generated at {time} · {model} · verify before acting on it",
    mitraPreparing:
      "Mitra is preparing the summary. It is generated after check-in and refreshed when vitals are recorded. Checking again every few seconds.",
    mitraOutdated:
      "Vitals were recorded at {time}, after this summary was written, so the figures above may be out of date. Mitra is updating it; check the Vitals card for the latest readings.",
    mitraClosed: "The Mitra summary is available from check-in until the consultation is completed.",
    mitraUnavailable: "The Mitra summary couldn't be loaded.",
    reason: "Reason for visit",
    reasonSlot: "Slot {time}",
    reasonCheckedIn: "Slot {time} · checked in at {checkedIn}",
    noComplaint: "The patient didn't add a complaint when booking.",
    resumeElsewhere:
      "This consultation was started in another browser, so it can't be reopened here yet. Continue it where it was started.",
  },
  errors: {
    default: "Couldn't load this visit. Check the link or try again.",
    APPOINTMENT_NOT_FOUND: "This appointment doesn't exist.",
    ACCESS_DENIED: "This visit isn't one of yours.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
} as const;
