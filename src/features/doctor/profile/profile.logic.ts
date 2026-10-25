import { useCallback, useEffect } from "react";
import { takeLatest } from "redux-saga/effects";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { apiClient } from "@/utils/api.utils";
import {
  type AsyncStatus,
  createApiSaga,
  createAsyncActions,
  createReducer,
} from "@/utils/store.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/** The signed-in doctor, as the API sends it. */
export type DoctorProfile = {
  name: string;
  specialty: string;
  phone?: string;
  registrationNo: string;
  facility: string;
};

/** What sign-in saves. */
export type ProfileUpdate = Pick<DoctorProfile, "name" | "specialty" | "phone">;

export type ProfileState = {
  data: DoctorProfile | null;
  status: AsyncStatus;
  error: string | null;
  saveStatus: AsyncStatus;
  saveError: string | null;
};

/* ------------------------------------------------------------------ */
/* Actions, reducer, saga                                              */
/* ------------------------------------------------------------------ */

export const fetchProfile = createAsyncActions<void, DoctorProfile>("doctor/profile/fetch");
export const saveProfile = createAsyncActions<ProfileUpdate, DoctorProfile>("doctor/profile/save");

const initialState: ProfileState = {
  data: null,
  status: "idle",
  error: null,
  saveStatus: "idle",
  saveError: null,
};

export const profileReducer = createReducer(initialState, (on) => [
  on(fetchProfile.request, (state) => ({ ...state, status: "loading", error: null })),
  on(fetchProfile.success, (state, data) => ({ ...state, status: "succeeded", data })),
  on(fetchProfile.failure, (state, error) => ({ ...state, status: "failed", error })),
  on(saveProfile.request, (state) => ({ ...state, saveStatus: "loading", saveError: null })),
  // A saved profile is also the current one.
  on(saveProfile.success, (state, data) => ({
    ...state,
    data,
    status: "succeeded",
    saveStatus: "succeeded",
  })),
  on(saveProfile.failure, (state, error) => ({ ...state, saveStatus: "failed", saveError: error })),
]);

export function* profileSaga() {
  yield takeLatest(
    fetchProfile.request.type,
    createApiSaga(fetchProfile, () => apiClient.get<DoctorProfile>(DOCTOR_ENDPOINTS.profile)),
  );
  yield takeLatest(
    saveProfile.request.type,
    createApiSaga(saveProfile, (update) =>
      apiClient.put<DoctorProfile>(DOCTOR_ENDPOINTS.profile, update),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/** The signed-in doctor; loads it once for the whole app. */
export function useDoctorProfile() {
  const dispatch = useAppDispatch();
  const { data, status } = useAppSelector((state) => state.profile);

  useEffect(() => {
    if (status === "idle") dispatch(fetchProfile.request());
  }, [dispatch, status]);

  return { profile: data, isLoading: data === null && status !== "failed" };
}

/** Saves the profile (sign-in) and reports how the save is going. */
export function useProfileSave() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.profile.saveStatus);
  const save = useCallback(
    (update: ProfileUpdate) => dispatch(saveProfile.request(update)),
    [dispatch],
  );
  return { status, save };
}
