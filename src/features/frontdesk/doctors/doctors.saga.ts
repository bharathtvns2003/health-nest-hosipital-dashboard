import { takeEvery, takeLatest } from "redux-saga/effects";
import { departmentsApi } from "@/services/frontdesk/departments.service";
import { deskDoctorsApi } from "@/services/frontdesk/doctors.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchDepartments, fetchDeskDoctors } from "./doctors.actions";

export function* deskDoctorsSaga() {
  yield takeLatest(fetchDepartments.request.type, createApiSaga(fetchDepartments, departmentsApi.list));
  // takeEvery: the side panel loads today while the token dialog loads another day.
  yield takeEvery(
    fetchDeskDoctors.request.type,
    createApiSaga(fetchDeskDoctors, async (date: string) => ({ date, doctors: await deskDoctorsApi.list(date) })),
  );
}
