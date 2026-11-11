import { createAsyncState, createReducer } from "@/utils/store.utils";
import {
  addStaff,
  clearStaffNotice,
  fetchFacilityStaff,
  fetchStaffDepartments,
  removeStaff,
  resetStaffSave,
  updateStaff,
} from "./facility-staff.actions";
import type { FacilityStaffState, StaffChange, StaffProfile } from "./facility-staff.types";

const idleSave: FacilityStaffState["save"] = { change: null, status: "idle", error: null };

const initialState: FacilityStaffState = {
  facilityId: null,
  list: createAsyncState([]),
  departments: createAsyncState([]),
  save: idleSave,
  notice: null,
};

const started = (change: StaffChange) => (s: FacilityStaffState): FacilityStaffState => ({
  ...s,
  save: { change, status: "loading", error: null },
});

const failed = (s: FacilityStaffState, error: string): FacilityStaffState => ({ ...s, save: { ...s.save, status: "failed", error } });

/** The list stays sorted by name, as the backend sends it. */
const withProfile = (s: FacilityStaffState, profile: StaffProfile, change: StaffChange): FacilityStaffState => {
  if (profile.facilityId !== s.facilityId) return { ...s, save: idleSave };
  const data = [...s.list.data.filter((p) => p.staffId !== profile.staffId), profile].sort((a, b) =>
    a.fullName.localeCompare(b.fullName),
  );
  return {
    ...s,
    list: { ...s.list, data },
    save: { change, status: "succeeded", error: null },
    notice: { change, name: profile.fullName },
  };
};

export const adminFacilityStaffReducer = createReducer(initialState, (on) => [
  on(fetchFacilityStaff.request, (s, facilityId) => ({
    ...s,
    facilityId,
    list: { data: s.facilityId === facilityId ? s.list.data : [], status: "loading", error: null },
  })),
  on(fetchFacilityStaff.success, (s, { facilityId, staff }) =>
    facilityId === s.facilityId ? { ...s, list: { data: staff, status: "succeeded", error: null } } : s,
  ),
  on(fetchFacilityStaff.failure, (s, error) => ({ ...s, list: { ...s.list, status: "failed", error } })),

  on(fetchStaffDepartments.request, (s) => ({ ...s, departments: { ...s.departments, status: "loading", error: null } })),
  on(fetchStaffDepartments.success, (s, data) => ({ ...s, departments: { data, status: "succeeded", error: null } })),
  on(fetchStaffDepartments.failure, (s, error) => ({ ...s, departments: { ...s.departments, status: "failed", error } })),

  on(addStaff.request, started("add")),
  on(addStaff.success, (s, profile) => withProfile(s, profile, "add")),
  on(addStaff.failure, failed),

  on(updateStaff.request, started("update")),
  on(updateStaff.success, (s, profile) => withProfile(s, profile, "update")),
  on(updateStaff.failure, failed),

  on(removeStaff.request, started("remove")),
  // The role is kept with its history: the profile stays in the list as removed.
  on(removeStaff.success, (s, { facilityId, staffId }) => {
    const profile = s.list.data.find((p) => p.staffId === staffId);
    if (facilityId !== s.facilityId || !profile) return { ...s, save: idleSave };
    return withProfile(s, { ...profile, status: "INACTIVE" }, "remove");
  }),
  on(removeStaff.failure, failed),

  on(resetStaffSave, (s) => ({ ...s, save: idleSave })),
  on(clearStaffNotice, (s) => ({ ...s, notice: null })),
]);
