import { createAsyncState, createReducer } from "@/utils/store.utils";
import {
  createDateChange,
  deleteDateChange,
  dismissHoursChange,
  fetchDateChanges,
  fetchWeek,
  saveWeek,
} from "./doctor-hours.actions";
import type { DoctorHoursState, HoursChange } from "./doctor-hours.types";

const initialState: DoctorHoursState = {
  staffId: null,
  availability: createAsyncState([]),
  overrides: createAsyncState([]),
  save: { change: null, status: "idle", error: null },
};

const saving = (change: HoursChange) => (s: DoctorHoursState): DoctorHoursState => ({
  ...s,
  save: { change, status: "loading", error: null },
});
const saved = (change: HoursChange): DoctorHoursState["save"] => ({ change, status: "succeeded", error: null });
const failed = (s: DoctorHoursState, error: string): DoctorHoursState => ({ ...s, save: { ...s.save, status: "failed", error } });

export const doctorHoursReducer = createReducer(initialState, (on) => [

  // A new doctor clears the previous one's hours, so they never show under the wrong name.
  on(fetchWeek.request, (s, staffId) => ({
    ...s,
    staffId,
    availability: { data: s.staffId === staffId ? s.availability.data : [], status: "loading", error: null },
  })),
  on(fetchWeek.success, (s, data) => ({ ...s, availability: { data, status: "succeeded", error: null } })),
  on(fetchWeek.failure, (s, error) => ({ ...s, availability: { ...s.availability, status: "failed", error } })),
  on(fetchDateChanges.request, (s, { staffId }) => ({
    ...s,
    overrides: { data: s.staffId === staffId ? s.overrides.data : [], status: "loading", error: null },
  })),
  on(fetchDateChanges.success, (s, data) => ({ ...s, overrides: { data, status: "succeeded", error: null } })),
  on(fetchDateChanges.failure, (s, error) => ({ ...s, overrides: { ...s.overrides, status: "failed", error } })),

  on(saveWeek.request, saving("week")),
  on(saveWeek.success, (s, data) => ({ ...s, availability: { data, status: "succeeded", error: null }, save: saved("week") })),
  on(saveWeek.failure, failed),
  on(createDateChange.request, saving("overrideSaved")),
  on(createDateChange.success, (s, created) => ({
    ...s,
    overrides: { ...s.overrides, data: [...s.overrides.data, created].sort((a, b) => a.overrideDate.localeCompare(b.overrideDate)) },
    save: saved("overrideSaved"),
  })),
  on(createDateChange.failure, failed),
  on(deleteDateChange.request, saving("overrideDeleted")),
  on(deleteDateChange.success, (s, overrideId) => ({
    ...s,
    overrides: { ...s.overrides, data: s.overrides.data.filter((o) => o.overrideId !== overrideId) },
    save: saved("overrideDeleted"),
  })),
  on(deleteDateChange.failure, failed),
  on(dismissHoursChange, (s) => ({ ...s, save: { ...s.save, change: null, status: "idle" } })),
]);
