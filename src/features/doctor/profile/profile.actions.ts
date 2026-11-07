import { createAction, createAsyncActions } from "@/utils/store.utils";
import type { PresenceStatus, ProfileUpdate, StaffProfile } from "./profile.types";

export const fetchProfile = createAsyncActions<void, StaffProfile>("doctor/profile/fetch");

export const saveProfile = createAsyncActions<{ staffId: string; update: ProfileUpdate }, StaffProfile>(
  "doctor/profile/save",
);

export const setPresence = createAsyncActions<{ staffId: string; status: PresenceStatus }, PresenceStatus>(
  "doctor/profile/setPresence",
);

export const signOut = createAsyncActions<void, void>("doctor/profile/signOut");

/** Forget the loaded profile (a new sign-in, or a facility switch). */
export const resetProfile = createAction("doctor/profile/reset");
