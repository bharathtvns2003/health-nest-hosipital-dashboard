import type { GENDERS } from "@/constants/enums";
import type { PILL_TONES } from "@/config/ui.config";
import type {
  ALLERGEN_TYPES,
  ALLERGY_SEVERITIES,
  CONDITION_STATUSES,
  INVESTIGATION_STATUSES,
  MEAL_TIMINGS,
  PRESCRIPTION_SOURCES,
  PRESCRIPTION_STATUSES,
} from "@/config/doctor/patient-record.config";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";
import type { usePatientRecord } from "./patient-record.hooks";

export type Gender = (typeof GENDERS)[number];

export type AllergenType = (typeof ALLERGEN_TYPES)[number];

export type AllergySeverity = (typeof ALLERGY_SEVERITIES)[number];

export type ConditionStatus = (typeof CONDITION_STATUSES)[number];

export type PrescriptionStatus = (typeof PRESCRIPTION_STATUSES)[number];

export type InvestigationStatus = (typeof INVESTIGATION_STATUSES)[number];

export type MealTiming = (typeof MEAL_TIMINGS)[number];

export type PatientProfile = {
  patientId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  gender: Gender | null;
  bloodGroup: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
};

export type Allergy = {
  allergyId: string;
  allergenName: string;
  allergenType: AllergenType;
  severity: AllergySeverity | null;
  reaction: string | null;
  reportedDate: string | null;
  isActive: boolean;
  recordedByStaffId: string | null;
  recordedByName: string | null;
};

export type Condition = {
  conditionId: string;
  conditionName: string;
  diagnosedDate: string | null;
  status: ConditionStatus;
  notes: string | null;
};

export type Vital = {
  vitalId: string;
  patientId: string;
  appointmentId: string | null;
  /** A JSON object serialised as a string; parse it a second time. */
  readings: string;
  recordedAt: string;
};

/** GET /api/doctor/patients/{patientId}/summary */
export type PatientSummary = {
  profile: PatientProfile;
  allergies: Allergy[];
  conditions: Condition[];
  recentVitals: Vital[];
};

export type PrescriptionMedicine = {
  medicineName: string;
  dosage: string | null;
  frequencyType: string | null;
  frequency: number | null;
  mealTiming: MealTiming | null;
  durationDays: number | null;
  instructions: string | null;
};

/** One prescription (§7 own list, §8 full history). `source` null is a patient upload; DESK_* came from the front desk. */
export type Prescription = {
  prescriptionId: string;
  consultationId: string | null;
  issuedDate: string;
  source: Exclude<(typeof PRESCRIPTION_SOURCES)[number], "PATIENT"> | null;
  status: PrescriptionStatus;
  doctorName: string | null;
  clinicName: string | null;
  pageCount: number;
  createdAt: string;
  medicines: PrescriptionMedicine[];
};

export type LabReport = {
  reportId: string;
  fileName: string;
  contentType: string;
  uploaderRole: "PATIENT" | "DOCTOR";
  uploadedAt: string;
};

export type Investigation = {
  investigationId: string;
  consultationId: string;
  investigationName: string;
  status: InvestigationStatus;
  orderedAt: string;
  completedAt: string | null;
  reports: LabReport[];
};

/** POST /api/health-profiles/{patientId}/allergies */
export type AllergyRequest = {
  allergenName: string;
  allergenType: AllergenType;
  severity?: AllergySeverity;
  reaction?: string;
};

/** POST /api/vitals */
export type VitalsRequest = { patientId: string; appointmentId?: string; readings: string };

/** One entry of the doctor's vitalsTemplate. The server only checks it is a JSON array. */
export type VitalField = { key: string; label: string; unit?: string };

/** A response tagged with the patient it belongs to, so a stale answer can be ignored. */
export type ForPatient<T> = { patientId: string; data: T };

export type AllergyView = { key: string; text: string; severity: string | null; addedBy: string | null };

export type VitalTile = { key: string; label: string; value: string; unit: string | null; flagged: boolean };

export type BpReading = { date: string; systolic: number; diastolic: number };

export type BpBar = {
  date: string;
  label: string;
  ariaLabel: string;
  systolic: number;
  diastolic: number;
  lowPercent: number;
  highPercent: number;
  elevated: boolean;
};

export type BpLine = { value: number; percent: number };

export type BpTick = BpLine & { threshold: boolean };

export type BpChartView = {
  bars: BpBar[];
  gridlines: BpLine[];
  thresholds: BpLine[];
  ticks: BpTick[];
  title: string;
  legendElevated: string;
};

type PillTone = (typeof PILL_TONES)[number];

export type Tag = { label: string; tone: PillTone };

export type PrescriptionEntry = {
  key: string;
  prescriptionId: string;
  date: string;
  prescriber: string;
  tags: Tag[];
  lines: string[];
  note: string | null;
  pageCount: number;
  pagesLabel: string | null;
};

export type ReportLink = { reportId: string; fileName: string; title: string };

export type InvestigationRow = {
  key: string;
  investigationId: string;
  name: string;
  detail: string;
  tag: Tag;
  reports: ReportLink[];
};

export type ConditionRow = { key: string; name: string; detail: string; tag: Tag };

export type PatientFact = { key: string; label: string; value: string };

export type SaveState = { status: AsyncStatus; error: string | null };

export type PatientRecordState = {
  patientId: string | null;
  summary: AsyncState<PatientSummary | null>;
  prescriptions: AsyncState<Prescription[]>;
  investigations: AsyncState<Investigation[]>;
  vitals: AsyncState<Vital[]>;
  allergySave: SaveState;
  vitalsSave: SaveState;
  reportUpload: SaveState & { investigationId: string | null };
  reportFile: { reportId: string | null; status: AsyncStatus; url: string | null };
};

export type RecordOptions = { vitalsLimit: number; appointmentId?: string };

export type PatientRecordView = ReturnType<typeof usePatientRecord>;
