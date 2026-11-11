import { takeLatest } from "redux-saga/effects";
import { authApi } from "@/services/auth.service";
import { platformApi } from "@/services/platform.service";
import { staffApi } from "@/services/staff.service";
import { clearSessionStorage, getTokens } from "@/utils/session.utils";
import { createApiSaga } from "@/utils/store.utils";
import { fetchWorkspaces, signOut } from "./workspace.actions";
import type { WorkspaceAccess } from "./workspace.types";

/** The facility roles and the super admin flag, side by side. */
async function loadWorkspaceAccess(): Promise<WorkspaceAccess> {
  const [memberships, platformAdmin] = await Promise.all([staffApi.myFacilities(), platformApi.isPlatformAdmin()]);
  return { memberships, platformAdmin };
}

/** Logs out on the server (best effort), then forgets the session locally either way. */
async function signOutRequest(): Promise<void> {
  const tokens = getTokens();
  try {
    if (tokens) await authApi.logout(tokens.refreshToken);
  } finally {
    clearSessionStorage();
  }
}

export function* workspaceSaga() {
  yield takeLatest(fetchWorkspaces.request.type, createApiSaga(fetchWorkspaces, loadWorkspaceAccess));
  yield takeLatest(signOut.request.type, createApiSaga(signOut, signOutRequest));
}
