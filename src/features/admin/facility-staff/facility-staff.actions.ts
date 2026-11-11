import { createAction, createAsyncActions } from "@/utils/store.utils";
import type {
  AddStaffRequest,
  Department,
  RemoveStaffRequest,
  StaffProfile,
  UpdateStaffRequest,
} from "./facility-staff.types";

/** Payload: the facility id. Succeeds with it, so a late answer for another facility is ignored. */
export const fetchFacilityStaff = createAsyncActions<string, { facilityId: string; staff: StaffProfile[] }>(
  "admin/facilityStaff/fetch",
);

export const fetchStaffDepartments = createAsyncActions<void, Department[]>("admin/facilityStaff/fetchDepartments");

export const addStaff = createAsyncActions<AddStaffRequest, StaffProfile>("admin/facilityStaff/add");

export const updateStaff = createAsyncActions<UpdateStaffRequest, StaffProfile>("admin/facilityStaff/update");

/** Succeeds with its own request: the route answers with only a message. */
export const removeStaff = createAsyncActions<RemoveStaffRequest, RemoveStaffRequest>("admin/facilityStaff/remove");

/** Forgets the last save's result, when a dialog opens or closes. */
export const resetStaffSave = createAction("admin/facilityStaff/resetSave");

/** Forgets the last change once its toast has closed. */
export const clearStaffNotice = createAction("admin/facilityStaff/clearNotice");
