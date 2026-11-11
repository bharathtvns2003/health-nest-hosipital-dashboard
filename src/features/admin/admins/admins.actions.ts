import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { AddAdminRequest, PlatformAdmin, RemoveAdminRequest } from "./admins.types";

export const fetchAdmins = createAsyncActions<void, PlatformAdmin[]>("admin/admins/fetch");

export const addAdmin = createAsyncActions<AddAdminRequest, PlatformAdmin>("admin/admins/add");

/** Succeeds with its own request: the route answers with only a message. */
export const removeAdmin = createAsyncActions<RemoveAdminRequest, RemoveAdminRequest>("admin/admins/remove");

/** Forgets the last save's result, when a dialog opens or closes. */
export const resetAdminSave = createAction("admin/admins/resetSave");

/** Forgets the last change once its toast has closed. */
export const clearAdminNotice = createAction("admin/admins/clearNotice");
