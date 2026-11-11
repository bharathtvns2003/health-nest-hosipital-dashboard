import { takeEvery, takeLatest } from "redux-saga/effects";
import { deskPatientsApi } from "@/services/frontdesk/patients.service";
import { deskVisitsApi } from "@/services/frontdesk/visits.service";
import { staffApi } from "@/services/staff.service";
import { confirmPhoneOtp, sendPhoneOtp } from "@/utils/phone-auth.utils";
import { createApiSaga } from "@/utils/store.utils";
import {
  actOnVisit,
  changeHistorySharing,
  fetchOrderedTests,
  fetchSummary,
  fetchVisits,
  fetchVisitVitals,
  fetchVitalsTemplate,
  recordPayment,
  saveVitals,
  sendHistoryOtp,
  uploadPapers,
} from "./appointments.actions";
import type { HistoryOtpRequest, HistoryRequest, UploadRequest, VisitActionRequest, VitalsSave } from "./appointments.types";

async function act({ visitId, action }: VisitActionRequest) {
  return { action, visit: await deskVisitsApi.act(visitId, action) };
}

async function upload(request: UploadRequest): Promise<UploadRequest> {
  const { visitId, kind, files, investigationId } = request;
  if (kind === "pastPrescriptions") await deskVisitsApi.uploadPastPrescriptions(visitId, files);
  else if (kind === "prescription") await deskVisitsApi.uploadPrescription(visitId, files);
  else if (kind === "replacePrescription") await deskVisitsApi.replacePrescription(visitId, files);
  else if (investigationId) await deskVisitsApi.uploadLabReport(visitId, investigationId, files);
  return request;
}

async function recordVitals(save: VitalsSave): Promise<VitalsSave> {
  await deskVisitsApi.recordVitals(save);
  return save;
}

async function loadTemplate(staffId: string) {
  const { vitalsTemplate } = await staffApi.vitalsTemplate(staffId);
  return { staffId, vitalsTemplate };
}

async function sendOtp(request: HistoryOtpRequest): Promise<HistoryOtpRequest> {
  await sendPhoneOtp(request.phone, request.recaptchaContainerId);
  return request;
}

/** On only by the patient's OTP; off may be ticked with a reason (contract §7.1). */
async function changeHistory(request: HistoryRequest): Promise<HistoryRequest> {
  const { change } = request;
  const type = "SHARE_HISTORY_WITH_DOCTORS" as const;
  const body =
    change.action === "GRANTED"
      ? { type, action: change.action, method: "DESK_OTP" as const, firebaseToken: await confirmPhoneOtp(request.phone, change.code) }
      : { type, action: change.action, method: "DESK_ATTESTED" as const, reason: change.reason };
  await deskPatientsApi.recordConsent(request.patientId, body);
  return request;
}

export function* appointmentsSaga() {
  yield takeLatest(fetchVisits.request.type, createApiSaga(fetchVisits, deskVisitsApi.list));
  yield takeLatest(fetchSummary.request.type, createApiSaga(fetchSummary, deskVisitsApi.summary));
  yield takeLatest(actOnVisit.request.type, createApiSaga(actOnVisit, act));
  yield takeLatest(
    recordPayment.request.type,
    createApiSaga(recordPayment, ({ visitId, body }) => deskVisitsApi.payment(visitId, body)),
  );
  yield takeLatest(saveVitals.request.type, createApiSaga(saveVitals, recordVitals));
  yield takeLatest(fetchOrderedTests.request.type, createApiSaga(fetchOrderedTests, deskVisitsApi.orderedTests));
  yield takeLatest(uploadPapers.request.type, createApiSaga(uploadPapers, upload));
  // takeEvery: templates of different doctors load side by side and are cached by staff id.
  yield takeEvery(fetchVitalsTemplate.request.type, createApiSaga(fetchVitalsTemplate, loadTemplate));
  yield takeLatest(fetchVisitVitals.request.type, createApiSaga(fetchVisitVitals, deskVisitsApi.visitVitals));
  yield takeLatest(sendHistoryOtp.request.type, createApiSaga(sendHistoryOtp, sendOtp));
  yield takeLatest(changeHistorySharing.request.type, createApiSaga(changeHistorySharing, changeHistory));
}
