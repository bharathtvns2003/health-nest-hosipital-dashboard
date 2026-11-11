// Console: every facility, created with its first admin, edited, suspended or restored
// (front-desk-api-contract.md §15.5–15.7).
import { ADMIN_ERRORS } from "./common.config";

/** The list's status filter; "ALL" sends no status. */
export const FACILITY_FILTERS = ["ALL", "ACTIVE", "INACTIVE"] as const;

export const FACILITIES_CONFIG = {
  title: "Facilities",
  newFacility: "New facility",
  loading: "Loading facilities…",
  empty: "No facilities yet. Create the first one.",
  emptyFiltered: "No facilities match this filter.",
  filterLabel: "Facility status",
  filters: { ALL: "All", ACTIVE: "Active", INACTIVE: "Suspended" },
  filterCount: "{label} ({count})",
  table: {
    caption: "Facilities",
    name: "Facility",
    contact: "Contact",
    staff: "Staff",
    status: "Status",
    actions: "Actions",
  },
  staffSummary: "{admins} admin · {doctors} doctors · {frontDesk} front desk",
  openStaff: "Open staff of {name}",
  edit: "Edit",
  editLabel: "Edit {name}",
  suspend: "Suspend",
  restore: "Restore",
  form: {
    createTitle: "New facility",
    editTitle: "Edit {name}",
    facilitySection: "Facility",
    adminSection: "First admin",
    name: { label: "Name", placeholder: "Sunrise Hospital", max: 150 },
    type: { label: "Type" },
    address: { label: "Address", placeholder: "MG Road, Bengaluru", max: 255 },
    phone: { label: "Phone", placeholder: "0801234567", max: 15 },
    adminPhone: { label: "Admin's login phone" },
    adminName: { label: "Admin's name", placeholder: "Dr Kiran Rao", max: 100 },
    adminIsDoctor: "The admin is also a doctor here (a clinic run by its doctor)",
    create: "Create facility",
    creating: "Creating…",
    save: "Save changes",
    saving: "Saving…",
  },
  confirmSuspend: {
    title: "Suspend {name}?",
    body: "Every admin, doctor and front desk member at this facility loses access at once. You can restore it later.",
    confirm: "Suspend facility",
    busy: "Suspending…",
  },
  toasts: {
    create: "{name} created",
    update: "{name} saved",
    suspend: "{name} suspended",
    restore: "{name} restored",
  },
  errors: {
    ...ADMIN_ERRORS,
    default: "Something went wrong with the facilities. Please try again.",
    EMPTY_UPDATE: "Change at least one detail before saving.",
    VALIDATION_ERROR: "The facility needs a name.",
    FACILITY_NOT_FOUND: "This facility no longer exists. Reload the page.",
    HTTP_400: "Some details aren't valid: check the name (up to 150 characters), address (255) and phone (15).",
  },
} as const;
