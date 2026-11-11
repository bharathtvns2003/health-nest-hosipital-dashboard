import { createAsyncState, createReducer } from "@/utils/store.utils";
import { fetchWorkspaces, signOut } from "./workspace.actions";
import type { WorkspaceState } from "./workspace.types";

const initialState: WorkspaceState = { access: createAsyncState(null), signOutStatus: "idle" };

export const workspaceReducer = createReducer(initialState, (on) => [
  on(fetchWorkspaces.request, (s) => ({ ...s, access: { ...s.access, status: "loading", error: null } })),
  on(fetchWorkspaces.success, (s, data) => ({ ...s, access: { data, status: "succeeded", error: null } })),
  on(fetchWorkspaces.failure, (s, error) => ({ ...s, access: { ...s.access, status: "failed", error } })),
  on(signOut.request, (s) => ({ ...s, signOutStatus: "loading" })),
  // Whatever the server said, the session is gone here: forget the previous account's workspaces.
  on(signOut.success, () => ({ ...initialState, signOutStatus: "succeeded" })),
  on(signOut.failure, () => ({ ...initialState, signOutStatus: "succeeded" })),
]);
