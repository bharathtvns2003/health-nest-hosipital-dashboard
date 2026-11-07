import { takeEvery, takeLatest } from "redux-saga/effects";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { consultationsApi, medicinesApi } from "@/services/doctor/consultations.service";
import { hasHandwritten, rememberHandwritten } from "@/utils/session.utils";
import { createApiSaga } from "@/utils/store.utils";
import {
  addDiagnosis,
  addInvestigation,
  addMedicine,
  completeConsultation,
  fetchConsultation,
  fetchHistoryInvestigations,
  fetchHistoryPrescriptions,
  openHistoryImage,
  removeDiagnosis,
  removeInvestigation,
  removeMedicine,
  saveNotes,
  searchMedicines,
  updateMedicine,
  uploadOfflineRx,
} from "./consultation.actions";
import type { HistoryImageRequest } from "./consultation.types";

async function loadConsultation(consultationId: string) {
  const consultation = await consultationsApi.get(consultationId);
  // GET does not report a handwritten upload; this browser remembers its own.
  return { consultation, handwritten: hasHandwritten(consultationId) };
}

async function uploadAndRemember({ consultationId, files }: { consultationId: string; files: File[] }) {
  const result = await consultationsApi.uploadOfflineRx(consultationId, files);
  rememberHandwritten(consultationId);
  return result;
}

/** A watermarked JPEG from §8, fetched with the token and handed back as an object URL. */
async function loadHistoryImage(request: HistoryImageRequest) {
  if (request.kind === "page") {
    const { consultationId, prescriptionId, page } = request;
    return { key: `${prescriptionId}:${page}`, url: await consultationsApi.historyPageUrl(consultationId, prescriptionId, page) };
  }
  return { key: request.reportId, url: await consultationsApi.historyReportUrl(request.consultationId, request.reportId) };
}

export function* consultationSaga() {
  yield takeLatest(fetchConsultation.request.type, createApiSaga(fetchConsultation, loadConsultation));

  // takeEvery for pad changes: several can be in flight, and every one must land.
  yield takeEvery(
    saveNotes.request.type,
    createApiSaga(saveNotes, ({ consultationId, notes }) => consultationsApi.saveNotes(consultationId, notes)),
  );
  yield takeEvery(
    addDiagnosis.request.type,
    createApiSaga(addDiagnosis, ({ consultationId, ...body }) => consultationsApi.addDiagnosis(consultationId, body)),
  );
  yield takeEvery(
    removeDiagnosis.request.type,
    createApiSaga(removeDiagnosis, async ({ consultationId, diagnosisId }) => {
      await consultationsApi.removeDiagnosis(consultationId, diagnosisId);
      return diagnosisId;
    }),
  );
  yield takeEvery(
    addMedicine.request.type,
    createApiSaga(addMedicine, async ({ consultationId, body, tempId }) => ({
      medicine: await consultationsApi.addMedicine(consultationId, body),
      tempId,
    })),
  );
  yield takeEvery(
    updateMedicine.request.type,
    createApiSaga(updateMedicine, ({ consultationId, consultMedicineId, patch }) =>
      consultationsApi.updateMedicine(consultationId, consultMedicineId, patch),
    ),
  );
  yield takeEvery(
    removeMedicine.request.type,
    createApiSaga(removeMedicine, async ({ consultationId, consultMedicineId }) => {
      await consultationsApi.removeMedicine(consultationId, consultMedicineId);
      return consultMedicineId;
    }),
  );
  yield takeEvery(
    addInvestigation.request.type,
    createApiSaga(addInvestigation, ({ consultationId, investigationName }) =>
      consultationsApi.addInvestigation(consultationId, investigationName),
    ),
  );
  yield takeEvery(
    removeInvestigation.request.type,
    createApiSaga(removeInvestigation, async ({ consultationId, investigationId }) => {
      await consultationsApi.removeInvestigation(consultationId, investigationId);
      return investigationId;
    }),
  );
  yield takeLatest(uploadOfflineRx.request.type, createApiSaga(uploadOfflineRx, uploadAndRemember));

  yield takeLatest(
    searchMedicines.request.type,
    createApiSaga(searchMedicines, (q) => medicinesApi.search(q, CONSULTATION_CONFIG.medicineSearch.limit)),
  );
  yield takeLatest(completeConsultation.request.type, createApiSaga(completeConsultation, consultationsApi.complete));
  yield takeLatest(
    fetchHistoryPrescriptions.request.type,
    createApiSaga(fetchHistoryPrescriptions, consultationsApi.historyPrescriptions),
  );
  yield takeLatest(
    fetchHistoryInvestigations.request.type,
    createApiSaga(fetchHistoryInvestigations, consultationsApi.historyInvestigations),
  );
  yield takeLatest(openHistoryImage.request.type, createApiSaga(openHistoryImage, loadHistoryImage));
}
