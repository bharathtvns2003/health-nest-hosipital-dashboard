import { takeLatest } from "redux-saga/effects";
import { ENDPOINTS } from "@/constants/endpoints";
import { fetchPatients, type Patient } from "@/store/actions";
import { apiClient } from "@/utils/api.utils";
import { createApiSaga } from "@/utils/store.utils";

export function* patientsSaga() {
  yield takeLatest(
    fetchPatients.request.type,
    createApiSaga(fetchPatients, () => apiClient.get<Patient[]>(ENDPOINTS.patients)),
  );
}
