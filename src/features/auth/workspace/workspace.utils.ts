import { STAFF_TYPES, WORKSPACE_CONFIG } from "@/config/auth/workspace.config";
import type { StoredSession } from "@/utils/session.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { FacilityMembership, SignInOutcome, WorkspaceAccess, WorkspaceOption } from "./workspace.types";

const rank = (m: FacilityMembership) => STAFF_TYPES.indexOf(m.staffType);

/** Every choice the account has: its roles, highest first then by facility, and the console last. */
export function toWorkspaceOptions(access: WorkspaceAccess | null, current: StoredSession | null): WorkspaceOption[] {
  if (!access) return [];
  const { workspaces, staffWorkspace, roles, labels } = WORKSPACE_CONFIG;
  const staff = [...access.memberships]
    .sort((a, b) => rank(a) - rank(b) || a.facilityName.localeCompare(b.facilityName))
    .map((m): WorkspaceOption => {
      const workspace = staffWorkspace[m.staffType];
      return {
        key: m.staffId,
        workspace,
        membership: m,
        title: workspaces[workspace].label,
        detail: fillTemplate(labels.roleAt, { role: roles[m.staffType], facility: m.facilityName }),
        description: m.facilityStatus === "INACTIVE" ? labels.suspended : workspaces[workspace].description,
        isSuspended: m.facilityStatus === "INACTIVE",
        isCurrent: current?.staffId === m.staffId,
      };
    });
  if (!access.platformAdmin) return staff;
  const console: WorkspaceOption = {
    key: "console",
    workspace: "console",
    membership: null,
    title: workspaces.console.label,
    detail: workspaces.console.label,
    description: workspaces.console.description,
    isSuspended: false,
    isCurrent: false,
  };
  return [...staff, console];
}

/**
 * What happens once the account's workspaces are known: the only one that can open opens by
 * itself (a suspended facility is no choice); several are offered; none is explained.
 */
export function toSignInOutcome(access: WorkspaceAccess): SignInOutcome {
  const options = toWorkspaceOptions(access, null);
  const open = options.filter((o) => !o.isSuspended);
  if (options.length === 0) return { kind: "notEnrolled" };
  if (open.length === 0) return { kind: "suspended" };
  if (open.length === 1) return { kind: "single", option: open[0] };
  return { kind: "choose" };
}

/** The session a facility role works under; `canSwitch` when the account has other workspaces. */
export function toStoredSession(membership: FacilityMembership, canSwitch: boolean): StoredSession {
  return {
    staffId: membership.staffId,
    staffType: membership.staffType,
    facilityId: membership.facilityId,
    facilityName: membership.facilityName,
    canSwitch,
  };
}
