// Console: the audit log, newest first (front-desk-api-contract.md §15.12, §19).
import { ADMIN_ERRORS } from "./common.config";

/** Every action name the log records (contract §15.12, §19). */
export const AUDIT_ACTIONS = [
  "FACILITY_CREATED",
  "FACILITY_UPDATED",
  "FACILITY_STATUS_CHANGED",
  "STAFF_PROFILE_CREATED",
  "STAFF_PROFILE_REACTIVATED",
  "STAFF_PROFILE_UPDATED",
  "STAFF_DEACTIVATED",
  "STAFF_STATUS_CHANGED",
  "STAFF_AVAILABILITY_UPDATED",
  "STAFF_OVERRIDE_CREATED",
  "STAFF_OVERRIDE_DELETED",
  "SLOT_BLOCK_CREATED",
  "SLOT_BLOCK_DELETED",
  "USER_ROLE_CHANGED",
  "PLATFORM_ADMIN_ADDED",
  "PLATFORM_ADMIN_REMOVED",
  "PATIENT_SEARCHED_AT_DESK",
  "PATIENT_REGISTERED_AT_DESK",
  "CONSENT_GRANTED",
  "CONSENT_REVOKED",
  "TOKEN_ISSUED",
  "APPOINTMENT_CHECKED_IN",
  "APPOINTMENT_NO_SHOW",
  "APPOINTMENT_CANCELLED",
  "VISIT_COMPLETED_AT_DESK",
  "PAYMENT_RECORDED",
  "PRESCRIPTION_UPLOADED",
  "PRESCRIPTION_DELETED",
  "LAB_REPORT_UPLOADED",
] as const;

export const AUDIT_CONFIG = {
  title: "Audit log",
  loading: "Loading the audit log…",
  empty: "No entries match these filters.",
  /** The backend allows 1 to 200 per page (§15.12). */
  pageSize: 50,
  filters: {
    label: "Audit log filters",
    facility: { label: "Facility", all: "All facilities" },
    action: { label: "Action", all: "All actions" },
    from: { label: "From" },
    to: { label: "To" },
    clear: "Clear filters",
  },
  pager: {
    label: "Audit log pages",
    summary: "Page {page} of {pages} · {total} entries",
    previous: "Previous",
    next: "Next",
  },
  /** Labels are made from the action name ("Facility updated"); these word a few better. */
  actionLabels: {
    PLATFORM_ADMIN_ADDED: "Super admin added",
    PLATFORM_ADMIN_REMOVED: "Super admin removed",
    STAFF_DEACTIVATED: "Staff removed",
  } as Partial<Record<(typeof AUDIT_ACTIONS)[number], string>>,
  list: {
    caption: "Audit log entries",
    system: "System",
    actor: "{name} · {phone}",
    entity: "{type} · {id}",
    ip: "IP {ip}",
    hidden: "Details are hidden: this is a clinical or desk action.",
    noChanges: "No details recorded.",
    field: "Field",
    before: "Before",
    after: "After",
    arrow: "→",
    unknownFacility: "Unknown facility",
  },
  dateTime: { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true },
  /** Shown for a missing before/after value. */
  none: "—",
  idLength: 8,
  errors: {
    ...ADMIN_ERRORS,
    default: "Couldn't load the audit log. Please try again.",
    INVALID_PAGE: "That page doesn't exist. Go back to the first page.",
    INVALID_PAGE_SIZE: "The page size isn't allowed.",
    INVALID_RANGE: "The From date must not be after the To date.",
    HTTP_400: "One of the filters isn't valid. Check the dates and try again.",
  },
} as const;
