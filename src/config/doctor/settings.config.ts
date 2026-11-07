// The doctor's own profile page ("My profile").
export const SETTINGS_FIELDS = [
  "fullName",
  "specialty",
  "qualification",
  "registrationNo",
  "experienceYears",
  "consultationFee",
  "roomNumber",
  "slotDurationMinutes",
  "phone",
  "email",
  "languages",
] as const;

export const SETTINGS_CONFIG = {
  title: "My profile",
  toastDurationMs: 2800,
  labels: {
    loading: "Loading your profile…",
    details: "Professional details",
    detailsSubtitle: "Shown to patients when they book, and on your prescriptions.",
    managedByAdmin: "Your login phone and staff role are managed by your facility admin.",
    vitals: "Vitals to capture",
    vitalsSubtitle: "The fields the desk and you fill when recording vitals.",
    vitalLabel: "Label",
    vitalUnit: "Unit",
    removeVital: "Remove vital",
    addVital: "Add vital",
    signature: "Digital signature",
    signatureSubtitle: "Printed on e-prescriptions. It is stored but never shown back here.",
    uploadSignature: "Upload signature image",
    replaceSignature: "Replace image",
    signatureAlt: "New signature",
    save: "Save profile",
    saving: "Saving…",
    saved: "Profile saved",
  },
  /** Field rules the backend enforces (contract §4); `wide` spans both columns. */
  fields: {
    fullName: { label: "Full name", max: 100, required: true },
    specialty: { label: "Specialty", max: 100 },
    qualification: { label: "Qualification", max: 255, wide: true },
    registrationNo: { label: "Registration no.", max: 50 },
    experienceYears: { label: "Experience (years)", type: "number", min: 0, maxValue: 80, hint: "0 to 80" },
    consultationFee: { label: "Consultation fee (₹)", type: "number", min: 0, step: "0.01" },
    roomNumber: { label: "Room", max: 50 },
    slotDurationMinutes: {
      label: "Slot length (minutes)",
      type: "number",
      min: 1,
      maxValue: 240,
      hint: "1 to 240. Changes the booking grid.",
    },
    phone: { label: "Contact phone", max: 15 },
    email: { label: "Email", type: "email", max: 255 },
    languages: { label: "Languages", max: 500, wide: true, hint: "Comma-separated" },
  },
  signatureTypes: "image/png,image/jpeg",
  errors: {
    default: "Couldn't load your profile. Please try again.",
  },
  saveErrors: {
    default: "Couldn't save your profile. Please try again.",
    INVALID_VITALS_TEMPLATE: "The vitals list couldn't be saved. Check every vital has a label.",
    ACCESS_DENIED: "You can't change this profile.",
    HTTP_409: "Your profile was changed elsewhere at the same time. Reload and try again.",
  },
} as const satisfies {
  fields: Record<
    (typeof SETTINGS_FIELDS)[number],
    {
      label: string;
      max?: number;
      required?: boolean;
      wide?: boolean;
      type?: string;
      min?: number;
      maxValue?: number;
      step?: string;
      hint?: string;
    }
  >;
  [key: string]: unknown;
};
