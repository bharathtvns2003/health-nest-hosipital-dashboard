import type { PILL_TONES } from "@/config/ui.config";
import type { FACILITY_STATUSES, FACILITY_TYPES } from "@/config/admin/common.config";
import type { FACILITY_FILTERS } from "@/config/admin/facilities.config";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type FacilityType = (typeof FACILITY_TYPES)[number];
export type FacilityStatus = (typeof FACILITY_STATUSES)[number];
export type FacilityFilter = (typeof FACILITY_FILTERS)[number];
type PillTone = (typeof PILL_TONES)[number];

/* ---- API (front-desk-api-contract.md §15.5–15.7) ---- */

/** One entry of GET /api/platform/facilities; also what POST and PATCH answer with. */
export type Facility = {
  facilityId: string;
  name: string;
  type: FacilityType;
  address: string | null;
  phone: string | null;
  status: FacilityStatus;
  /** Current roles only; removed ones are not counted. */
  staff: { admins: number; doctors: number; frontDesk: number };
};

/** POST /api/platform/facilities (§15.6). `adminPhone` is E.164. */
export type CreateFacilityRequest = {
  name: string;
  type: FacilityType;
  address?: string;
  phone?: string;
  adminPhone: string;
  adminName: string;
  adminIsDoctor?: boolean;
};

/** PATCH /api/platform/facilities/{facilityId} (§15.7): at least one field; "" clears address or phone. */
export type UpdateFacilityBody = {
  name?: string;
  address?: string;
  phone?: string;
  status?: FacilityStatus;
};

/* ---- Action payloads and state ---- */

/** What a save did, for the toast: a PATCH with `status` is a suspend or a restore. */
export type FacilityChange = "create" | "update" | "suspend" | "restore";

export type UpdateFacilityRequest = { facilityId: string; change: Exclude<FacilityChange, "create">; body: UpdateFacilityBody };

export type FacilityNotice = { change: FacilityChange; name: string };

export type FacilitiesState = {
  list: AsyncState<Facility[]>;
  save: { change: FacilityChange | null; status: AsyncStatus; error: string | null };
  notice: FacilityNotice | null;
};

/* ---- View types ---- */

export type FacilityRow = {
  facilityId: string;
  name: string;
  typeLabel: string;
  /** "MG Road · 0801234567", or the empty mark. */
  contact: string;
  /** "1 admin · 2 doctors · 1 front desk" */
  staffSummary: string;
  statusLabel: string;
  statusTone: PillTone;
  isActive: boolean;
  /** The staff page. */
  href: string;
  facility: Facility;
};

export type FacilityFilterOption = { id: FacilityFilter; label: string; isActive: boolean };

/** The create/edit form, as typed. `adminPhone` is the 10 digits. */
export type FacilityDraft = {
  name: string;
  type: FacilityType;
  address: string;
  phone: string;
  adminPhone: string;
  adminName: string;
  adminIsDoctor: boolean;
};

/** Which dialog is open: the create form, the edit form, or the suspend confirmation. */
export type FacilityDialog =
  | { kind: "create" }
  | { kind: "edit"; facility: Facility }
  | { kind: "suspend"; facility: Facility };

/** For other pages' pickers and titles (audit filter, staff page). */
export type FacilityOption = { id: string; name: string };
