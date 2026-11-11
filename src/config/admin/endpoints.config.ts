// The super admin console's API paths, exactly as front-desk-api-contract.md §15 gives them.
// GET /api/platform/me is shared (ENDPOINTS.platformMe): the workspace chooser uses it too.

export const ADMIN_ENDPOINTS = {
  /** GET the active super admins; POST adds one; + "/{userId}" DELETE removes one (§15.2–15.4). */
  admins: "/api/platform/admins",
  /** GET ?status=, POST creates one; + "/{facilityId}" PATCH (§15.5–15.7). */
  facilities: "/api/platform/facilities",
  /** GET ?facilityId=&userId=&entityId=&action=&from=&to=&page=&size= (§15.12). */
  audit: "/api/platform/audit",
} as const;

/** Appended to a facility: joinPath(ADMIN_ENDPOINTS.facilities, facilityId) + suffix. */
export const PLATFORM_FACILITY_PATHS = {
  /** GET, POST; + "/{staffId}" PATCH, DELETE (§15.8–15.11). */
  staff: "/staff",
} as const;
