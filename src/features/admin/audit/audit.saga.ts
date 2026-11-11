import { takeLatest } from "redux-saga/effects";
import { platformAuditApi } from "@/services/admin/platform.service";
import { createApiSaga } from "@/utils/store.utils";
import { fetchAudit } from "./audit.actions";

export function* adminAuditSaga() {
  yield takeLatest(fetchAudit.request.type, createApiSaga(fetchAudit, platformAuditApi.list));
}
