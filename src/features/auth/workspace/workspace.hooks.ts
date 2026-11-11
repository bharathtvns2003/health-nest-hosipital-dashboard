import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { WORKSPACE_CONFIG } from "@/config/auth/workspace.config";
import { useProfileReset } from "@/features/doctor/profile/profile.hooks";
import { useStoredSession } from "@/hooks/session.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { setStoredSession } from "@/utils/session.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fetchWorkspaces, signOut } from "./workspace.actions";
import type { WorkspaceAccess, WorkspaceOption } from "./workspace.types";
import { toSignInOutcome, toStoredSession, toWorkspaceOptions } from "./workspace.utils";

/**
 * Opens a workspace: a facility role becomes the session (every later request names its
 * facility); the console needs none. Returns the page to go to. `isSwitch` skips the splash.
 */
export function useEnterWorkspace() {
  const resetProfile = useProfileReset();
  return useCallback(
    (option: WorkspaceOption, canSwitch: boolean, isSwitch: boolean): string => {
      if (option.membership) {
        setStoredSession(toStoredSession(option.membership, canSwitch));
        // A cached profile belongs to the previous role or facility.
        resetProfile();
      }
      const workspace = WORKSPACE_CONFIG.workspaces[option.workspace];
      return isSwitch ? workspace.reopen : workspace.home;
    },
    [resetProfile],
  );
}

/** What sign-in does once it knows the account's workspaces (null until then). */
export function useSignInOutcome(access: WorkspaceAccess | null) {
  return useMemo(() => (access ? toSignInOutcome(access) : null), [access]);
}

/** The workspace chooser page. */
export function useWorkspacePicker() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const enter = useEnterWorkspace();
  const session = useStoredSession();
  const { data, status, error } = useAppSelector((state) => state.workspace.access);
  const [openingKey, setOpeningKey] = useState<string | null>(null);

  useEffect(() => {
    dispatch(fetchWorkspaces.request());
  }, [dispatch]);

  const options = useMemo(() => toWorkspaceOptions(data, session), [data, session]);
  // Nothing to choose: someone sent here (a guard, a bookmark) with one workspace goes straight in.
  const outcome = useSignInOutcome(status === "succeeded" ? data : null);
  const only = outcome?.kind === "single" ? outcome.option : null;
  useEffect(() => {
    if (only) router.replace(enter(only, false, session !== null));
  }, [only, enter, router, session]);

  return {
    // While the only workspace opens, the page keeps saying it is loading instead of listing it.
    isLoading: status === "idle" || status === "loading" || only !== null,
    isEmpty: status === "succeeded" && options.length === 0,
    error: toErrorMessage(error, WORKSPACE_CONFIG.errors),
    options: only ? [] : options,
    openingKey,
    backHref: AUTH_ROUTES.signIn,
    onChoose: (option: WorkspaceOption) => {
      if (option.isSuspended) return;
      setOpeningKey(option.key);
      router.replace(enter(option, options.length > 1, session !== null));
    },
  };
}

/** Sign-out for any workspace; goes to sign-in once the session is gone. */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const status = useAppSelector((state) => state.workspace.signOutStatus);
  const [isSigningOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (isSigningOut && status === "succeeded") router.replace(AUTH_ROUTES.signIn);
  }, [isSigningOut, status, router]);

  return {
    isSigningOut,
    onSignOut: () => {
      setSigningOut(true);
      dispatch(signOut.request());
    },
  };
}

/** The sidebar's session card: where and as what this session works, the switch, and sign-out. */
export function useSessionCard() {
  const session = useStoredSession();
  const { isSigningOut, onSignOut } = useSignOut();
  return {
    facilityName: session?.facilityName ?? null,
    roleLabel: session ? WORKSPACE_CONFIG.roles[session.staffType] : null,
    canSwitch: session?.canSwitch ?? false,
    switchHref: AUTH_ROUTES.workspace,
    isSigningOut,
    onSignOut,
  };
}
