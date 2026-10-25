// Everything the doctor patient Summary page displays or tunes.
import type { PILL_TONES } from "./common.config";

export const VITAL_IDS = ["bp", "pulse", "spo2", "temp", "weight"] as const;
export const LAB_STATUSES = ["high", "ok", "pending"] as const;
export const INTAKE_MODES = ["voice", "text"] as const;

type PillTone = (typeof PILL_TONES)[number];

export const SUMMARY_CONFIG = {
  locale: "en-GB",
  visitDateFormat: { day: "2-digit", month: "short", year: "numeric" },
  chartDateFormat: { day: "2-digit", month: "short" },
  labels: {
    loading: "Loading patient summary…",
    loadError: "Couldn't load this patient's summary. Check the link or try again.",
    startConsultation: "Start consultation",
    abhaPrefix: "ABHA",
    aiSummary: "Dr. Mitra summary:",
    allergies: "Allergies:",
    allergyWarning: "Avoid these drug classes.",
    allergyItem: "{substance} — {reaction}",
    sentenceEnd: ".",
    intake: "Chief complaint & intake",
    intakeSource: "Captured by the patient in the waiting room · auto-translated from {language}",
    vitals: "Vitals (logged at front desk)",
    vitalFlagged: "{vital} elevated",
    bpTrend: "BP — last {count} readings",
    bpTrendNote: "(mmHg, systolic / diastolic)",
    bpLegendNormal: "Normal",
    bpLegendElevated: "Elevated ≥ {systolic}/{diastolic}",
    bpReadingLabel: "{date}: {systolic}/{diastolic} mmHg",
    today: "Today",
    pastVisits: "Past prescriptions & visits",
    medicines: "Active medicines",
    labs: "Recent labs",
    viewAll: "View all",
    conditions: "Conditions",
    flags: "Flags",
  },
  intakeModes: { voice: "Voice", text: "Typed" },
  vitals: {
    bp: { label: "BP", unit: "mmHg" },
    pulse: { label: "Pulse", unit: "bpm" },
    spo2: { label: "SpO₂", unit: "%" },
    temp: { label: "Temp", unit: "°F" },
    weight: { label: "Weight", unit: "kg" },
  },
  labStatuses: {
    high: { label: "High", tone: "warn" },
    ok: { label: "OK", tone: "good" },
    pending: { label: "Pending", tone: "muted" },
  },
  /**
   * BP chart scale in mmHg. Gridlines every `gridStep`; a reading is elevated
   * when systolic ≥ `systolicElevatedAt` or diastolic ≥ `diastolicElevatedAt`
   * (ACC/AHA stage 1).
   */
  bpChart: { min: 60, max: 160, gridStep: 20, systolicElevatedAt: 130, diastolicElevatedAt: 80 },
} as const satisfies {
  visitDateFormat: Intl.DateTimeFormatOptions;
  chartDateFormat: Intl.DateTimeFormatOptions;
  intakeModes: Record<(typeof INTAKE_MODES)[number], string>;
  vitals: Record<(typeof VITAL_IDS)[number], { label: string; unit: string }>;
  labStatuses: Record<(typeof LAB_STATUSES)[number], { label: string; tone: PillTone }>;
  [key: string]: unknown;
};
