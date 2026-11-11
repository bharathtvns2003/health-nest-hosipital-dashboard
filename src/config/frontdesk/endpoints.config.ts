// API paths the front desk uses, exactly as front-desk-api-contract.md gives them.
// Every desk route lives under /api/facilities/{facilityId}/desk (contract §1): the
// facility is in the path, built by deskPath() in services/frontdesk/desk.client.ts.
// Vitals (POST /api/vitals) is a shared route in @/constants/endpoints.

export const FRONTDESK_ENDPOINTS = {
  /** GET: the fixed list of departments (§4.1). */
  departments: "/api/departments",
  /** + "/{facilityId}" + DESK_BASE: the desk's routes. */
  facilities: "/api/facilities",
} as const;

/** Appended to a facility: joinPath(FRONTDESK_ENDPOINTS.facilities, facilityId) + DESK_BASE. */
export const DESK_BASE = "/desk";

/** Appended to the desk base. */
export const DESK_PATHS = {
  /** GET ?date=&department=: doctors with their sittings (§5.1). */
  doctors: "/doctors",
  /** GET ?phone=: the records on a phone; POST registers one (§6). + "/{patientId}" + DESK_PATIENT_PATHS. */
  patients: "/patients",
  /** POST issues a token; GET ?from=&to=: the queue (§8). + "/{visitId}" + DESK_VISIT_PATHS. */
  visits: "/visits",
  /** GET ?date=&doctorId=: the desk home's counts (§10.1). */
  summary: "/summary",
  /** GET ?from=&to=: what the facility admin should review (§13.1); admins only. */
  trail: "/trail",
} as const;

export const DESK_PATIENT_PATHS = {
  /** POST: a consent by the patient's OTP or ticked with a reason (§7.1). */
  consents: "/consents",
} as const;

/** Appended to a visit. */
export const DESK_VISIT_PATHS = {
  /** PATCH, no body (§8.3–8.6). */
  checkIn: "/check-in",
  noShow: "/no-show",
  cancel: "/cancel",
  complete: "/complete",
  /** PATCH: the fee box (§9.1). */
  payment: "/payment",
  /** POST files: old prescriptions the patient brought (§11.1). */
  pastPrescriptions: "/past-prescriptions",
  /** GET: the tests the doctor ordered (§12.1). */
  orderedTests: "/ordered-tests",
  /** POST files + "/{investigationId}": a test's report (§12.2). */
  labReports: "/lab-reports",
  /** POST files: the visit's paper prescription; PUT replaces it (§12.3, §12.4). */
  prescription: "/prescription",
} as const;
