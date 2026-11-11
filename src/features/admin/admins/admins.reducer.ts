import { createAsyncState, createReducer } from "@/utils/store.utils";
import { addAdmin, clearAdminNotice, fetchAdmins, removeAdmin, resetAdminSave } from "./admins.actions";
import type { AdminsState } from "./admins.types";

const idleSave: AdminsState["save"] = { change: null, status: "idle", error: null };

const initialState: AdminsState = {
  list: createAsyncState([]),
  save: idleSave,
  notice: null,
};

export const adminAdminsReducer = createReducer(initialState, (on) => [
  on(fetchAdmins.request, (s) => ({ ...s, list: { ...s.list, status: "loading", error: null } })),
  on(fetchAdmins.success, (s, data) => ({ ...s, list: { data, status: "succeeded", error: null } })),
  on(fetchAdmins.failure, (s, error) => ({ ...s, list: { ...s.list, status: "failed", error } })),

  on(addAdmin.request, (s) => ({ ...s, save: { change: "add", status: "loading", error: null } })),
  // The list stays longest-serving first; someone brought back joins at the end.
  on(addAdmin.success, (s, admin) => ({
    ...s,
    list: { ...s.list, data: [...s.list.data.filter((a) => a.userId !== admin.userId), admin] },
    save: { change: "add", status: "succeeded", error: null },
    notice: { change: "add", userId: admin.userId, name: admin.fullName ?? admin.phone },
  })),
  on(addAdmin.failure, (s, error) => ({ ...s, save: { ...s.save, status: "failed", error } })),

  on(removeAdmin.request, (s) => ({ ...s, save: { change: "remove", status: "loading", error: null } })),
  on(removeAdmin.success, (s, { userId, name }) => ({
    ...s,
    list: { ...s.list, data: s.list.data.filter((a) => a.userId !== userId) },
    save: { change: "remove", status: "succeeded", error: null },
    notice: { change: "remove", userId, name },
  })),
  on(removeAdmin.failure, (s, error) => ({ ...s, save: { ...s.save, status: "failed", error } })),

  on(resetAdminSave, (s) => ({ ...s, save: idleSave })),
  on(clearAdminNotice, (s) => ({ ...s, notice: null })),
]);
