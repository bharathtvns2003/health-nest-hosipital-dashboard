import { ADMIN_COMMON } from "@/config/admin/common.config";
import { isValidPhone, toE164 } from "@/utils/phone.utils";
import { FACILITY_STAFF_CONFIG } from "@/config/admin/facility-staff.config";
import { fillTemplate } from "@/utils/string.utils";
import type {
  AddStaffBody,
  Department,
  StaffDraft,
  StaffDraftProblems,
  StaffNotice,
  StaffProfile,
  StaffRow,
  UpdateStaffBody,
} from "./facility-staff.types";

const { form } = FACILITY_STAFF_CONFIG;
const FEE_PATTERN = /^\d+(\.\d{1,2})?$/;
const WHOLE_PATTERN = /^\d+$/;

export function toDepartmentNames(departments: Department[]): Record<string, string> {
  return Object.fromEntries(departments.map((d) => [d.code, d.name]));
}

/** "Cardiology · Interventional cardiology · Room 12 · ₹600 · 15 min slots", or the empty mark. */
function toDetails(profile: StaffProfile, departmentNames: Record<string, string>): string {
  const parts = [
    profile.department ? (departmentNames[profile.department] ?? profile.department) : null,
    profile.specialty,
    profile.roomNumber ? fillTemplate(FACILITY_STAFF_CONFIG.room, { room: profile.roomNumber }) : null,
    profile.consultationFee !== null ? fillTemplate(FACILITY_STAFF_CONFIG.fee, { amount: profile.consultationFee }) : null,
    profile.slotDurationMinutes !== null
      ? fillTemplate(FACILITY_STAFF_CONFIG.slot, { minutes: profile.slotDurationMinutes })
      : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : ADMIN_COMMON.empty;
}

export function toStaffRow(profile: StaffProfile, departmentNames: Record<string, string>): StaffRow {
  const status = ADMIN_COMMON.staffStatuses[profile.status];
  return {
    staffId: profile.staffId,
    name: profile.fullName,
    roleLabel: ADMIN_COMMON.staffTypes[profile.staffType],
    phone: profile.phone ?? ADMIN_COMMON.empty,
    details: toDetails(profile, departmentNames),
    statusLabel: status.label,
    statusTone: status.tone,
    isRemoved: profile.status === "INACTIVE",
    profile,
  };
}

export const emptyStaffDraft: StaffDraft = {
  staffType: "DOCTOR",
  phone: "",
  contactPhone: "",
  fullName: "",
  department: "",
  specialty: "",
  consultationFee: "",
  roomNumber: "",
  slotDurationMinutes: "",
};

export function toStaffDraft(profile: StaffProfile): StaffDraft {
  return {
    ...emptyStaffDraft,
    staffType: profile.staffType,
    contactPhone: profile.phone ?? "",
    fullName: profile.fullName,
    department: profile.department ?? "",
    specialty: profile.specialty ?? "",
    consultationFee: profile.consultationFee !== null ? String(profile.consultationFee) : "",
    roomNumber: profile.roomNumber ?? "",
    slotDurationMinutes: profile.slotDurationMinutes !== null ? String(profile.slotDurationMinutes) : "",
  };
}

const toFee = (value: string) => (FEE_PATTERN.test(value.trim()) ? Number(value.trim()) : null);

function toSlot(value: string): number | null {
  const minutes = WHOLE_PATTERN.test(value.trim()) ? Number(value.trim()) : null;
  return minutes !== null && minutes >= form.slotDurationMinutes.min && minutes <= form.slotDurationMinutes.max
    ? minutes
    : null;
}

/** What to show under the fields; an empty optional field is fine. */
export function toDraftProblems(draft: StaffDraft): StaffDraftProblems {
  return {
    phone: draft.phone && !isValidPhone(draft.phone) ? ADMIN_COMMON.phone.invalid : null,
    consultationFee: draft.consultationFee.trim() && toFee(draft.consultationFee) === null ? form.feeInvalid : null,
    slotDurationMinutes:
      draft.slotDurationMinutes.trim() && toSlot(draft.slotDurationMinutes) === null ? form.slotInvalid : null,
  };
}

const hasProblem = (problems: StaffDraftProblems) => Object.values(problems).some((p) => p !== null);

/** Doctor-only fields typed, as the API takes them; empty ones are left out. */
function toDoctorFields(draft: StaffDraft) {
  const specialty = draft.specialty.trim();
  const roomNumber = draft.roomNumber.trim();
  const fee = toFee(draft.consultationFee);
  const slot = toSlot(draft.slotDurationMinutes);
  return {
    ...(draft.department && { department: draft.department }),
    ...(specialty && { specialty }),
    ...(fee !== null && { consultationFee: fee }),
    ...(roomNumber && { roomNumber }),
    ...(slot !== null && { slotDurationMinutes: slot }),
  };
}

/** The add body (§15.9), or null while a required field is missing or a value is wrong. */
export function toAddBody(draft: StaffDraft): AddStaffBody | null {
  const fullName = draft.fullName.trim();
  if (!fullName || fullName.length > form.fullName.max || !isValidPhone(draft.phone)) return null;
  if (hasProblem(toDraftProblems(draft))) return null;
  return {
    staffType: draft.staffType,
    phone: toE164(draft.phone),
    fullName,
    ...(draft.staffType === "DOCTOR" && toDoctorFields(draft)),
  };
}

/**
 * Only what changed (§15.10). A cleared text field is sent as "" to clear it; a department, fee
 * or slot length can be changed but not cleared. Null when nothing changed or a value is wrong.
 */
export function toUpdateBody(draft: StaffDraft, profile: StaffProfile): UpdateStaffBody | null {
  const fullName = draft.fullName.trim();
  if (!fullName || fullName.length > form.fullName.max || hasProblem(toDraftProblems(draft))) return null;
  const contactPhone = draft.contactPhone.trim();
  const body: UpdateStaffBody = {
    ...(fullName !== profile.fullName && { fullName }),
    ...(contactPhone !== (profile.phone ?? "") && { phone: contactPhone }),
  };
  if (profile.staffType === "DOCTOR") {
    const specialty = draft.specialty.trim();
    const roomNumber = draft.roomNumber.trim();
    const fee = toFee(draft.consultationFee);
    const slot = toSlot(draft.slotDurationMinutes);
    if (draft.department && draft.department !== profile.department) body.department = draft.department;
    if (specialty !== (profile.specialty ?? "")) body.specialty = specialty;
    if (roomNumber !== (profile.roomNumber ?? "")) body.roomNumber = roomNumber;
    if (fee !== null && fee !== profile.consultationFee) body.consultationFee = fee;
    if (slot !== null && slot !== profile.slotDurationMinutes) body.slotDurationMinutes = slot;
  }
  return Object.keys(body).length > 0 ? body : null;
}

export function toToastMessage(notice: StaffNotice | null): string {
  return notice ? fillTemplate(FACILITY_STAFF_CONFIG.toasts[notice.change], { name: notice.name }) : "";
}
