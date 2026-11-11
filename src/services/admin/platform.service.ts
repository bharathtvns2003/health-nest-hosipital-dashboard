// The super admin console's routes (front-desk-api-contract.md §15.2–15.12).
import { ADMIN_ENDPOINTS, PLATFORM_FACILITY_PATHS } from "@/config/admin/endpoints.config";
import type { AddAdminRequest, PlatformAdmin } from "@/features/admin/admins/admins.types";
import type { AuditPage, AuditQuery } from "@/features/admin/audit/audit.types";
import type { CreateFacilityRequest, Facility, UpdateFacilityBody } from "@/features/admin/facilities/facilities.types";
import type { AddStaffBody, StaffProfile, UpdateStaffBody } from "@/features/admin/facility-staff/facility-staff.types";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";

const facilityPath = (facilityId: string) => joinPath(ADMIN_ENDPOINTS.facilities, facilityId);
const staffPath = (facilityId: string) => facilityPath(facilityId) + PLATFORM_FACILITY_PATHS.staff;

export const platformAdminsApi = {
  list: () => apiClient.get<PlatformAdmin[]>(ADMIN_ENDPOINTS.admins),
  add: (body: AddAdminRequest) => apiClient.post<PlatformAdmin>(ADMIN_ENDPOINTS.admins, body),
  /** Answers with only a message (§1). */
  remove: (userId: string) => apiClient.delete<void>(joinPath(ADMIN_ENDPOINTS.admins, userId)),
};

export const platformFacilitiesApi = {
  /** Every facility; the page filters by status itself, so one list also feeds the audit filter. */
  list: () => apiClient.get<Facility[]>(ADMIN_ENDPOINTS.facilities),
  create: (body: CreateFacilityRequest) => apiClient.post<Facility>(ADMIN_ENDPOINTS.facilities, body),
  update: (facilityId: string, body: UpdateFacilityBody) => apiClient.patch<Facility>(facilityPath(facilityId), body),
};

export const platformStaffApi = {
  /** Removed roles included (status INACTIVE). */
  list: (facilityId: string) => apiClient.get<StaffProfile[]>(staffPath(facilityId)),
  add: (facilityId: string, body: AddStaffBody) => apiClient.post<StaffProfile>(staffPath(facilityId), body),
  update: (facilityId: string, staffId: string, body: UpdateStaffBody) =>
    apiClient.patch<StaffProfile>(joinPath(staffPath(facilityId), staffId), body),
  /** Answers with only a message (§1). */
  remove: (facilityId: string, staffId: string) => apiClient.delete<void>(joinPath(staffPath(facilityId), staffId)),
};

export const platformAuditApi = {
  list: (query: AuditQuery) => apiClient.get<AuditPage>(ADMIN_ENDPOINTS.audit, query),
};
