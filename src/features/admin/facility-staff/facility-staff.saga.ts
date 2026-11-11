import { takeLatest } from "redux-saga/effects";
import { platformStaffApi } from "@/services/admin/platform.service";
import { departmentsApi } from "@/services/frontdesk/departments.service";
import { createApiSaga } from "@/utils/store.utils";
import {
  addStaff,
  fetchFacilityStaff,
  fetchStaffDepartments,
  removeStaff,
  updateStaff,
} from "./facility-staff.actions";
import type { RemoveStaffRequest } from "./facility-staff.types";

async function remove(request: RemoveStaffRequest): Promise<RemoveStaffRequest> {
  await platformStaffApi.remove(request.facilityId, request.staffId);
  return request;
}

export function* adminFacilityStaffSaga() {
  yield takeLatest(
    fetchFacilityStaff.request.type,
    createApiSaga(fetchFacilityStaff, async (facilityId: string) => ({
      facilityId,
      staff: await platformStaffApi.list(facilityId),
    })),
  );
  yield takeLatest(fetchStaffDepartments.request.type, createApiSaga(fetchStaffDepartments, departmentsApi.list));
  yield takeLatest(
    addStaff.request.type,
    createApiSaga(addStaff, ({ facilityId, body }) => platformStaffApi.add(facilityId, body)),
  );
  yield takeLatest(
    updateStaff.request.type,
    createApiSaga(updateStaff, ({ facilityId, staffId, body }) => platformStaffApi.update(facilityId, staffId, body)),
  );
  yield takeLatest(removeStaff.request.type, createApiSaga(removeStaff, remove));
}
