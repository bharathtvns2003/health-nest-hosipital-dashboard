// Visits and tokens, the fee box, the day's counts and the desk's uploads (contract §8–12),
// plus vitals (POST /api/vitals, a shared route).
import { DESK_PATHS, DESK_VISIT_PATHS } from "@/config/frontdesk/endpoints.config";
import { ENDPOINTS, VITALS_PATHS } from "@/constants/endpoints";
import type {
  DeskSummary,
  DeskVital,
  OrderedTest,
  PaymentBody,
  SummaryQuery,
  UploadResult,
  Visit,
  VisitAction,
  VisitRange,
  VitalsSave,
} from "@/features/frontdesk/appointments/appointments.types";
import type { IssueTokenRequest } from "@/features/frontdesk/booking/booking.types";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";
import { deskPath, withId } from "./desk.client";

const visitPath = (visitId: string, suffix: string) => withId(deskPath(DESK_PATHS.visits), visitId, suffix);

export const deskVisitsApi = {
  /** The queue over a range of days (both ends included, at most 31). */
  list: ({ from, to }: VisitRange) => apiClient.get<Visit[]>(deskPath(DESK_PATHS.visits), { from, to }),
  /** 201: a walk-in comes back CHECKED_IN, a phone booking SCHEDULED. */
  issue: (body: IssueTokenRequest) => apiClient.post<Visit>(deskPath(DESK_PATHS.visits), body),
  summary: ({ date, doctorId }: SummaryQuery) => apiClient.get<DeskSummary>(deskPath(DESK_PATHS.summary), { date, doctorId }),
  /** check-in, no-show, cancel or complete: a PATCH with no body. */
  act: (visitId: string, action: VisitAction) => apiClient.patch<Visit>(visitPath(visitId, DESK_VISIT_PATHS[action])),
  payment: (visitId: string, body: PaymentBody) => apiClient.patch<Visit>(visitPath(visitId, DESK_VISIT_PATHS.payment), body),
  orderedTests: (visitId: string) => apiClient.get<OrderedTest[]>(visitPath(visitId, DESK_VISIT_PATHS.orderedTests)),
  uploadPastPrescriptions: (visitId: string, files: File[]) =>
    apiClient.upload<UploadResult>(visitPath(visitId, DESK_VISIT_PATHS.pastPrescriptions), files),
  uploadLabReport: (visitId: string, investigationId: string, files: File[]) =>
    apiClient.upload<UploadResult>(withId(visitPath(visitId, DESK_VISIT_PATHS.labReports), investigationId), files),
  uploadPrescription: (visitId: string, files: File[]) =>
    apiClient.upload<UploadResult>(visitPath(visitId, DESK_VISIT_PATHS.prescription), files),
  /** PUT: replaces a wrong paper prescription that the patient hasn't confirmed yet. */
  replacePrescription: (visitId: string, files: File[]) =>
    apiClient.upload<UploadResult>(visitPath(visitId, DESK_VISIT_PATHS.prescription), files, "PUT"),
  /** One visit's vitals, newest first; the desk may read them whatever the visit's status. */
  visitVitals: (visitId: string) => apiClient.get<DeskVital[]>(joinPath(ENDPOINTS.vitals + VITALS_PATHS.appointment, visitId)),
  /** `readings` is a JSON object as a string; the visit's id goes as appointmentId. */
  recordVitals: ({ patientId, appointmentId, readings }: VitalsSave) =>
    apiClient.post<void>(ENDPOINTS.vitals, { patientId, appointmentId, readings }),
};
