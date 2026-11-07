import { FACILITY_CONFIG } from "@/config/doctor/facility.config";
import type { FacilityMembership, FacilityRow } from "./facility.types";

/** The doctor app only acts through DOCTOR profiles; admin and front-desk roles are other modules. */
export function doctorMemberships(all: FacilityMembership[]): FacilityMembership[] {
  return all.filter((m) => m.staffType === "DOCTOR");
}

export function toFacilityRow(m: FacilityMembership, currentFacilityId: string | null): FacilityRow {
  const { labels } = FACILITY_CONFIG;
  const isSuspended = m.facilityStatus === "INACTIVE";
  const isCurrent = m.facilityId === currentFacilityId;
  return {
    ...m,
    isSuspended,
    isCurrent,
    note: isSuspended ? labels.suspended : isCurrent ? labels.current : labels.doctor,
  };
}
