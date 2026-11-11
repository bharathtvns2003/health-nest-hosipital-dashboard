import type {
  APPOINTMENTS_CONFIG,
  BOOKING_KINDS,
  FREE_REASONS,
  PAYMENT_MODES,
  PAYMENT_STATUSES,
  STAT_ICONS,
  STAT_IDS,
  TIME_RANGES,
  UPLOAD_KINDS,
  VIEW_MODES,
  VISIT_ACTIONS,
} from "@/config/frontdesk/appointments.config";
import type { APPOINTMENT_STATUSES, GENDERS } from "@/constants/enums";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type VisitStatus = (typeof APPOINTMENT_STATUSES)[number];
export type Gender = (typeof GENDERS)[number];
export type BookingKind = (typeof BOOKING_KINDS)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export type PaymentMode = (typeof PAYMENT_MODES)[number];
export type FreeReason = (typeof FREE_REASONS)[number];
export type VisitAction = (typeof VISIT_ACTIONS)[number];
export type UploadKind = (typeof UPLOAD_KINDS)[number];
export type TimeRange = (typeof TIME_RANGES)[number];
export type ViewMode = (typeof VIEW_MODES)[number];
export type StatId = (typeof STAT_IDS)[number];
export type StatIcon = (typeof STAT_ICONS)[number];
export type StatusFilter = "ALL" | VisitStatus;
export type StatusTone = (typeof APPOINTMENTS_CONFIG.statuses)[VisitStatus]["tone"];
export type PaymentTone = (typeof APPOINTMENTS_CONFIG.payments)[PaymentStatus]["tone"];

/* ---- API (front-desk-api-contract.md) ---- */

/** The fee box (§9). */
export type Payment = {
  status: PaymentStatus;
  mode: PaymentMode | null;
  feePaise: number | null;
  freeReason: FreeReason | null;
  paidAt: string | null;
};

/** Every visit route answers with this (§8). */
export type Visit = {
  visitId: string;
  date: string;
  time: string;
  token: number | null;
  bookingKind: BookingKind;
  status: VisitStatus;
  checkedInAt: string | null;
  patient: { patientId: string; fullName: string; age: number | null; gender: Gender | null; phone: string };
  doctor: { staffId: string; fullName: string; department: string | null };
  payment: Payment;
};

export type VisitRange = { from: string; to: string };

/** GET …/desk/summary query (§10.1): a day, for one doctor or the whole facility. */
export type SummaryQuery = { date: string; doctorId?: string };

/** GET …/desk/summary (§10.1). */
export type DeskSummary = {
  date: string;
  totalBookings: number;
  walkIns: number;
  phoneBookings: number;
  appBookings: number;
  waiting: number;
  inProgress: number;
  completed: number;
  noShow: number;
  cancelled: number;
};

/** PATCH …/visits/{visitId}/payment (§9.1). */
export type PaymentBody = {
  status: PaymentStatus;
  mode?: PaymentMode;
  feePaise?: number;
  freeReason?: FreeReason;
};

/** One entry of GET /api/vitals/appointment/{appointmentId}. `readings` is a JSON object as a string. */
export type DeskVital = { vitalId: string; patientId: string; appointmentId: string | null; readings: string; recordedAt: string };

/** One entry of the doctor's vitals template (GET …/vitals-template); the server only checks it is an array. */
export type TemplateField = { key: string; label?: string; unit?: string };

/** One entry of GET …/visits/{visitId}/ordered-tests (§12.1). */
export type OrderedTest = {
  investigationId: string;
  name: string;
  status: "ORDERED" | "RESULT_UPLOADED";
  orderedAt: string;
  reportsUploaded: number;
};

/** What every desk upload answers with (§11.1, §12.2–12.4); fields vary by route. */
export type UploadResult = {
  visitId: string;
  files: number;
  prescriptionId?: string;
  investigationId?: string;
  status: string;
  visitStatus?: VisitStatus;
};

/* ---- Action payloads ---- */

export type VisitActionRequest = { visitId: string; action: VisitAction };

export type PaymentRequest = { visitId: string; body: PaymentBody };

export type VitalsSave = { appointmentId: string; patientId: string; patientName: string; readings: string };

export type UploadRequest = {
  visitId: string;
  kind: UploadKind;
  files: File[];
  /** For a lab report. */
  investigationId?: string;
};

/** History sharing from the visit panel: turned on by the patient's OTP, or off with a reason. */
export type HistoryChange = { action: "GRANTED"; code: string } | { action: "REVOKED"; reason: string };

export type HistoryRequest = { visitId: string; patientId: string; phone: string; name: string; change: HistoryChange };

export type HistoryOtpRequest = { visitId: string; phone: string; recaptchaContainerId: string };

/** Kinds of change in the visit panel, each with its own progress, so one form never shows another's result. */
export type MutationKind = "visitAction" | "payment" | "vitals" | "upload" | "historyOtp" | "history";

export type MutationState = {
  /** The visit being changed. */
  visitId: string | null;
  status: AsyncStatus;
  error: string | null;
};

/** The last change that went through, for the toast. */
export type Notice =
  | { kind: "visitAction"; action: VisitAction; visit: Visit }
  | { kind: "payment" | "upload" | "vitals" | "history"; name: string; visitId: string };

/** Forms that clear themselves once their own save went through (and nothing else's). */
export type SavedForm = "payment" | "vitals" | "history" | "upload";

export type AppointmentsState = {
  visits: AsyncState<Visit[]>;
  summary: AsyncState<DeskSummary | null>;
  orderedTests: { visitId: string | null } & AsyncState<OrderedTest[]>;
  /** Each doctor's vitals template, by staff id (null: the doctor set none). */
  vitalsTemplates: Record<string, string | null>;
  /** The selected visit's recorded vitals. */
  visitVitals: { visitId: string | null } & AsyncState<DeskVital[]>;
  mutations: Record<MutationKind, MutationState>;
  /** How many times each form's save went through: keys the form (reset) and its reload. */
  saved: Record<SavedForm, number>;
  notice: Notice | null;
};

/* ---- View types ---- */

export type AppointmentFilters = { doctorId: string; status: StatusFilter; range: TimeRange; query: string };

/** The result count and reset under the toolbar. */
export type FilterSummary = { label: string; isFiltered: boolean; onClear: () => void };

export type PaymentView = {
  status: PaymentStatus;
  label: string;
  tone: PaymentTone;
  /** "₹600", or null when there is no fee. */
  amount: string | null;
  /** "Paid via UPI", "Free · Follow-up". */
  detail: string | null;
  feeRupees: string;
};

export type VisitRow = {
  visitId: string;
  date: string;
  /** "HH:mm:ss": the sitting's start (or the app booking's slot). */
  rawTime: string;
  patientId: string;
  patientName: string;
  phone: string;
  /** The phone as the backend stores it, for the OTP. */
  phoneE164: string;
  doctorId: string;
  doctorName: string;
  departmentName: string;
  status: VisitStatus;
  /** "#4", or "App" for an app booking. */
  tokenLabel: string;
  time: string;
  dayLabel: string;
  dateTimeLabel: string;
  /** "40y · +91 98765 43210" */
  meta: string;
  /** "40y · Female" */
  ageGender: string;
  bookingLabel: string;
  checkedInLabel: string | null;
  statusLabel: string;
  statusTone: StatusTone;
  payment: PaymentView;
  /** The desk moves this visit allows now. */
  actions: VisitAction[];
  canMove: boolean;
  canLogVitals: boolean;
  canUploadPast: boolean;
  canUploadPrescription: boolean;
  hasOrderedTests: boolean;
};

export type StatCardView = { id: StatId; label: string; value: string; note: string; icon: StatIcon; tone: "good" | "warn" | "danger" };

export type WeekDayView = { date: string; name: string; dayOfMonth: string; isToday: boolean };

export type WeekHourRow = { hour: number; label: string; isNow: boolean; cells: VisitRow[][] };

/** One input of the vitals form: the doctor's field, with the desk's checks when it knows the key. */
export type VitalFieldView = {
  key: string;
  label: string;
  unit: string;
  placeholder: string;
  isNumber: boolean;
  min: number | null;
  max: number | null;
};

/** "10:32 am · BP 128/82 mmHg · Pulse 72 bpm" */
export type RecordedVitalsView = { vitalId: string; time: string; text: string };

export type DoctorFilterOption = { id: string; name: string };

export type FormState = { isSaving: boolean; error: string | null };
