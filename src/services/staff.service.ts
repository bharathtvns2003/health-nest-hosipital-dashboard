// Staff endpoints every module uses: the caller's facilities and profile, presence,
// weekly availability and date overrides.
import { ENDPOINTS, STAFF_PROFILE_PATHS } from "@/constants/endpoints";
import type { FacilityMembership } from "@/features/auth/workspace/workspace.types";
import type { PresenceStatus, ProfileUpdate, StaffProfile } from "@/features/doctor/profile/profile.types";
import type { AvailabilitySlot, Override, OverrideRequest } from "@/utils/hours.utils";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";

const profilePath = (staffId: string, suffix = "") => joinPath(ENDPOINTS.staff.profiles, staffId) + suffix;

export const staffApi = {
  myFacilities: () => apiClient.get<FacilityMembership[]>(ENDPOINTS.myFacilities),
  me: () => apiClient.get<StaffProfile>(ENDPOINTS.staff.me),
  updateProfile: (staffId: string, update: ProfileUpdate) => apiClient.patch<StaffProfile>(profilePath(staffId), update),
  setStatus: (staffId: string, status: PresenceStatus) =>
    apiClient.patch<void>(profilePath(staffId, STAFF_PROFILE_PATHS.status), undefined, { status }),

  availability: (staffId: string) =>
    apiClient.get<AvailabilitySlot[]>(profilePath(staffId, STAFF_PROFILE_PATHS.availability)),
  /** Replaces the whole week: every weekday must be in `slots`. */
  saveAvailability: (staffId: string, slots: AvailabilitySlot[]) =>
    apiClient.put<AvailabilitySlot[]>(profilePath(staffId, STAFF_PROFILE_PATHS.availability), { slots }),

  overrides: (staffId: string, from: string, to: string) =>
    apiClient.get<Override[]>(profilePath(staffId, STAFF_PROFILE_PATHS.overrides), { from, to }),
  createOverride: (staffId: string, body: OverrideRequest) =>
    apiClient.post<Override>(profilePath(staffId, STAFF_PROFILE_PATHS.overrides), body),
  deleteOverride: (overrideId: string) => apiClient.delete<void>(joinPath(ENDPOINTS.staff.overrides, overrideId)),
  /** The doctor's vitals template: a JSON array as a string, or null (the doctor, their admin and front desk). */
  vitalsTemplate: (staffId: string) =>
    apiClient.get<{ staffId: string; vitalsTemplate: string | null }>(profilePath(staffId, STAFF_PROFILE_PATHS.vitalsTemplate)),
};
