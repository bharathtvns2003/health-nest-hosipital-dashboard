// A patient's record as the doctor sees it, the Mitra summary, allergies and lab reports.
import { DOCTOR_ENDPOINTS, INVESTIGATION_PATHS, PATIENT_PATHS } from "@/config/doctor/endpoints.config";
import type {
  Allergy,
  AllergyRequest,
  Investigation,
  PatientSummary,
  Prescription,
  Vital,
} from "@/features/doctor/patient-record/patient-record.types";
import type { PatientSearchResult } from "@/features/doctor/patients/patients.types";
import type { AiSummary } from "@/features/doctor/summary/summary.types";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";

const patientPath = (patientId: string, suffix: string) => joinPath(DOCTOR_ENDPOINTS.patients, patientId) + suffix;
const investigationPath = (...parts: string[]) => joinPath(DOCTOR_ENDPOINTS.investigations, ...parts);

export const patientsApi = {
  /** Name or phone, at least 2 characters. */
  search: (q: string) => apiClient.get<PatientSearchResult[]>(DOCTOR_ENDPOINTS.patientSearch, { q }),
  summary: (patientId: string) => apiClient.get<PatientSummary>(patientPath(patientId, PATIENT_PATHS.summary)),
  prescriptions: (patientId: string) =>
    apiClient.get<Prescription[]>(patientPath(patientId, PATIENT_PATHS.prescriptions)),
  investigations: (patientId: string) =>
    apiClient.get<Investigation[]>(patientPath(patientId, PATIENT_PATHS.investigations)),
  vitals: (patientId: string, limit: number) =>
    apiClient.get<Vital[]>(patientPath(patientId, PATIENT_PATHS.vitals), { limit }),
  /** 404 SUMMARY_NOT_GENERATED while Mitra is still writing it. */
  aiSummary: (patientId: string, appointmentId: string) =>
    apiClient.get<AiSummary>(patientPath(patientId, PATIENT_PATHS.aiSummary), { appointmentId }),
  addAllergy: (patientId: string, body: AllergyRequest) =>
    apiClient.post<Allergy>(joinPath(DOCTOR_ENDPOINTS.healthProfiles, patientId) + PATIENT_PATHS.allergies, body),
};

export const investigationsApi = {
  uploadReport: (investigationId: string, files: File[]) =>
    apiClient.upload<Investigation>(investigationPath(investigationId) + INVESTIGATION_PATHS.reports, files),
  /** The original report as an object URL; revoke it when done. */
  reportFileUrl: (reportId: string) =>
    apiClient.objectUrl(investigationPath("reports", reportId) + INVESTIGATION_PATHS.file),
};
