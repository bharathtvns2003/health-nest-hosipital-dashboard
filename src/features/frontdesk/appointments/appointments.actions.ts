import { createAction, createAsyncActions } from "@/utils/store.utils";
import type {
  DeskSummary,
  DeskVital,
  HistoryOtpRequest,
  HistoryRequest,
  MutationKind,
  OrderedTest,
  PaymentRequest,
  SummaryQuery,
  UploadRequest,
  Visit,
  VisitActionRequest,
  VisitRange,
  VitalsSave,
} from "./appointments.types";

export const fetchVisits = createAsyncActions<VisitRange, Visit[]>("frontdesk/appointments/fetchVisits");

/** The day's counts, for one doctor when the doctor filter is set. */
export const fetchSummary = createAsyncActions<SummaryQuery, DeskSummary>("frontdesk/appointments/fetchSummary");

/** Check-in, no-show, cancel or complete. */
export const actOnVisit = createAsyncActions<VisitActionRequest, { action: VisitActionRequest["action"]; visit: Visit }>(
  "frontdesk/appointments/actOnVisit",
);

export const recordPayment = createAsyncActions<PaymentRequest, Visit>("frontdesk/appointments/recordPayment");

/** Succeeds with its own request, so the toast can name the patient. */
export const saveVitals = createAsyncActions<VitalsSave, VitalsSave>("frontdesk/appointments/saveVitals");

/** Payload: the visit id. */
export const fetchOrderedTests = createAsyncActions<string, OrderedTest[]>("frontdesk/appointments/fetchOrderedTests");

export const uploadPapers = createAsyncActions<UploadRequest, UploadRequest>("frontdesk/appointments/uploadPapers");

/** Payload: the doctor's staff id. */
export const fetchVitalsTemplate = createAsyncActions<string, { staffId: string; vitalsTemplate: string | null }>(
  "frontdesk/appointments/fetchVitalsTemplate",
);

/** Payload: the visit id. */
export const fetchVisitVitals = createAsyncActions<string, DeskVital[]>("frontdesk/appointments/fetchVisitVitals");

/** Sends the OTP that turns history sharing on (the visit panel's own, apart from the token dialog's). */
export const sendHistoryOtp = createAsyncActions<HistoryOtpRequest, HistoryOtpRequest>("frontdesk/appointments/sendHistoryOtp");

/** History sharing on (patient's OTP) or off (ticked, with a reason). */
export const changeHistorySharing = createAsyncActions<HistoryRequest, HistoryRequest>("frontdesk/appointments/changeHistory");

/** Forgets the last change once its toast has closed. */
export const clearNotice = createAction<void>("frontdesk/appointments/clearNotice");

/** Forgets one kind of change's result. */
export const clearMutation = createAction<MutationKind>("frontdesk/appointments/clearMutation");
