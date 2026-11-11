import { takeLatest } from "redux-saga/effects";
import { platformAdminsApi } from "@/services/admin/platform.service";
import { createApiSaga } from "@/utils/store.utils";
import { addAdmin, fetchAdmins, removeAdmin } from "./admins.actions";
import type { RemoveAdminRequest } from "./admins.types";

async function remove(request: RemoveAdminRequest): Promise<RemoveAdminRequest> {
  await platformAdminsApi.remove(request.userId);
  return request;
}

export function* adminAdminsSaga() {
  yield takeLatest(fetchAdmins.request.type, createApiSaga(fetchAdmins, platformAdminsApi.list));
  yield takeLatest(addAdmin.request.type, createApiSaga(addAdmin, platformAdminsApi.add));
  yield takeLatest(removeAdmin.request.type, createApiSaga(removeAdmin, remove));
}
