import { useCallback, useEffect } from "react";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { useSignOut } from "@/features/auth/workspace/workspace.hooks";
import { useStoredSession } from "@/hooks/session.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { fetchProfile, resetProfile, saveProfile, setPresence } from "./profile.actions";
import type { PresenceStatus, ProfileUpdate } from "./profile.types";

/** The signed-in doctor; loads it once for the whole app. */
export function useDoctorProfile() {
  const dispatch = useAppDispatch();
  const { data, status } = useAppSelector((state) => state.profile);

  useEffect(() => {
    if (status === "idle") dispatch(fetchProfile.request());
  }, [dispatch, status]);

  return { profile: data, isLoading: data === null && status !== "failed" };
}

/** Saves the profile (settings page) and reports how the save is going. */
export function useProfileSave() {
  const dispatch = useAppDispatch();
  const { saveStatus, saveError } = useAppSelector((state) => state.profile);
  const save = useCallback(
    (staffId: string, update: ProfileUpdate) => dispatch(saveProfile.request({ staffId, update })),
    [dispatch],
  );
  return { status: saveStatus, error: saveError, save };
}

/** Drops the loaded profile so the next useDoctorProfile() fetches it again (sign-in, facility switch). */
export function useProfileReset() {
  const dispatch = useAppDispatch();
  return useCallback(() => dispatch(resetProfile()), [dispatch]);
}

/** The sidebar card: who is signed in, where, their presence, and sign-out. */
export function useProfileCard() {
  const dispatch = useAppDispatch();
  const { profile } = useDoctorProfile();
  const session = useStoredSession();
  const { isSigningOut, onSignOut } = useSignOut();

  return {
    profile,
    facilityName: session?.facilityName ?? null,
    canSwitchFacility: session?.canSwitch ?? false,
    switchFacilityHref: AUTH_ROUTES.workspace,
    isSigningOut,
    onPresenceChange: (status: PresenceStatus) => {
      if (profile) dispatch(setPresence.request({ staffId: profile.staffId, status }));
    },
    onSignOut,
  };
}
