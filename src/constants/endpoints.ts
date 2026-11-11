// Endpoints shared across modules: sign-in, facilities, staff, appointments and
// vitals are used by every staff module. Module-specific ones live in
// src/config/<module>/endpoints.config.ts. Paths are the backend's own
// (doctor-dashboard-api-contract.md); the mock route handlers mirror them.
export const ENDPOINTS = {
  auth: {
    /** POST { firebaseToken, phone, provider, purpose }: exchanges a Firebase ID token for the app's tokens. */
    verify: "/auth/verify",
    /** POST { refreshToken }: rotates the token pair. */
    refresh: "/auth/token/refresh",
    /** POST { refreshToken }. */
    logout: "/auth/logout",
  },
  /** GET: every facility the caller works at, and in which role. */
  myFacilities: "/api/facilities/mine",
  staff: {
    /** GET: the caller's own profile at the acting facility. */
    me: "/api/staff/profiles/me",
    /** + "/{staffId}": PATCH profile; + "/status?status=": presence; + "/availability"; + "/overrides". */
    profiles: "/api/staff/profiles",
    /** + "/{overrideId}": DELETE an override. */
    overrides: "/api/staff/overrides",
  },
  /** POST book; + "/{id}" GET; + "/{id}/cancel" PATCH. */
  appointments: "/api/appointments",
  /** POST record vitals. */
  vitals: "/api/vitals",
  /** GET: whether the signed-in account is a CareContext super admin (front-desk contract §15.1). */
  platformMe: "/api/platform/me",
  /** Every super admin console route starts here; none belongs to a facility. */
  platformPrefix: "/api/platform/",
} as const;

/** Path suffixes appended to a staff profile: joinPath(ENDPOINTS.staff.profiles, staffId) + suffix. */
export const STAFF_PROFILE_PATHS = {
  status: "/status",
  /** GET { staffId, vitalsTemplate }: the vitals the doctor wants recorded (doctor contract §4). */
  vitalsTemplate: "/vitals-template",
  availability: "/availability",
  overrides: "/overrides",
} as const;

/** Appended to ENDPOINTS.vitals: + "/{appointmentId}" for one visit's vitals, newest first. */
export const VITALS_PATHS = { appointment: "/appointment" } as const;

/** Path suffix appended to an appointment. */
export const APPOINTMENT_PATHS = { cancel: "/cancel" } as const;
