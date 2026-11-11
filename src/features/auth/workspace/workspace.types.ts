import type { STAFF_TYPES, WORKSPACE_IDS } from "@/config/auth/workspace.config";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type StaffType = (typeof STAFF_TYPES)[number];
export type WorkspaceId = (typeof WORKSPACE_IDS)[number];

/** One entry of GET /api/facilities/mine: a role the caller holds at one facility. */
export type FacilityMembership = {
  facilityId: string;
  facilityName: string;
  facilityStatus: "ACTIVE" | "INACTIVE";
  staffId: string;
  staffType: StaffType;
};

/** GET /api/platform/me (front-desk contract §15.1). */
export type PlatformMe = { userId: string; phone: string; fullName: string | null; platformAdmin: boolean };

/** Everything the account may open: its facility roles, and the console when it is a super admin. */
export type WorkspaceAccess = { memberships: FacilityMembership[]; platformAdmin: boolean };

export type WorkspaceState = {
  access: AsyncState<WorkspaceAccess | null>;
  signOutStatus: AsyncStatus;
};

/** One choice on the workspace chooser. */
export type WorkspaceOption = {
  /** Unique per choice: the staff profile id, or the workspace id for the console. */
  key: string;
  workspace: WorkspaceId;
  /** Null for the console, which belongs to no facility. */
  membership: FacilityMembership | null;
  title: string;
  /** "Front desk · Sunrise Hospital" */
  detail: string;
  description: string;
  isSuspended: boolean;
  isCurrent: boolean;
};

export type SignInOutcome =
  | { kind: "notEnrolled" }
  | { kind: "suspended" }
  | { kind: "single"; option: WorkspaceOption }
  | { kind: "choose" };
