import { createReducer } from "@/utils/store.utils";
import { fetchProfile, resetProfile, saveProfile, setPresence, signOut } from "./profile.actions";
import type { ProfileState } from "./profile.types";

const initialState: ProfileState = {
  data: null,
  status: "idle",
  error: null,
  saveStatus: "idle",
  saveError: null,
  signOutStatus: "idle",
};

export const profileReducer = createReducer(initialState, (on) => [
  on(resetProfile, () => initialState),
  on(fetchProfile.request, (state) => ({ ...state, status: "loading", error: null })),
  on(fetchProfile.success, (state, data) => ({ ...state, status: "succeeded", data })),
  on(fetchProfile.failure, (state, error) => ({ ...state, status: "failed", error })),
  on(saveProfile.request, (state) => ({ ...state, saveStatus: "loading", saveError: null })),
  // A saved profile is also the current one.
  on(saveProfile.success, (state, data) => ({ ...state, data, status: "succeeded", saveStatus: "succeeded" })),
  on(saveProfile.failure, (state, error) => ({ ...state, saveStatus: "failed", saveError: error })),
  on(setPresence.success, (state, currentStatus) => ({
    ...state,
    data: state.data ? { ...state.data, currentStatus } : null,
  })),
  on(signOut.request, (state) => ({ ...state, signOutStatus: "loading" })),
  on(signOut.success, () => ({ ...initialState, signOutStatus: "succeeded" })),
  on(signOut.failure, () => ({ ...initialState, signOutStatus: "succeeded" })),
]);
