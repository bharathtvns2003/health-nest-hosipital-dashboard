/** One entry of GET /api/facilities/mine: a role the caller holds at one facility. */
export type FacilityMembership = {
  facilityId: string;
  facilityName: string;
  facilityStatus: "ACTIVE" | "INACTIVE";
  staffId: string;
  staffType: "DOCTOR" | "FACILITY_ADMIN" | "FRONT_DESK";
};

export type FacilityRow = FacilityMembership & {
  isSuspended: boolean;
  isCurrent: boolean;
  note: string;
};
