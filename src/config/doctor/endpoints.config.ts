// API paths owned by the doctor module, relative to API_BASE_URL. They are the
// backend's own paths (doctor-dashboard-api-contract.md), which do not start
// with MODULES.doctor.basePath; the mock route handlers under app/api mirror them.
// Add ids with joinPath(); shared paths are in @/constants/endpoints.

const DOCTOR_API = "/api/doctor";

export const DOCTOR_ENDPOINTS = {
  dashboard: {
    stats: `${DOCTOR_API}/dashboard/stats`,
    queue: `${DOCTOR_API}/dashboard/queue`,
    weekChart: `${DOCTOR_API}/dashboard/week-chart`,
  },
  /** GET ?q= (at least 2 characters). */
  patientSearch: `${DOCTOR_API}/patients/search`,
  /** + "/{patientId}" + a PATIENT_PATHS suffix. */
  patients: `${DOCTOR_API}/patients`,
  /** POST { appointmentId } starts one; + "/{consultationId}" + a CONSULTATION_PATHS suffix. */
  consultations: `${DOCTOR_API}/consultations`,
  /** GET ?date=; + "/blocks" POST, + "/blocks/{blockId}" DELETE. */
  schedule: `${DOCTOR_API}/schedule`,
  /** GET ?from=&to=. */
  analytics: `${DOCTOR_API}/analytics`,
  /** + "/{patientId}/allergies": POST an allergy found during the visit. */
  healthProfiles: "/api/health-profiles",
  /** + "/{investigationId}/reports": POST files; "/reports/{reportId}/file": GET the original. */
  investigations: "/api/investigations",
  /** GET ?q=&limit=. */
  medicineSearch: "/co",
} as const;

export const PATIENT_PATHS = {
  summary: "/summary",
  prescriptions: "/prescriptions",
  vitals: "/vitals",
  investigations: "/investigations",
  /** GET ?appointmentId=. */
  aiSummary: "/ai-summary",
  allergies: "/allergies",
} as const;

export const CONSULTATION_PATHS = {
  diagnoses: "/diagnoses",
  medicines: "/medicines",
  investigations: "/investigations",
  offlineRx: "/offline-rx",
  complete: "/complete",
  /** Section 8, only while IN_PROGRESS and with consent. */
  historyPrescriptions: "/history/prescriptions",
  historyInvestigations: "/history/investigations",
  /** + "/{prescriptionId}/pages/{page}" after historyPrescriptions. */
  pages: "/pages",
  /** + "/{reportId}". */
  historyLabReports: "/history/lab-reports",
} as const;

export const SCHEDULE_PATHS = { blocks: "/blocks" } as const;

export const INVESTIGATION_PATHS = {
  /** After "/{investigationId}". */
  reports: "/reports",
  /** "/reports/{reportId}" + file. */
  file: "/file",
} as const;
