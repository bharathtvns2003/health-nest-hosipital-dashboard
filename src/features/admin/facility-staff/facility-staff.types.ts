import type { ADMIN_STAFF_TYPES, STAFF_PROFILE_STATUSES } from "@/config/admin/common.config";
import type { PILL_TONES } from "@/config/ui.config";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type StaffType = (typeof ADMIN_STAFF_TYPES)[number];
export type StaffProfileStatus = (typeof STAFF_PROFILE_STATUSES)[number];
type PillTone = (typeof PILL_TONES)[number];

/* ---- API (front-desk-api-contract.md §15.8–15.11, §4.1) ---- */

/** One entry of GET /api/departments. */
export type Department = { code: string; name: string };

/** A staff profile, as §15.8 lists it and §15.9/§15.10 answer. `consultationFee` is in rupees. */
export type StaffProfile = {
  staffId: string;
  userId: string;
  facilityId: string;
  staffType: StaffType;
  fullName: string;
  specialty: string | null;
  registrationNo: string | null;
  qualification: string | null;
  experienceYears: number | null;
  consultationFee: number | null;
  roomNumber: string | null;
  phone: string | null;
  email: string | null;
  languages: string | null;
  slotDurationMinutes: number | null;
  vitalsTemplate: string | null;
  status: StaffProfileStatus;
  currentStatus: string | null;
  department: string | null;
};

/** POST …/facilities/{facilityId}/staff (§15.9). `phone` is the E.164 login phone. */
export type AddStaffBody = {
  staffType: StaffType;
  phone: string;
  fullName: string;
  department?: string;
  specialty?: string;
  consultationFee?: number;
  roomNumber?: string;
  slotDurationMinutes?: number;
};

/** PATCH …/staff/{staffId} (§15.10): only the fields to change. `phone` is the contact phone. */
export type UpdateStaffBody = {
  fullName?: string;
  phone?: string;
  department?: string;
  specialty?: string;
  consultationFee?: number;
  roomNumber?: string;
  slotDurationMinutes?: number;
};

/* ---- Action payloads and state ---- */

export type StaffChange = "add" | "update" | "remove";

export type AddStaffRequest = { facilityId: string; body: AddStaffBody };
export type UpdateStaffRequest = { facilityId: string; staffId: string; body: UpdateStaffBody };
export type RemoveStaffRequest = { facilityId: string; staffId: string };

export type StaffNotice = { change: StaffChange; name: string };

export type FacilityStaffState = {
  /** The facility `list` belongs to; another facility's list is ignored while the new one loads. */
  facilityId: string | null;
  list: AsyncState<StaffProfile[]>;
  departments: AsyncState<Department[]>;
  save: { change: StaffChange | null; status: AsyncStatus; error: string | null };
  notice: StaffNotice | null;
};

/* ---- View types ---- */

export type StaffRow = {
  staffId: string;
  name: string;
  roleLabel: string;
  phone: string;
  /** "Cardiology · Interventional cardiology · Room 12 · ₹600 · 15 min slots" */
  details: string;
  statusLabel: string;
  statusTone: PillTone;
  isRemoved: boolean;
  profile: StaffProfile;
};

/** The add/edit form, as typed. `phone` is the 10-digit login phone (add only). */
export type StaffDraft = {
  staffType: StaffType;
  phone: string;
  contactPhone: string;
  fullName: string;
  department: string;
  specialty: string;
  consultationFee: string;
  roomNumber: string;
  slotDurationMinutes: string;
};

/** Problems shown under the fields, null when the value is fine (or empty). */
export type StaffDraftProblems = { phone: string | null; consultationFee: string | null; slotDurationMinutes: string | null };

export type StaffDialog = { kind: "add" } | { kind: "edit"; profile: StaffProfile } | { kind: "remove"; profile: StaffProfile };
