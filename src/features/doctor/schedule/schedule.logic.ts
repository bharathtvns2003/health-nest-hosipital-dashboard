import { useCallback, useEffect, useMemo, useState } from "react";
import { takeLatest } from "redux-saga/effects";
import { SCHEDULE_CONFIG, SLOT_STATUSES } from "@/config/doctor/schedule.config";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { apiClient } from "@/utils/api.utils";
import { formatISODate } from "@/utils/date.utils";
import {
  createAction,
  createApiSaga,
  createAsyncActions,
  createAsyncState,
  createReducer,
  type AsyncState,
  type AsyncStatus,
} from "@/utils/store.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type SlotStatus = (typeof SLOT_STATUSES)[number];

export type ScheduleSlot = { time: string; status: SlotStatus };

/** One day of availability, as the API sends it. `date` is "YYYY-MM-DD". */
export type ScheduleDay = { date: string; working: boolean; slots: ScheduleSlot[] };

/** A day tab, ready to render. */
export type DayTab = { date: string; weekday: string; label: string; working: boolean };

export type SlotCounts = Record<SlotStatus, number>;

export type ScheduleState = AsyncState<ScheduleDay[]> & {
  saveStatus: AsyncStatus;
  saveError: string | null;
};

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

/** Booked slots are fixed; available and blocked flip between each other. */
export function nextSlotStatus(status: SlotStatus): SlotStatus {
  if (status === "booked") return status;
  return status === "available" ? "blocked" : "available";
}

export function countByStatus(slots: ScheduleSlot[]): SlotCounts {
  const counts = Object.fromEntries(SLOT_STATUSES.map((s) => [s, 0])) as SlotCounts;
  for (const slot of slots) counts[slot.status] += 1;
  return counts;
}

export function toDayTab(day: ScheduleDay): DayTab {
  const { locale, weekdayFormat, dateFormat } = SCHEDULE_CONFIG;
  return {
    date: day.date,
    weekday: formatISODate(day.date, locale, weekdayFormat),
    label: formatISODate(day.date, locale, dateFormat),
    working: day.working,
  };
}

function updateDay(
  days: ScheduleDay[],
  index: number,
  update: (day: ScheduleDay) => ScheduleDay,
): ScheduleDay[] {
  return days.map((day, i) => (i === index ? update(day) : day));
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export const fetchSchedule = createAsyncActions<void, ScheduleDay[]>("doctor/schedule/fetch");
export const saveSchedule = createAsyncActions<ScheduleDay[], ScheduleDay[]>(
  "doctor/schedule/save",
);
export const toggleSlot = createAction<{ day: number; slot: number }>(
  "doctor/schedule/toggleSlot",
);
export const toggleWorkingDay = createAction<number>("doctor/schedule/toggleWorkingDay");
export const resetSaveStatus = createAction("doctor/schedule/resetSaveStatus");

/* ------------------------------------------------------------------ */
/* Reducer                                                             */
/* ------------------------------------------------------------------ */

const initialState: ScheduleState = {
  ...createAsyncState<ScheduleDay[]>([]),
  saveStatus: "idle",
  saveError: null,
};

export const scheduleReducer = createReducer(initialState, (on) => [
  on(fetchSchedule.request, (state) => ({ ...state, status: "loading", error: null })),
  on(fetchSchedule.success, (state, data) => ({ ...state, status: "succeeded", data })),
  on(fetchSchedule.failure, (state, error) => ({ ...state, status: "failed", error })),

  on(toggleSlot, (state, { day, slot }) => ({
    ...state,
    data: updateDay(state.data, day, (d) => ({
      ...d,
      slots: d.slots.map((s, i) => (i === slot ? { ...s, status: nextSlotStatus(s.status) } : s)),
    })),
  })),
  on(toggleWorkingDay, (state, day) => ({
    ...state,
    data: updateDay(state.data, day, (d) => ({ ...d, working: !d.working })),
  })),

  on(saveSchedule.request, (state) => ({ ...state, saveStatus: "loading", saveError: null })),
  on(saveSchedule.success, (state, data) => ({ ...state, saveStatus: "succeeded", data })),
  on(saveSchedule.failure, (state, saveError) => ({ ...state, saveStatus: "failed", saveError })),
  on(resetSaveStatus, (state) => ({ ...state, saveStatus: "idle", saveError: null })),
]);

/* ------------------------------------------------------------------ */
/* Saga                                                                */
/* ------------------------------------------------------------------ */

export function* scheduleSaga() {
  yield takeLatest(
    fetchSchedule.request.type,
    createApiSaga(fetchSchedule, () => apiClient.get<ScheduleDay[]>(DOCTOR_ENDPOINTS.schedule)),
  );
  yield takeLatest(
    saveSchedule.request.type,
    createApiSaga(saveSchedule, (days) =>
      apiClient.put<ScheduleDay[]>(DOCTOR_ENDPOINTS.schedule, days),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/** Everything the Schedule page renders, plus its handlers. */
export function useSchedule() {
  const dispatch = useAppDispatch();
  const { data: days, status, error, saveStatus, saveError } = useAppSelector(
    (state) => state.schedule,
  );
  const [activeDay, setActiveDay] = useState(0);

  useEffect(() => {
    dispatch(fetchSchedule.request());
  }, [dispatch]);

  const day = days[activeDay];
  const tabs = useMemo(() => days.map(toDayTab), [days]);
  const counts = useMemo(() => countByStatus(day?.slots ?? []), [day]);

  const onToggleSlot = useCallback(
    (slot: number) => dispatch(toggleSlot({ day: activeDay, slot })),
    [dispatch, activeDay],
  );
  const onToggleWorkingDay = useCallback(
    () => dispatch(toggleWorkingDay(activeDay)),
    [dispatch, activeDay],
  );
  const onSave = useCallback(() => dispatch(saveSchedule.request(days)), [dispatch, days]);
  const onDismissSaved = useCallback(() => dispatch(resetSaveStatus()), [dispatch]);

  return {
    isLoading: status === "idle" || status === "loading",
    error: error ?? saveError,
    tabs,
    activeDay,
    activeTab: tabs[activeDay],
    day,
    counts,
    isSaving: saveStatus === "loading",
    showSaved: saveStatus === "succeeded",
    onSelectDay: setActiveDay,
    onToggleSlot,
    onToggleWorkingDay,
    onSave,
    onDismissSaved,
  };
}
