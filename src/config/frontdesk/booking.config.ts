// The token dialog: find the patient by phone, pick a sitting, record consent if needed, issue
// the token and hand over the slip (contract §6–8).
import { FRONTDESK_COMMON } from "./common.config";

/** Who a record is to the phone's owner (contract §6.2). */
export const RELATIONSHIPS = ["SELF", "SPOUSE", "CHILD", "PARENT", "OTHER"] as const;

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

/** Token wizard steps, in order. */
export const BOOKING_STEPS = ["patient", "doctor", "details"] as const;

/** A new record is registered with an age or a date of birth, never both. */
export const AGE_INPUTS = ["age", "dateOfBirth"] as const;

export const BOOKING_CONFIG = {
  /** A phone search needs the whole number (contract §6.1). */
  minPhoneDigits: 10,
  /**
   * A number searched this recently is answered from memory: the desk may search 60 numbers an
   * hour (contract §6.1), and going back and forth in the dialog shouldn't spend them.
   */
  lookupCacheMs: 5 * 60_000,
  complaintMax: 1000,
  relationships: { SELF: "Phone owner", SPOUSE: "Spouse", CHILD: "Child", PARENT: "Parent", OTHER: "Other" },
  calendarPicker: {
    previous: "Previous month",
    next: "Next month",
    monthFormat: { month: "long", year: "numeric" },
    dayFormat: { weekday: "long", day: "numeric", month: "long" },
    /** Sunday first, like the Admin_Web picker. */
    weekdays: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  },
  booking: {
    title: "Issue a token",
    moveTitle: "Move {name} to another sitting",
    subtitle: "Find the patient by phone, pick a doctor's sitting, then issue their token",
    moveSubtitle: "Pick the new sitting. The new token is issued first, then the old visit is cancelled.",
    steps: { patient: "Patient", doctor: "Doctor & sitting", details: "Confirm" },
    phone: "Patient's phone number",
    phonePlaceholder: "10-digit mobile number",
    find: "Find",
    finding: "Searching…",
    phoneHint: "Enter the full number: 10 digits, or + and the country code.",
    noRecords: "Nobody is registered on this number yet. Register them below.",
    accountNoRecords: "This number has an account but no records yet. Register them below.",
    records: "Records on this number",
    owner: "Owner",
    addPerson: "Register someone new on this number",
    cancelAdd: "Back to the records",
    newPatient: {
      title: "New record on {phone}",
      fullName: { label: "Full name", placeholder: "As on their ID" },
      gender: { label: "Gender", placeholder: "Select" },
      relationship: { label: "Relationship to the phone's owner", placeholder: "Select" },
      ageInput: { age: "Age", dateOfBirth: "Date of birth" },
      ageYears: { label: "Age in years", placeholder: "e.g. 40" },
      dateOfBirth: { label: "Date of birth" },
      bloodGroup: { label: "Blood group", placeholder: "Optional" },
      emergencyContactName: { label: "Emergency contact", placeholder: "Optional: name" },
      emergencyContactPhone: { label: "Emergency contact phone", placeholder: "Optional: 10 digits" },
      register: "Register",
      registering: "Registering…",
      ownerTaken: "This number already has its owner's record.",
    },
    date: "Date",
    department: "Department",
    allDepartments: "All departments",
    doctor: "Doctor",
    noDoctors: "No doctors are seeing patients on this day.",
    noDoctorsInDepartment: "No doctors in this department on this day.",
    sitting: "Sitting",
    pickDoctor: "Choose a doctor to see their sittings.",
    summary: "Token summary",
    summaryRows: { patient: "Patient", doctor: "Doctor", sitting: "Sitting", nextToken: "Their token", kind: "Booked as" },
    nextToken: "#{token} (if nobody books first)",
    kind: "How did they book?",
    kinds: { walkIn: "Walked in now", phone: "Booked by phone" },
    walkInOnlyToday: "A walk-in token is only for today.",
    complaint: "Reason for the visit (goes to the doctor)",
    complaintPlaceholder: "e.g. Fever since two days",
    goToStep: "Back to {step}",
    back: "Back",
    continue: "Continue",
    confirm: "Issue token",
    confirmMove: "Issue new token and cancel the old one",
    confirming: "Issuing…",
    showVisit: "Open their visit",
  },
  consent: {
    title: "Consent needed first",
    body: "{name}'s phone owner hasn't agreed to store their health data. Record their consent, then the token is issued.",
    otp: "Send a code to {phone}",
    sendOtp: "Send code",
    sendingOtp: "Sending…",
    resendOtp: "Send a new code",
    code: "Code the patient reads out",
    codePlaceholder: "6-digit code",
    verify: "Verify and issue token",
    verifying: "Verifying…",
    attested: "No phone with them? Tick consent with a reason",
    reason: "Reason",
    reasonDefault: "Patient has no phone with them",
    agree: "The patient agreed, in person, to CareContext storing their health data.",
    record: "Record consent and issue token",
    recording: "Recording…",
  },
  slip: {
    title: "Token issued",
    token: "Token",
    rows: { patient: "Patient", doctor: "Doctor", room: "Room", when: "Sitting", kind: "Booked as" },
    moved: "The old visit is cancelled.",
    moveFailed: "The new token is issued, but the old visit couldn't be cancelled. Cancel it from its details.",
    print: "Print slip",
    done: "Done",
    footer: "Please wait to be called by your token number.",
  },
  lookupErrors: {
    default: "Couldn't search that number. Please try again.",
    INVALID_PHONE: "Enter the full phone number: 10 digits, or + and the country code.",
    OWN_PHONE: "That's your own number. Ask another staff member to help this patient.",
    SEARCH_LIMIT_REACHED: "Too many searches in the last hour. Try again later.",
  },
  /** Failed registrations, consents and tokens, by backend code (contract §17). */
  errors: {
    ...FRONTDESK_COMMON.consentErrors,
    default: "That didn't go through. Please try again.",
    INVALID_PHONE: "Enter the full phone number: 10 digits, or + and the country code.",
    DOB_OR_AGE_REQUIRED: "Give the age or the date of birth.",
    INVALID_DOB: "That date of birth isn't valid.",
    OWNER_ALREADY_REGISTERED: "This number already has its owner's record. Register this person as a relative.",
    CONSENT_REQUIRED: "Record the patient's consent before issuing a token.",
    INVALID_DATE: "A token can be for today or a later day.",
    WALK_IN_NOT_TODAY: "A walk-in token is for today. Choose a phone booking for a later day.",
    DOCTOR_NOT_ACTIVE: "This doctor isn't seeing patients here.",
    NOT_A_SITTING: "The doctor has no sitting at that time. Pick another one.",
    VISIT_EXISTS: "This patient already has a token in this sitting.",
  },
} as const satisfies {
  booking: { steps: Record<(typeof BOOKING_STEPS)[number], string> } & Record<string, unknown>;
  relationships: Record<(typeof RELATIONSHIPS)[number], string>;
  [key: string]: unknown;
};
