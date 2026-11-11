import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { CreateFacilityRequest, Facility, FacilityChange, UpdateFacilityRequest } from "./facilities.types";

export const fetchFacilities = createAsyncActions<void, Facility[]>("admin/facilities/fetch");

export const createFacility = createAsyncActions<CreateFacilityRequest, Facility>("admin/facilities/create");

/** Details, or a suspend/restore; succeeds with what it did, for the toast. */
export const updateFacility = createAsyncActions<
  UpdateFacilityRequest,
  { change: Exclude<FacilityChange, "create">; facility: Facility }
>("admin/facilities/update");

/** Forgets the last save's result, when a dialog opens or closes. */
export const resetFacilitySave = createAction("admin/facilities/resetSave");

/** Forgets the last change once its toast has closed. */
export const clearFacilityNotice = createAction("admin/facilities/clearNotice");
