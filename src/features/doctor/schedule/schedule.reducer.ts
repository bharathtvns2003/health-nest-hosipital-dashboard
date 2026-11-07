import { createAsyncState, createReducer } from "@/utils/store.utils";
import {
  blockSlots,
  createOverride,
  deleteOverride,
  dismissChange,
  fetchAvailability,
  fetchDay,
  fetchOverrides,
  saveAvailability,
  unblockSlots,
} from "./schedule.actions";
import type { ScheduleChange, ScheduleState } from "./schedule.types";

const initialState: ScheduleState = {
  date: null,
  day: createAsyncState(null),
  availability: createAsyncState([]),
  overrides: createAsyncState([]),
  save: { change: null, status: "idle", error: null },
};

const saving = (change: ScheduleChange) => (s: ScheduleState): ScheduleState => ({
  ...s,
  save: { change, status: "loading", error: null },
});
const failed = (s: ScheduleState, error: string): ScheduleState => ({ ...s, save: { ...s.save, status: "failed", error } });
const done = (s: ScheduleState): ScheduleState => ({ ...s, save: { ...s.save, status: "succeeded" } });

export const scheduleReducer = createReducer(initialState, (on) => [
  on(fetchDay.request, (s, date) => ({ ...s, date, day: { ...s.day, status: "loading", error: null } })),
  // Only the last requested day counts; a slower answer for another day is dropped.
  on(fetchDay.success, (s, data) => (data.date === s.date ? { ...s, day: { data, status: "succeeded", error: null } } : s)),
  on(fetchDay.failure, (s, error) => ({ ...s, day: { ...s.day, status: "failed", error } })),
  on(fetchAvailability.request, (s) => ({ ...s, availability: { ...s.availability, status: "loading", error: null } })),
  on(fetchAvailability.success, (s, data) => ({ ...s, availability: { data, status: "succeeded", error: null } })),
  on(fetchAvailability.failure, (s, error) => ({ ...s, availability: { ...s.availability, status: "failed", error } })),
  on(fetchOverrides.request, (s) => ({ ...s, overrides: { ...s.overrides, status: "loading", error: null } })),
  on(fetchOverrides.success, (s, data) => ({ ...s, overrides: { data, status: "succeeded", error: null } })),
  on(fetchOverrides.failure, (s, error) => ({ ...s, overrides: { ...s.overrides, status: "failed", error } })),

  on(blockSlots.request, saving("block")),
  on(blockSlots.success, done),
  on(blockSlots.failure, failed),
  on(unblockSlots.request, saving("unblock")),
  on(unblockSlots.success, done),
  on(unblockSlots.failure, failed),
  on(saveAvailability.request, saving("week")),
  on(saveAvailability.success, (s, data) => ({ ...done(s), availability: { data, status: "succeeded", error: null } })),
  on(saveAvailability.failure, failed),
  on(createOverride.request, saving("overrideSaved")),
  on(createOverride.success, (s, o) => ({
    ...done(s),
    overrides: {
      ...s.overrides,
      data: [...s.overrides.data, o].sort((a, b) => a.overrideDate.localeCompare(b.overrideDate)),
    },
  })),
  on(createOverride.failure, failed),
  on(deleteOverride.request, saving("overrideDeleted")),
  on(deleteOverride.success, (s, id) => ({
    ...done(s),
    overrides: { ...s.overrides, data: s.overrides.data.filter((o) => o.overrideId !== id) },
  })),
  on(deleteOverride.failure, failed),
  on(dismissChange, (s) => ({ ...s, save: { change: null, status: "idle", error: null } })),
]);
