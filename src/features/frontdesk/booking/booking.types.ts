import type { AGE_INPUTS, BLOOD_GROUPS, BOOKING_STEPS, RELATIONSHIPS } from "@/config/frontdesk/booking.config";
import type { CONSENT_METHODS, CONSENT_TYPES } from "@/config/frontdesk/common.config";
import type { GENDERS } from "@/constants/enums";
import type { Visit } from "@/features/frontdesk/appointments/appointments.types";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type Gender = (typeof GENDERS)[number];
export type Relationship = (typeof RELATIONSHIPS)[number];
export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export type BookingStep = (typeof BOOKING_STEPS)[number];
export type AgeInput = (typeof AGE_INPUTS)[number];
export type ConsentMethod = (typeof CONSENT_METHODS)[number];
export type ConsentType = (typeof CONSENT_TYPES)[number];
export type ConsentAction = "GRANTED" | "REVOKED";

/* ---- API (front-desk-api-contract.md) ---- */

/** One record on a phone (§6.1); also the answer to registering (§6.2). */
export type PhoneRecord = {
  patientId: string;
  fullName: string;
  age: number | null;
  dobEstimated: boolean;
  gender: Gender;
  relationship: Relationship;
  owner: boolean;
};

/** GET …/desk/patients?phone= (§6.1). `phone` is E.164. */
export type PhoneLookup = { phone: string; accountExists: boolean; records: PhoneRecord[] };

/** POST …/desk/patients (§6.2): exactly one of dateOfBirth and ageYears. */
export type RegisterPatientRequest = {
  phone: string;
  fullName: string;
  gender: Gender;
  relationship: Relationship;
  dateOfBirth?: string;
  ageYears?: number;
  bloodGroup?: BloodGroup;
  emergencyContactName?: string;
  /** Read like `phone`. */
  emergencyContactPhone?: string;
};

/** POST …/desk/patients/{patientId}/consents body (§7.1). */
export type ConsentBody = {
  type: ConsentType;
  action: ConsentAction;
  method: ConsentMethod;
  firebaseToken?: string;
  reason?: string;
};

/** Its 201 response. */
export type ConsentRecord = {
  consentId: string;
  patientId: string;
  type: ConsentType;
  action: ConsentAction;
  method: ConsentMethod;
  version: string;
  recordedAt: string;
};

/** POST …/desk/visits (§8.1). */
export type IssueTokenRequest = {
  patientId: string;
  doctorId: string;
  date: string;
  sittingStart: string;
  walkIn: boolean;
  chiefComplaint?: string;
};

/* ---- Action payloads ---- */

/** `at` (when it was asked, ms) lets a repeat search within BOOKING_CONFIG.lookupCacheMs skip the call. */
export type LookupRequest = { phone: string; key: string; at: number };

/** A token, the names its slip shows, and the visit it replaces when moving a patient. */
export type IssueRequest = IssueTokenRequest & { patientName: string; replacesVisitId: string | null };

export type IssueResult = { visit: Visit; replacedVisitId: string | null; moveFailed: boolean };

/** The health data consent a token needs: by the patient's OTP, or ticked with a reason. */
export type ConsentRequest = { patientId: string; phone: string; name: string } & (
  | { method: "DESK_OTP"; code: string }
  | { method: "DESK_ATTESTED"; reason: string }
);

export type OtpRequest = { phone: string; recaptchaContainerId: string };

export type BookingMutation = "register" | "otp" | "consent" | "issue";

export type BookingState = {
  lookup: AsyncState<PhoneLookup | null>;
  /** Answers by the number as typed (normalised), with when they were asked for. */
  cache: Record<string, { at: number; data: PhoneLookup }>;
  /** The record registered last, so the dialog can pick it. */
  registered: PhoneRecord | null;
  mutations: Record<BookingMutation, { status: AsyncStatus; error: string | null }>;
  /** The token issued last, for its slip. */
  issued: IssueResult | null;
  /** Bumped on every token, so pages showing the queue know to reload. */
  issuedCount: number;
};

/* ---- View types ---- */

export type PatientOption = {
  patientId: string;
  name: string;
  /** "40y · Female · Phone owner" */
  meta: string;
  isOwner: boolean;
  /** E.164: where an OTP goes. */
  phone: string;
};

export type PhoneLookupView = {
  isLoading: boolean;
  error: string | null;
  /** E.164 of the number searched, once it answered. */
  phone: string | null;
  /** Shown when the number has no records. */
  emptyNote: string | null;
  records: PatientOption[];
  hasOwner: boolean;
};

/** The new-record form, as typed. */
export type NewPatientDraft = {
  fullName: string;
  gender: string;
  relationship: string;
  ageInput: AgeInput;
  ageYears: string;
  dateOfBirth: string;
  bloodGroup: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
};

export type FormState = { isSaving: boolean; error: string | null };

export type CalendarCell = {
  date: string | null;
  label: string;
  ariaLabel: string;
  isToday: boolean;
  isSelected: boolean;
  isPast: boolean;
};

export type MonthView = { year: number; month: number };

/**
 * Where the dialog starts: a doctor's walk-in button presets the doctor; "Move to another
 * sitting" presets the patient and the visit to cancel once the new token exists.
 */
export type BookingPreset = {
  doctorId: string | null;
  move: { visitId: string; patient: PatientOption } | null;
};

/** The visit a VISIT_EXISTS answer is about, for "Open their visit". */
export type ExistingVisit = { patientId: string; doctorId: string; date: string; sittingStart: string };

/** The token slip shown (and printed) once a token is issued. */
export type SlipView = {
  token: string;
  rows: { key: string; label: string; value: string }[];
  note: string | null;
  isWarning: boolean;
};
