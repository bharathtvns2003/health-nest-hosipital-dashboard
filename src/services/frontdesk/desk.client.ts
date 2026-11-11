// Builds the desk's paths: /api/facilities/{facilityId}/desk/... (contract §1).
import { DESK_BASE, FRONTDESK_ENDPOINTS } from "@/config/frontdesk/endpoints.config";
import { ApiError } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";
import { getStoredSession } from "@/utils/session.utils";

/**
 * The desk path for `suffix` at the session's facility. SessionGuard only renders the desk
 * once a facility is chosen, so NO_FACILITY means the session was cleared mid-request.
 */
export function deskPath(suffix: string): string {
  const facilityId = getStoredSession()?.facilityId;
  if (!facilityId) throw new ApiError("No facility to act at", 0, "NO_FACILITY");
  return joinPath(FRONTDESK_ENDPOINTS.facilities, facilityId) + DESK_BASE + suffix;
}

/** "/{id}" + suffix, URL-encoded. */
export const withId = (base: string, id: string, suffix = "") => joinPath(base, id) + suffix;
