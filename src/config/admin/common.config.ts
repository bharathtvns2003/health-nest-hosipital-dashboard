// Values every console page shares (front-desk-api-contract.md §15, §17, §18).

/** Facility type and status (contract §18). INACTIVE is shown as "Suspended". */
export const FACILITY_TYPES = ["HOSPITAL", "CLINIC"] as const;
export const FACILITY_STATUSES = ["ACTIVE", "INACTIVE"] as const;

/** Staff roles a super admin may add anywhere, and a profile's status (contract §18). */
export const ADMIN_STAFF_TYPES = ["FACILITY_ADMIN", "DOCTOR", "FRONT_DESK"] as const;
export const STAFF_PROFILE_STATUSES = ["ACTIVE", "ON_LEAVE", "INACTIVE"] as const;

/** Login phones are typed as 10 digits and sent as E.164 (contract §15.3, §15.6, §15.9). */
export const ADMIN_COMMON = {
  locale: "en-IN",
  toastMs: 3200,
  facilityTypes: { HOSPITAL: "Hospital", CLINIC: "Clinic" },
  facilityStatuses: {
    ACTIVE: { label: "Active", tone: "good" },
    INACTIVE: { label: "Suspended", tone: "danger" },
  },
  staffTypes: { FACILITY_ADMIN: "Facility admin", DOCTOR: "Doctor", FRONT_DESK: "Front desk" },
  staffStatuses: {
    ACTIVE: { label: "Active", tone: "good" },
    ON_LEAVE: { label: "On leave", tone: "warn" },
    INACTIVE: { label: "Removed", tone: "muted" },
  },
  phone: {
    prefix: "+91",
    placeholder: "98765 43210",
    invalid: "Enter a 10-digit mobile number.",
  },
  empty: "—",
  cancel: "Cancel",
} as const;

/**
 * Codes any console route can answer with (contract §1, §15, §17). Each page's config spreads
 * these into its own `errors` and adds its route's codes.
 */
export const ADMIN_ERRORS = {
  PLATFORM_ADMIN_REQUIRED: "Your super admin access has ended. Ask another super admin to add you back.",
  HTTP_400: "Some details aren't valid. Check the form and try again.",
  HTTP_403: "You aren't allowed to do this.",
  HTTP_404: "That record no longer exists. Reload the page.",
  HTTP_409: "This record was changed at the same time by someone else. Reload and try again.",
} as const;
