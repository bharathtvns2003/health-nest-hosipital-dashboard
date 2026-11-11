import { takeLatest } from "redux-saga/effects";
import { staffApi } from "@/services/staff.service";
import { createApiSaga } from "@/utils/store.utils";
import {
  createDateChange,
  deleteDateChange,
  fetchDateChanges,
  fetchWeek,
  saveWeek,
} from "./doctor-hours.actions";

async function removeDateChange(overrideId: string): Promise<string> {
  await staffApi.deleteOverride(overrideId);
  return overrideId;
}

export function* doctorHoursSaga() {
  yield takeLatest(fetchWeek.request.type, createApiSaga(fetchWeek, staffApi.availability));
  yield takeLatest(saveWeek.request.type, createApiSaga(saveWeek, ({ staffId, slots }) => staffApi.saveAvailability(staffId, slots)));
  yield takeLatest(
    fetchDateChanges.request.type,
    createApiSaga(fetchDateChanges, ({ staffId, from, to }) => staffApi.overrides(staffId, from, to)),
  );
  yield takeLatest(createDateChange.request.type, createApiSaga(createDateChange, ({ staffId, body }) => staffApi.createOverride(staffId, body)));
  yield takeLatest(deleteDateChange.request.type, createApiSaga(deleteDateChange, removeDateChange));
}
