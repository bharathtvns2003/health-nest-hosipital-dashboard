// Everything the Consultation page (prescription pad, history, completion) displays or tunes.

/** Frequency codes the backend accepts, case included (contract §9). */
export const FREQUENCY_CODES = [
  "1-0-0",
  "0-1-0",
  "0-0-1",
  "1-1-0",
  "1-0-1",
  "0-1-1",
  "1-1-1",
  "OD",
  "BD",
  "TDS",
  "QDS",
  "HS",
  "SOS",
  "STAT",
  "Weekly",
] as const;

/** Units the backend accepts for durationValue (any case, singular or plural). */
export const DURATION_UNITS = ["days", "weeks", "months"] as const;

/** Short names for the units in the narrow duration column; the value sent stays the full word. */
export const DURATION_UNIT_LABELS = { days: "days", weeks: "wks", months: "mos" } as const;

/** Codes that carry no reminders and so need no duration. */
export const NO_DURATION_CODES = ["SOS", "STAT"] as const;

export const HISTORY_TABS = ["prescriptions", "tests"] as const;

export const CONSULTATION_CONFIG = {
  locale: "en-IN",
  timerIntervalMs: 1000,
  /** Medicine catalogue search: shortest query and how many results (contract §14). */
  medicineSearch: { minLength: 2, limit: 10, debounceMs: 200 },
  labels: {
    loading: "Opening consultation…",
    title: "Consultation · {name}",
    inProgress: "In consultation",
    completed: "Completed",
    saving: "Saving…",
    savedAt: "Saved · {time}",
    notSaved: "Not saved",
    sinceSuggestion: "Use “{value}” from the complaint",
    durationValue: "{value} {unit}",
    diagnosisLine: "{name} ({icd})",
    shortcuts: "Shortcuts: Alt+N starts a medicine · Ctrl+Enter (⌘+Enter) adds it",
    repeatLast: "Repeat your last prescription ({date})",
    repeatSkipped: "Couldn't copy the schedule for {names}; add them yourself.",
    autosave: "Changes save automatically",
    registration: "Reg. No. {number}",
    padFooter: "{facility} · CareContext e-Prescription",
    room: "Room {room}",
    rx: "℞",
    patient: "Patient:",
    ageSex: "Age/Sex:",
    ageSexValue: "{age} / {sex}",
    blood: "Blood:",
    vitals: "Vitals:",
    vitalsItem: "{label} {value}",
    allergicTo: "Allergic to:",
    complaint: "Chief complaint",
    complaintSince: "Since",
    complaintSincePlaceholder: "e.g. 3 days",
    diagnosis: "Diagnosis",
    addDiagnosis: "+ Add diagnosis",
    medications: "Medications",
    addMedicine: "Add medicine",
    addToPrescription: "Add to prescription",
    removeMedicine: "Remove medicine",
    noMedicines: "No medicines yet. A visit can also end with tests or advice only.",
    handwrittenBlocks:
      "A handwritten prescription was uploaded for this visit, so medicines can't be added here. The patient confirms the scanned medicines in their app before reminders start.",
    instructions: "Instructions (optional)",
    duration: "Duration",
    durationUnit: "Duration unit",
    sos: "Only when needed (SOS)",
    investigations: "Investigations advised",
    addInvestigation: "+ Add investigation",
    removeItem: "Remove {item}",
    removeGlyph: "×",
    dismiss: "Dismiss",
    advice: "Advice",
    followUp: "Follow-up",
    timer: "Consultation time",
    live: "Live · {name}",
    historyTitle: "Full history",
    historyHelp: "Prescriptions and reports from every doctor, if the patient has agreed to share them. Open only during this visit.",
    openHistory: "Open full history",
    offlineTitle: "Handwritten prescription",
    optional: "Optional",
    offlineHelp:
      "Prefer writing by hand? Upload photos or a scan (1–5 pages) instead of filling the medicines. It can't be replaced once uploaded.",
    offlineBlocked: "You have started an e-prescription. Remove its medicines to upload a handwritten one instead.",
    offlineUploaded: "Uploaded. It is already in the patient's app, waiting for them to confirm the medicines.",
    uploadPages: "Upload {count} page(s)",
    uploading: "Uploading…",
    prescribedBy: "Prescribed by",
    complete: "Complete consultation",
    finishDraftFirst: "Add or discard the medicine you are editing first.",
    backToDashboard: "Back to dashboard",
  },
  medicineColumns: {
    name: "Medicine",
    strength: "Strength",
    frequency: "Frequency",
    duration: "Duration",
    timing: "Timing",
  },
  medicinePlaceholders: {
    name: "Search drug…",
    strength: "Strength",
    frequency: "Frequency",
    duration: "Qty",
    timing: "Timing",
  },
  frequencyLabels: {
    "1-0-0": "1-0-0 (Morning)",
    "0-1-0": "0-1-0 (Afternoon)",
    "0-0-1": "0-0-1 (Night)",
    "1-1-0": "1-1-0 (Morning + afternoon)",
    "1-0-1": "1-0-1 (Morning + night)",
    "0-1-1": "0-1-1 (Afternoon + night)",
    "1-1-1": "1-1-1 (Three times)",
    OD: "OD (Once daily)",
    BD: "BD (Twice daily)",
    TDS: "TDS (Three times daily)",
    QDS: "QDS (Four times daily)",
    HS: "HS (At bedtime)",
    SOS: "SOS (As needed)",
    STAT: "STAT (Immediately, once)",
    Weekly: "Weekly",
  },
  /** Free text on the server; before/after/with food and empty stomach set the reminder meal timing. */
  timings: ["After food", "Before food", "With food", "Empty stomach", "At bedtime", "Sublingual"],
  /** Strength options when the drug isn't in the catalogue. */
  commonStrengths: ["5 mg", "10 mg", "20 mg", "25 mg", "40 mg", "50 mg", "100 mg", "250 mg", "500 mg"],
  /** Offered while the medicine catalogue is empty (nothing in the backend loads it yet). */
  fallbackDrugs: [
    "Telmisartan", "Atorvastatin", "Rosuvastatin", "Amlodipine", "Metoprolol", "Ramipril", "Losartan", "Aspirin",
    "Clopidogrel", "Nitroglycerin", "Metformin", "Pantoprazole", "Paracetamol", "Amoxicillin", "Azithromycin",
    "Cetirizine", "Levothyroxine",
  ],
  medicineOption: "{brand} · {generic}",
  medicineOptionMeta: "{form} · {strengths}",
  useTyped: "Use “{name}”",
  /** Pad codes for a past prescription's cadence (contract §7 frequencyType + frequency per day). */
  repeatFrequency: { DAILY: { 1: "OD", 2: "BD", 3: "TDS", 4: "QDS" }, WEEKLY: { 1: "Weekly" } },
  repeatTiming: { PRE_MEAL: "Before food", POST_MEAL: "After food" },
  /**
   * A basic allergy check: the allergen's own name, plus common drugs of its class.
   * It is a name match only, not a clinical interaction database.
   */
  allergy: {
    related: {
      penicillin: ["amoxicillin", "ampicillin", "augmentin", "cloxacillin", "flucloxacillin", "piperacillin", "mox"],
      sulfonamide: ["sulfamethoxazole", "cotrimoxazole", "co-trimoxazole", "septran", "bactrim", "sulfasalazine", "sulfadiazine"],
      sulfa: ["sulfamethoxazole", "cotrimoxazole", "co-trimoxazole", "septran", "bactrim", "sulfasalazine", "sulfadiazine"],
      nsaid: ["ibuprofen", "diclofenac", "naproxen", "aspirin", "ketorolac", "aceclofenac", "mefenamic", "brufen", "combiflam"],
      ibuprofen: ["brufen", "combiflam", "ibugesic"],
      aspirin: ["ecosprin", "disprin", "acetylsalicylic"],
      cephalosporin: ["cefixime", "ceftriaxone", "cefuroxime", "cephalexin", "cefpodoxime", "cefadroxil"],
    },
    warning: "Allergy alert: the patient is allergic to {allergens}. Check before prescribing.",
    addAnyway: "Add despite allergy",
  },
  medicineSearchNotes: {
    searching: "Searching the medicine catalogue…",
    noMatches: "Not in the catalogue. Pick a common name or use what you typed.",
    failed: "Couldn't search the catalogue. You can still use what you typed.",
  },
  diagnoses: [
    { name: "Essential hypertension", icd: "I10" },
    { name: "Stable angina", icd: "I20.9" },
    { name: "Coronary artery disease", icd: "I25.10" },
    { name: "Sinus tachycardia", icd: "R00.0" },
    { name: "Type 2 diabetes mellitus", icd: "E11.9" },
    { name: "Dyslipidemia", icd: "E78.5" },
    { name: "Acute pharyngitis", icd: "J02.9" },
    { name: "Gastroesophageal reflux disease", icd: "K21.9" },
    { name: "Migraine", icd: "G43.909" },
    { name: "Hypothyroidism", icd: "E03.9" },
    { name: "Anemia", icd: "D64.9" },
    { name: "Bronchial asthma", icd: "J45.909" },
    { name: "Anxiety disorder", icd: "F41.9" },
  ],
  investigations: [
    "ECG (resting)", "2D Echocardiogram", "TMT (stress test)", "Holter monitoring (24h)", "Lipid profile",
    "Complete blood count (CBC)", "Fasting blood sugar", "HbA1c", "Troponin I", "Chest X-ray",
    "Thyroid profile (TSH)", "Liver function test (LFT)", "Kidney function test (KFT)", "Serum electrolytes",
    "Urine routine", "Vitamin D", "Vitamin B12",
  ],
  /** Field limits the backend enforces (contract §9). */
  limits: { complaint: 2000, complaintDuration: 50, advice: 4000, medicineName: 150, instructions: 2000 },
  select: { search: "Search…", add: "Add", noMatches: "No matches" },
  history: {
    tabs: { prescriptions: "Prescriptions", tests: "Tests & reports" },
    audit: "Every view is recorded in the audit log · closes when you complete the visit",
    consentRequired:
      "The patient hasn't shared their full history. You can see your own prescriptions and tests on the summary. Records from other doctors open here once the patient turns on “Share history with doctors” in their app.",
    notActive: "History is only available while the consultation is in progress.",
    statusNote:
      "Includes patient uploads and scans that may have failed or been deleted by the patient. Check the status on each entry.",
    loading: "Loading history…",
    emptyPrescriptions: "No prescriptions on record.",
    emptyTests: "No tests on record.",
    backToList: "Back to list",
    pageOf: "Prescription · page {page} of {count}",
    previousPage: "Previous page",
    nextPage: "Next page",
    imageAlt: "Watermarked document",
    watermarkNote: "Watermarked with your name and the time. Downloading and printing are disabled.",
    notPreviewable: "This file can't be previewed here.",
    pdfNotPreviewable: "PDF pages can't be previewed here yet.",
  },
  complete: {
    title: "Check and issue the prescription",
    sections: { diagnoses: "Diagnosis", medicines: "Medicines", tests: "Tests advised", advice: "Advice" },
    sectionNone: "None",
    handwritten: "The handwritten prescription will be linked to this visit.",
    none: "No prescription will be issued.",
    followUp: "Follow-up on {date}.",
    noFollowUp: "No follow-up date set.",
    warning: "After completing, the visit can't be edited and your access to the full history closes.",
    confirm: "Complete and issue",
    progressTitle: "Completing consultation…",
    progressBody: "Issuing the prescription and scheduling the patient's reminders. This can take up to 20 seconds.",
    doneTitle: "Consultation completed",
    cancelledTitle: "Consultation cancelled",
    duration: "Duration {time}",
    issued: "The prescription is in the patient's app.",
    reminders: {
      one: "1 medicine reminder scheduled for the patient.",
      other: "{count} medicine reminders scheduled for the patient.",
    },
    nextPatient: "Next patient: {name}",
    accessClosed: "Access to the patient's full history has closed with this visit.",
  },
  errors: {
    default: "Couldn't open this consultation. Check the link or try again.",
    CONSULTATION_NOT_FOUND: "This consultation doesn't exist.",
    ACCESS_DENIED: "This consultation isn't yours.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
  saveErrors: {
    default: "That change didn't save. Please try again.",
    CONSULTATION_NOT_IN_PROGRESS: "This consultation is no longer in progress.",
    INVALID_FREQUENCY_CODE: "Pick a frequency from the list.",
    INVALID_DURATION: "Add a duration (a number of days, weeks or months).",
    INVALID_FOLLOW_UP_DATE: "The follow-up date can't be in the past.",
    HANDWRITTEN_RX_EXISTS: "A handwritten prescription was already uploaded for this visit.",
    ERX_ALREADY_STARTED: "Remove the e-prescription medicines before uploading a handwritten one.",
    INVESTIGATION_HAS_REPORTS: "That test already has a report, so it can't be removed.",
    INVALID_FILES: "Attach between 1 and 5 files.",
    INVALID_FILE_TYPE: "Only PDF, JPG or PNG files are accepted.",
    // The front desk uploaded this visit's paper prescription (front-desk contract §16): one prescription per visit.
    PAPER_RX_UPLOADED: "The front desk already uploaded this visit's paper prescription, so no other prescription can be added. Complete the consultation.",
    RX_CONFLICT: "The front desk uploaded this visit's paper prescription. Remove the typed medicines, then complete the consultation.",
    TIMEOUT: "Completing is taking longer than usual. Check the dashboard before trying again.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
  historyErrors: {
    default: "Couldn't load the history. Please try again.",
    PDF_PREVIEW_UNAVAILABLE: "PDF pages can't be previewed here yet.",
    UNREADABLE_IMAGE: "This file can't be previewed here.",
    IMAGE_TOO_LARGE: "This file is too large to preview here.",
  },
} as const satisfies {
  frequencyLabels: Record<(typeof FREQUENCY_CODES)[number], string>;
  history: { tabs: Record<(typeof HISTORY_TABS)[number], string>; [key: string]: unknown };
  [key: string]: unknown;
};
