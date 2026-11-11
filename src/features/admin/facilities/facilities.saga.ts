import { takeLatest } from "redux-saga/effects";
import { platformFacilitiesApi } from "@/services/admin/platform.service";
import { createApiSaga } from "@/utils/store.utils";
import { createFacility, fetchFacilities, updateFacility } from "./facilities.actions";
import type { UpdateFacilityRequest } from "./facilities.types";

async function update({ facilityId, change, body }: UpdateFacilityRequest) {
  return { change, facility: await platformFacilitiesApi.update(facilityId, body) };
}

export function* adminFacilitiesSaga() {
  yield takeLatest(fetchFacilities.request.type, createApiSaga(fetchFacilities, platformFacilitiesApi.list));
  yield takeLatest(createFacility.request.type, createApiSaga(createFacility, platformFacilitiesApi.create));
  yield takeLatest(updateFacility.request.type, createApiSaga(updateFacility, update));
}
