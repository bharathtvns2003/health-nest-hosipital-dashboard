import { takeLatest } from "redux-saga/effects";
import { vitalsApi } from "@/services/appointments.service";
import { investigationsApi, patientsApi } from "@/services/doctor/patients.service";
import { createApiSaga } from "@/utils/store.utils";
import {
  addAllergy,
  fetchRecordInvestigations,
  fetchRecordPrescriptions,
  fetchRecordSummary,
  fetchRecordVitals,
  openReport,
  recordVitals,
  uploadReport,
} from "./patient-record.actions";
import type { ForPatient } from "./patient-record.types";

/** Tags a response with its patient, so the reducer can drop an answer for a patient no longer shown. */
const tag = <T,>(patientId: string) => (data: T): ForPatient<T> => ({ patientId, data });

export function* patientRecordSaga() {
  yield takeLatest(
    fetchRecordSummary.request.type,
    createApiSaga(fetchRecordSummary, (patientId) => patientsApi.summary(patientId).then(tag(patientId))),
  );
  yield takeLatest(
    fetchRecordPrescriptions.request.type,
    createApiSaga(fetchRecordPrescriptions, (patientId) => patientsApi.prescriptions(patientId).then(tag(patientId))),
  );
  yield takeLatest(
    fetchRecordInvestigations.request.type,
    createApiSaga(fetchRecordInvestigations, (patientId) => patientsApi.investigations(patientId).then(tag(patientId))),
  );
  yield takeLatest(
    fetchRecordVitals.request.type,
    createApiSaga(fetchRecordVitals, ({ patientId, limit }) => patientsApi.vitals(patientId, limit).then(tag(patientId))),
  );
  yield takeLatest(
    addAllergy.request.type,
    createApiSaga(addAllergy, ({ patientId, body }) => patientsApi.addAllergy(patientId, body).then(tag(patientId))),
  );
  yield takeLatest(
    recordVitals.request.type,
    createApiSaga(recordVitals, (body) => vitalsApi.record(body).then(tag(body.patientId))),
  );
  yield takeLatest(
    uploadReport.request.type,
    createApiSaga(uploadReport, ({ investigationId, files }) => investigationsApi.uploadReport(investigationId, files)),
  );
  yield takeLatest(
    openReport.request.type,
    createApiSaga(openReport, async (reportId) => ({ reportId, url: await investigationsApi.reportFileUrl(reportId) })),
  );
}
