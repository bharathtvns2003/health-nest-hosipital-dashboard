// A consultation from start to complete: the pad, the handwritten upload, the medicine
// catalogue and the consent-gated full history (§8).
import { CONSULTATION_PATHS, DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import type {
  CompleteResult,
  Consultation,
  ConsultationNotes,
  ConsultMedicine,
  Diagnosis,
  MedicineInput,
  MedicineMaster,
  OfflineRxResult,
  OrderedInvestigation,
} from "@/features/doctor/consultation/consultation.types";
import type { StartedConsultation } from "@/features/doctor/dashboard/dashboard.types";
import type { Investigation, Prescription } from "@/features/doctor/patient-record/patient-record.types";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";

/** /api/doctor/consultations/{id} plus an optional sub-path and ids. */
const consultationPath = (consultationId: string, suffix = "", ...ids: string[]) =>
  joinPath(DOCTOR_ENDPOINTS.consultations, consultationId) + (suffix ? joinPath(suffix, ...ids) : "");

export const consultationsApi = {
  start: (appointmentId: string) =>
    apiClient.post<StartedConsultation>(DOCTOR_ENDPOINTS.consultations, { appointmentId }),
  get: (consultationId: string) => apiClient.get<Consultation>(consultationPath(consultationId)),
  saveNotes: (consultationId: string, notes: Partial<ConsultationNotes>) =>
    apiClient.patch<Consultation>(consultationPath(consultationId), notes),

  addDiagnosis: (consultationId: string, body: { diagnosisName: string; icdCode?: string }) =>
    apiClient.post<Diagnosis>(consultationPath(consultationId, CONSULTATION_PATHS.diagnoses), body),
  removeDiagnosis: (consultationId: string, diagnosisId: string) =>
    apiClient.delete<void>(consultationPath(consultationId, CONSULTATION_PATHS.diagnoses, diagnosisId)),

  addMedicine: (consultationId: string, body: MedicineInput) =>
    apiClient.post<ConsultMedicine>(consultationPath(consultationId, CONSULTATION_PATHS.medicines), body),
  updateMedicine: (consultationId: string, consultMedicineId: string, patch: Partial<MedicineInput>) =>
    apiClient.put<ConsultMedicine>(consultationPath(consultationId, CONSULTATION_PATHS.medicines, consultMedicineId), patch),
  removeMedicine: (consultationId: string, consultMedicineId: string) =>
    apiClient.delete<void>(consultationPath(consultationId, CONSULTATION_PATHS.medicines, consultMedicineId)),

  addInvestigation: (consultationId: string, investigationName: string) =>
    apiClient.post<OrderedInvestigation>(consultationPath(consultationId, CONSULTATION_PATHS.investigations), {
      investigationName,
    }),
  removeInvestigation: (consultationId: string, investigationId: string) =>
    apiClient.delete<void>(consultationPath(consultationId, CONSULTATION_PATHS.investigations, investigationId)),

  /** 1–5 pages; can't be replaced once uploaded. */
  uploadOfflineRx: (consultationId: string, files: File[]) =>
    apiClient.upload<OfflineRxResult>(consultationPath(consultationId, CONSULTATION_PATHS.offlineRx), files),
  /** Issues the prescription and schedules reminders; can take ~20s. */
  complete: (consultationId: string) =>
    apiClient.post<CompleteResult>(consultationPath(consultationId, CONSULTATION_PATHS.complete), undefined, {
      long: true,
    }),

  historyPrescriptions: (consultationId: string) =>
    apiClient.get<Prescription[]>(consultationPath(consultationId, CONSULTATION_PATHS.historyPrescriptions)),
  historyInvestigations: (consultationId: string) =>
    apiClient.get<Investigation[]>(consultationPath(consultationId, CONSULTATION_PATHS.historyInvestigations)),
  /** A watermarked page image as an object URL; revoke it when done. */
  historyPageUrl: (consultationId: string, prescriptionId: string, page: number) =>
    apiClient.objectUrl(
      consultationPath(consultationId, CONSULTATION_PATHS.historyPrescriptions, prescriptionId) +
        joinPath(CONSULTATION_PATHS.pages, String(page)),
    ),
  historyReportUrl: (consultationId: string, reportId: string) =>
    apiClient.objectUrl(consultationPath(consultationId, CONSULTATION_PATHS.historyLabReports, reportId)),
};

export const medicinesApi = {
  /** Brand or generic name; brands starting with `q` come first. */
  search: (q: string, limit: number) => apiClient.get<MedicineMaster[]>(DOCTOR_ENDPOINTS.medicineSearch, { q, limit }),
};
