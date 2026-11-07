import { takeLatest } from "redux-saga/effects";
import { scheduleApi } from "@/services/doctor/schedule.service";
import { staffApi } from "@/services/staff.service";
import { createApiSaga } from "@/utils/store.utils";
import {
  blockSlots,
  createOverride,
  deleteOverride,
  fetchAvailability,
  fetchDay,
  fetchOverrides,
  saveAvailability,
  unblockSlots,
} from "./schedule.actions";

export function* scheduleSaga() {
  yield takeLatest(fetchDay.request.type, createApiSaga(fetchDay, scheduleApi.day));
  yield takeLatest(blockSlots.request.type, createApiSaga(blockSlots, scheduleApi.block));
  yield takeLatest(
    unblockSlots.request.type,
    createApiSaga(unblockSlots, async (blockIds) => {
      await Promise.all(blockIds.map(scheduleApi.unblock));
      return blockIds;
    }),
  );
  yield takeLatest(fetchAvailability.request.type, createApiSaga(fetchAvailability, staffApi.availability));
  yield takeLatest(
    saveAvailability.request.type,
    createApiSaga(saveAvailability, ({ staffId, slots }) => staffApi.saveAvailability(staffId, slots)),
  );
  yield takeLatest(
    fetchOverrides.request.type,
    createApiSaga(fetchOverrides, ({ staffId, from, to }) => staffApi.overrides(staffId, from, to)),
  );
  yield takeLatest(
    createOverride.request.type,
    createApiSaga(createOverride, ({ staffId, body }) => staffApi.createOverride(staffId, body)),
  );
  yield takeLatest(
    deleteOverride.request.type,
    createApiSaga(deleteOverride, async (overrideId) => {
      await staffApi.deleteOverride(overrideId);
      return overrideId;
    }),
  );
}
