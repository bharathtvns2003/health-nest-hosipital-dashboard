import { type AsyncState, createAsyncState, createReducer } from "@/utils/store.utils";
import {
  addAllergy,
  fetchRecordInvestigations,
  fetchRecordPrescriptions,
  fetchRecordSummary,
  fetchRecordVitals,
  openReport,
  recordVitals,
  resetRecordSaves,
  uploadReport,
} from "./patient-record.actions";
import type { PatientRecordState, SaveState } from "./patient-record.types";

const idleSave: SaveState = { status: "idle", error: null };

const initialState: PatientRecordState = {
  patientId: null,
  summary: createAsyncState(null),
  prescriptions: createAsyncState([]),
  investigations: createAsyncState([]),
  vitals: createAsyncState([]),
  allergySave: idleSave,
  vitalsSave: idleSave,
  reportUpload: { ...idleSave, investigationId: null },
  reportFile: { reportId: null, status: "idle", url: null },
};

/** A new patient starts from empty, so nothing from the previous one shows while loading. */
function forPatient(state: PatientRecordState, patientId: string): PatientRecordState {
  return state.patientId === patientId ? state : { ...initialState, patientId };
}

const loading = <T,>(s: AsyncState<T>): AsyncState<T> => ({ ...s, status: "loading", error: null });

export const patientRecordReducer = createReducer(initialState, (on) => [
  on(resetRecordSaves, (s) => ({
    ...s,
    allergySave: idleSave,
    vitalsSave: idleSave,
    reportUpload: { ...idleSave, investigationId: null },
  })),
  on(fetchRecordSummary.request, (s, patientId) => {
    const next = forPatient(s, patientId);
    return { ...next, summary: loading(next.summary) };
  }),
  on(fetchRecordSummary.success, (s, { patientId, data }) =>
    s.patientId === patientId ? { ...s, summary: { data, status: "succeeded", error: null } } : s,
  ),
  on(fetchRecordSummary.failure, (s, error) => ({ ...s, summary: { ...s.summary, status: "failed", error } })),
  on(fetchRecordPrescriptions.request, (s, patientId) => {
    const next = forPatient(s, patientId);
    return { ...next, prescriptions: loading(next.prescriptions) };
  }),
  on(fetchRecordPrescriptions.success, (s, { patientId, data }) =>
    s.patientId === patientId ? { ...s, prescriptions: { data, status: "succeeded", error: null } } : s,
  ),
  on(fetchRecordPrescriptions.failure, (s, error) => ({
    ...s,
    prescriptions: { ...s.prescriptions, status: "failed", error },
  })),
  on(fetchRecordInvestigations.request, (s, patientId) => {
    const next = forPatient(s, patientId);
    return { ...next, investigations: loading(next.investigations) };
  }),
  on(fetchRecordInvestigations.success, (s, { patientId, data }) =>
    s.patientId === patientId ? { ...s, investigations: { data, status: "succeeded", error: null } } : s,
  ),
  on(fetchRecordInvestigations.failure, (s, error) => ({
    ...s,
    investigations: { ...s.investigations, status: "failed", error },
  })),
  on(fetchRecordVitals.request, (s, { patientId }) => {
    const next = forPatient(s, patientId);
    return { ...next, vitals: loading(next.vitals) };
  }),
  on(fetchRecordVitals.success, (s, { patientId, data }) =>
    s.patientId === patientId ? { ...s, vitals: { data, status: "succeeded", error: null } } : s,
  ),
  on(fetchRecordVitals.failure, (s, error) => ({ ...s, vitals: { ...s.vitals, status: "failed", error } })),
  on(addAllergy.request, (s) => ({ ...s, allergySave: { status: "loading", error: null } })),
  on(addAllergy.success, (s, { patientId, data }) =>
    s.patientId === patientId && s.summary.data
      ? {
          ...s,
          allergySave: { status: "succeeded", error: null },
          summary: { ...s.summary, data: { ...s.summary.data, allergies: [...s.summary.data.allergies, data] } },
        }
      : { ...s, allergySave: { status: "succeeded", error: null } },
  ),
  on(addAllergy.failure, (s, error) => ({ ...s, allergySave: { status: "failed", error } })),
  on(recordVitals.request, (s) => ({ ...s, vitalsSave: { status: "loading", error: null } })),
  on(recordVitals.success, (s, { patientId, data }) =>
    s.patientId === patientId
      ? { ...s, vitalsSave: { status: "succeeded", error: null }, vitals: { ...s.vitals, data: [data, ...s.vitals.data] } }
      : { ...s, vitalsSave: { status: "succeeded", error: null } },
  ),
  on(recordVitals.failure, (s, error) => ({ ...s, vitalsSave: { status: "failed", error } })),
  on(uploadReport.request, (s, { investigationId }) => ({
    ...s,
    reportUpload: { status: "loading", error: null, investigationId },
  })),
  on(uploadReport.success, (s, updated) => ({
    ...s,
    reportUpload: { ...s.reportUpload, status: "succeeded" },
    investigations: {
      ...s.investigations,
      data: s.investigations.data.map((inv) => (inv.investigationId === updated.investigationId ? updated : inv)),
    },
  })),
  on(uploadReport.failure, (s, error) => ({ ...s, reportUpload: { ...s.reportUpload, status: "failed", error } })),
  on(openReport.request, (s, reportId) => ({ ...s, reportFile: { reportId, status: "loading", url: null } })),
  on(openReport.success, (s, { reportId, url }) => ({ ...s, reportFile: { reportId, status: "succeeded", url } })),
  on(openReport.failure, (s) => ({ ...s, reportFile: { ...s.reportFile, status: "failed" } })),
]);
