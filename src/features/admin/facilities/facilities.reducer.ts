import { createAsyncState, createReducer } from "@/utils/store.utils";
import {
  clearFacilityNotice,
  createFacility,
  fetchFacilities,
  resetFacilitySave,
  updateFacility,
} from "./facilities.actions";
import type { FacilitiesState, Facility } from "./facilities.types";

const idleSave: FacilitiesState["save"] = { change: null, status: "idle", error: null };

const initialState: FacilitiesState = {
  list: createAsyncState([]),
  save: idleSave,
  notice: null,
};

/** The list stays sorted by name, as the backend sends it. */
const byName = (a: Facility, b: Facility) => a.name.localeCompare(b.name);

const withFacility = (list: Facility[], facility: Facility) =>
  [...list.filter((f) => f.facilityId !== facility.facilityId), facility].sort(byName);

export const adminFacilitiesReducer = createReducer(initialState, (on) => [
  on(fetchFacilities.request, (s) => ({ ...s, list: { ...s.list, status: "loading", error: null } })),
  on(fetchFacilities.success, (s, data) => ({ ...s, list: { data, status: "succeeded", error: null } })),
  on(fetchFacilities.failure, (s, error) => ({ ...s, list: { ...s.list, status: "failed", error } })),

  on(createFacility.request, (s) => ({ ...s, save: { change: "create", status: "loading", error: null } })),
  on(createFacility.success, (s, facility) => ({
    ...s,
    list: { ...s.list, data: withFacility(s.list.data, facility) },
    save: { change: "create", status: "succeeded", error: null },
    notice: { change: "create", name: facility.name },
  })),
  on(createFacility.failure, (s, error) => ({ ...s, save: { ...s.save, status: "failed", error } })),

  on(updateFacility.request, (s, { change }) => ({ ...s, save: { change, status: "loading", error: null } })),
  on(updateFacility.success, (s, { change, facility }) => ({
    ...s,
    list: { ...s.list, data: withFacility(s.list.data, facility) },
    save: { change, status: "succeeded", error: null },
    notice: { change, name: facility.name },
  })),
  on(updateFacility.failure, (s, error) => ({ ...s, save: { ...s.save, status: "failed", error } })),

  on(resetFacilitySave, (s) => ({ ...s, save: idleSave })),
  on(clearFacilityNotice, (s) => ({ ...s, notice: null })),
]);
