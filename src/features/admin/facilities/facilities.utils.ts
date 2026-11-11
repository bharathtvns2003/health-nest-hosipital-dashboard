import { ADMIN_COMMON } from "@/config/admin/common.config";
import { isValidPhone, toE164 } from "@/utils/phone.utils";
import { FACILITIES_CONFIG, FACILITY_FILTERS } from "@/config/admin/facilities.config";
import { ADMIN_ROUTES } from "@/config/admin/routes.config";
import { joinPath } from "@/utils/path.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  CreateFacilityRequest,
  Facility,
  FacilityDraft,
  FacilityFilter,
  FacilityFilterOption,
  FacilityNotice,
  FacilityOption,
  FacilityRow,
  UpdateFacilityBody,
} from "./facilities.types";

const { form } = FACILITIES_CONFIG;

export function toFacilityRow(facility: Facility): FacilityRow {
  const status = ADMIN_COMMON.facilityStatuses[facility.status];
  const contact = [facility.address, facility.phone].filter(Boolean).join(" · ");
  return {
    facilityId: facility.facilityId,
    name: facility.name,
    typeLabel: ADMIN_COMMON.facilityTypes[facility.type],
    contact: contact || ADMIN_COMMON.empty,
    staffSummary: fillTemplate(FACILITIES_CONFIG.staffSummary, facility.staff),
    statusLabel: status.label,
    statusTone: status.tone,
    isActive: facility.status === "ACTIVE",
    href: joinPath(ADMIN_ROUTES.facility, facility.facilityId),
    facility,
  };
}

export function filterFacilities(facilities: Facility[], filter: FacilityFilter): Facility[] {
  return filter === "ALL" ? facilities : facilities.filter((f) => f.status === filter);
}

/** "All (4)", "Active (3)", "Suspended (1)". */
export function toFilterOptions(facilities: Facility[], active: FacilityFilter): FacilityFilterOption[] {
  return FACILITY_FILTERS.map((id) => ({
    id,
    label: fillTemplate(FACILITIES_CONFIG.filterCount, {
      label: FACILITIES_CONFIG.filters[id],
      count: filterFacilities(facilities, id).length,
    }),
    isActive: id === active,
  }));
}

export function toFacilityOptions(facilities: Facility[]): FacilityOption[] {
  return facilities.map((f) => ({ id: f.facilityId, name: f.name }));
}

export const emptyFacilityDraft: FacilityDraft = {
  name: "",
  type: "CLINIC",
  address: "",
  phone: "",
  adminPhone: "",
  adminName: "",
  adminIsDoctor: false,
};

export function toFacilityDraft(facility: Facility): FacilityDraft {
  return {
    ...emptyFacilityDraft,
    name: facility.name,
    type: facility.type,
    address: facility.address ?? "",
    phone: facility.phone ?? "",
  };
}



/** The create body, or null while a required field is missing or too long (§15.6). */
export function toCreateRequest(draft: FacilityDraft): CreateFacilityRequest | null {
  const name = draft.name.trim();
  const adminName = draft.adminName.trim();
  const address = draft.address.trim();
  const phone = draft.phone.trim();
  if (!name || name.length > form.name.max || !adminName || adminName.length > form.adminName.max) return null;
  if (address.length > form.address.max || phone.length > form.phone.max) return null;
  if (!isValidPhone(draft.adminPhone)) return null;
  return {
    name,
    type: draft.type,
    ...(address && { address }),
    ...(phone && { phone }),
    adminPhone: toE164(draft.adminPhone),
    adminName,
    adminIsDoctor: draft.adminIsDoctor,
  };
}

/**
 * Only the details that changed (§15.7): an empty address or phone clears it. Null when nothing
 * changed or the name is blank or a field is too long.
 */
export function toUpdateBody(draft: FacilityDraft, facility: Facility): UpdateFacilityBody | null {
  const name = draft.name.trim();
  const address = draft.address.trim();
  const phone = draft.phone.trim();
  if (!name || name.length > form.name.max || address.length > form.address.max || phone.length > form.phone.max) {
    return null;
  }
  const body: UpdateFacilityBody = {
    ...(name !== facility.name && { name }),
    ...(address !== (facility.address ?? "") && { address }),
    ...(phone !== (facility.phone ?? "") && { phone }),
  };
  return Object.keys(body).length > 0 ? body : null;
}

export function toToastMessage(notice: FacilityNotice | null): string {
  return notice ? fillTemplate(FACILITIES_CONFIG.toasts[notice.change], { name: notice.name }) : "";
}
