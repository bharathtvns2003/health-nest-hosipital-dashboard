// A patient's record as a doctor sees it (contract §7): allergies, vitals,
// conditions, this doctor's prescriptions and tests. Shown on the visit summary
// and on the patient record page.
import type { PILL_TONES } from "@/config/ui.config";

type PillTone = (typeof PILL_TONES)[number];

export const ALLERGEN_TYPES = ["DRUG", "FOOD", "ENVIRONMENTAL"] as const;
export const ALLERGY_SEVERITIES = ["MILD", "MODERATE", "SEVERE"] as const;
export const CONDITION_STATUSES = ["ACTIVE", "RESOLVED", "MANAGED"] as const;
export const PRESCRIPTION_STATUSES = [
  "PENDING_CONFIRMATION",
  "PROCESSING",
  "ACTIVE",
  "COMPLETED",
  "ARCHIVED",
  "DELETED",
  "FAILED",
] as const;
/**
 * `PATIENT` stands for the API's null source (an upload by the patient). DESK_PAST and DESK_PAPER
 * are papers the front desk uploaded (front-desk contract §16).
 */
export const PRESCRIPTION_SOURCES = ["DOCTOR_WRITTEN", "DOCTOR_UPLOADED", "DESK_PAPER", "DESK_PAST", "PATIENT"] as const;
export const INVESTIGATION_STATUSES = ["ORDERED", "RESULT_UPLOADED"] as const;
export const MEAL_TIMINGS = ["PRE_MEAL", "POST_MEAL", "ANYTIME"] as const;

export const PATIENT_RECORD_CONFIG = {
  locale: "en-IN",
  /** Readings asked for on the visit summary and on the record page. */
  vitalsLimit: { summary: 6, record: 12 },
  chartDateFormat: { day: "2-digit", month: "short" },
  /** Used when the doctor has no vitals template yet (My profile). */
  defaultVitals: [
    { key: "bp", label: "BP", unit: "mmHg" },
    { key: "pulse", label: "Pulse", unit: "bpm" },
    { key: "spo2", label: "SpO₂", unit: "%" },
    { key: "temp", label: "Temp", unit: "°F" },
    { key: "weight", label: "Weight", unit: "kg" },
  ],
  /** The vitals key holding "systolic/diastolic". */
  bpKey: "bp",
  /**
   * BP chart scale in mmHg. Gridlines every `gridStep`; a reading is elevated
   * when systolic ≥ `systolicElevatedAt` or diastolic ≥ `diastolicElevatedAt`
   * (ACC/AHA stage 1).
   */
  bpChart: { min: 60, max: 160, gridStep: 20, systolicElevatedAt: 130, diastolicElevatedAt: 80 },
  labels: {
    loading: "Loading patient record…",
    restrictedNote:
      "Showing your own prescriptions and tests. Records from other doctors are visible only during a consultation, with the patient's consent.",
    allergies: "Allergies:",
    noAllergies: "None recorded",
    allergyItem: "{name} — {reaction}",
    allergySeverity: "({severity})",
    allergyAddedBy: "· added by {name}",
    recordAllergy: "Record allergy",
    vitals: "Vitals",
    vitalsRecorded: "Last recorded {date}, {time}",
    noVitals: "No vitals recorded yet.",
    loadingVitals: "Loading vitals…",
    recordVitals: "Record vitals",
    bpElevated: "BP elevated",
    bpTrend: "BP — last {count} readings",
    bpTrendNote: "(mmHg, systolic / diastolic)",
    bpLegendNormal: "Normal",
    bpLegendElevated: "Elevated ≥ {systolic}/{diastolic}",
    bpReadingLabel: "{date}: {systolic}/{diastolic} mmHg",
    latest: "Latest",
    prescriptions: "Your prescriptions for this patient",
    noPrescriptions: "You haven't prescribed for this patient before.",
    tests: "Tests you ordered",
    noTests: "No tests ordered by you.",
    conditions: "Conditions",
    noConditions: "No conditions recorded.",
    conditionsNote: "Conditions are maintained by the patient in their app.",
    conditionSince: "Since {date}",
    conditionDateUnknown: "Date not recorded",
    details: "Patient details",
    bloodGroup: "Blood group",
    dateOfBirth: "Date of birth",
    emergencyContact: "Emergency contact",
    notRecorded: "—",
  },
  allergyForm: {
    title: "Record an allergy",
    note: "Saved under your name on the patient's record. Only the patient can remove it.",
    name: "Allergen",
    namePlaceholder: "e.g. Penicillin",
    type: "Type",
    severity: "Severity",
    severityUnset: "Choose severity",
    reaction: "Reaction",
    reactionPlaceholder: "e.g. Rash, angioedema",
    save: "Save allergy",
    saving: "Saving…",
    nameMax: 150,
    reactionMax: 255,
  },
  vitalsForm: {
    title: "Record vitals",
    note: "Fields come from your vitals template (My profile).",
    visitNote: "Saving refreshes the Mitra summary for this visit.",
    bpPlaceholder: "120/80",
    save: "Save vitals",
    saving: "Saving…",
  },
  reportForm: {
    title: "Upload report · {name}",
    note: "Attach the report pages. They are added to any reports already uploaded for this test.",
    upload: "Upload {count} file(s)",
    uploading: "Uploading…",
  },
  allergenTypes: { DRUG: "Drug", FOOD: "Food", ENVIRONMENTAL: "Environmental" },
  severities: { MILD: "Mild", MODERATE: "Moderate", SEVERE: "Severe" },
  conditionStatuses: {
    ACTIVE: { label: "Active", tone: "warn" },
    MANAGED: { label: "Managed", tone: "teal" },
    RESOLVED: { label: "Resolved", tone: "muted" },
  },
  prescriptionSources: {
    DOCTOR_WRITTEN: "e-Prescription",
    DOCTOR_UPLOADED: "Handwritten scan",
    DESK_PAPER: "Paper prescription · front desk",
    DESK_PAST: "Earlier papers · front desk",
    PATIENT: "Uploaded by patient",
  },
  prescriptionStatuses: {
    PENDING_CONFIRMATION: { label: "Awaiting patient confirmation", tone: "warn" },
    PROCESSING: { label: "Processing", tone: "warn" },
    ACTIVE: { label: "Active", tone: "good" },
    COMPLETED: { label: "Completed", tone: "muted" },
    ARCHIVED: { label: "Archived", tone: "muted" },
    DELETED: { label: "Deleted", tone: "danger" },
    FAILED: { label: "Upload failed", tone: "danger" },
  },
  prescription: {
    unknownPrescriber: "Prescriber not extracted yet",
    medicineLine: "{name} {dosage}",
    frequency: "{count}× {cadence}",
    duration: "{days} days",
    scanPages: "{count} scanned page(s). Medicines appear once the patient confirms the OCR.",
    noMedicines: "No medicines.",
    viewPages: "View {count} page(s)",
  },
  mealTimings: { PRE_MEAL: "before food", POST_MEAL: "after food", ANYTIME: "any time" },
  investigation: {
    ordered: "Ordered {date}",
    uploadReport: "Upload report",
    reportTitle: "Uploaded by {role} on {date}",
  },
  investigationStatuses: {
    ORDERED: { label: "Pending", tone: "muted" },
    RESULT_UPLOADED: { label: "Report in", tone: "good" },
  },
  errors: {
    default: "Couldn't load this patient's record. Please try again.",
    ACCESS_DENIED: "This record isn't open to you. It opens once the patient has checked in with you.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
  saveErrors: {
    default: "Couldn't save. Please try again.",
    ACCESS_DENIED: "You can't change this patient's record.",
    INVALID_READINGS: "Check the readings and try again.",
    INVALID_FILES: "Attach between 1 and 5 files.",
    INVALID_FILE_TYPE: "Only PDF, JPG or PNG files are accepted.",
    UPLOAD_FAILED: "The file store is unavailable. Try again shortly.",
    CONSULTATION_CANCELLED: "That consultation was cancelled, so reports can't be added.",
  },
} as const satisfies {
  chartDateFormat: Intl.DateTimeFormatOptions;
  allergenTypes: Record<(typeof ALLERGEN_TYPES)[number], string>;
  severities: Record<(typeof ALLERGY_SEVERITIES)[number], string>;
  conditionStatuses: Record<(typeof CONDITION_STATUSES)[number], { label: string; tone: PillTone }>;
  prescriptionSources: Record<(typeof PRESCRIPTION_SOURCES)[number], string>;
  prescriptionStatuses: Record<(typeof PRESCRIPTION_STATUSES)[number], { label: string; tone: PillTone }>;
  mealTimings: Record<(typeof MEAL_TIMINGS)[number], string>;
  investigationStatuses: Record<(typeof INVESTIGATION_STATUSES)[number], { label: string; tone: PillTone }>;
  [key: string]: unknown;
};
