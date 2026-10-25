// Everything the doctor Online consults page displays or tunes.
export const ONLINE_STATUSES = ["waiting", "scheduled"] as const;
export const CALL_TYPES = ["video", "audio"] as const;
export const ONLINE_STAT_IDS = ["waiting", "completed", "avgCall"] as const;

export const ONLINE_CONFIG = {
  timerIntervalMs: 1000,
  labels: {
    title: "Online consults",
    heading: "Online consultation room",
    summary: "{waiting} waiting · {total} scheduled today",
    loading: "Loading online consults…",
    loadError: "Couldn't load online consults. Please refresh to try again.",
    callType: "Call type",
    queue: "Online queue",
    emptyQueue: "No online consultations today.",
    waitingDot: "Waiting",
    mitra: "Mitra",
    slot: "ABHA {mask} {abha} · Slot {time}",
    join: "Join {type} call",
    openSummary: "Open summary",
    writePrescription: "Write prescription",
    endCall: "End call",
    live: "Live",
    you: "You",
    cameraOn: "Camera on",
    cameraOff: "Camera off",
    mute: "Mute",
    unmute: "Unmute",
    turnCameraOff: "Turn camera off",
    turnCameraOn: "Turn camera on",
    connected: "Patient connected · {type} call",
    audioInProgress: "Audio call in progress",
    visitContext: "Visit context",
    mitraReady: "Dr. Mitra summary ready — vitals, meds & intake are in Open summary.",
    selectTitle: "Select a patient to start",
    selectHelp: "Choose from the online queue, then join a video or audio call.",
    joinNext: "Join next waiting patient",
  },
  callTypes: {
    video: { label: "Video call", short: "Video", noun: "video" },
    audio: { label: "Audio only", short: "Audio", noun: "audio" },
  },
  stats: {
    waiting: { label: "Waiting now", tone: "warn" },
    completed: { label: "Completed today", tone: "good" },
    avgCall: { label: "Avg call time", tone: "plain" },
  },
  avgCallValue: "{minutes}m",
} as const satisfies {
  callTypes: Record<(typeof CALL_TYPES)[number], { label: string; short: string; noun: string }>;
  stats: Record<(typeof ONLINE_STAT_IDS)[number], { label: string; tone: "warn" | "good" | "plain" }>;
  [key: string]: unknown;
};
