import { createAsyncState, createReducer, toPollRequest, toPollSuccess } from "@/utils/store.utils";
import {
  cancelVisit,
  fetchQueue,
  fetchStats,
  fetchWeek,
  resetVisitAction,
  setActionError,
  startVisit,
} from "./dashboard.actions";
import type { DashboardState } from "./dashboard.types";

const idleAction: DashboardState["action"] = {
  appointmentId: null,
  status: "idle",
  error: null,
  consultationId: null,
};

const initialState: DashboardState = {
  stats: createAsyncState(null),
  queue: createAsyncState([]),
  week: createAsyncState([]),
  action: idleAction,
};

/** The state with `key` replaced, or the same state object when the slot didn't change. */
function withSlot<K extends "stats" | "queue">(s: DashboardState, key: K, slot: DashboardState[K]): DashboardState {
  return slot === s[key] ? s : { ...s, [key]: slot };
}

export const dashboardReducer = createReducer(initialState, (on) => [
  // Stats and queue are polled: a poll only touches state when the data really changed.
  on(fetchStats.request, (s) => withSlot(s, "stats", toPollRequest(s.stats))),
  on(fetchStats.success, (s, data) => withSlot(s, "stats", toPollSuccess(s.stats, data))),
  on(fetchStats.failure, (s, error) => ({
    ...s,
    stats: { ...s.stats, status: "failed", error },
  })),
  on(fetchQueue.request, (s) => withSlot(s, "queue", toPollRequest(s.queue))),
  on(fetchQueue.success, (s, data) => withSlot(s, "queue", toPollSuccess(s.queue, data))),
  on(fetchQueue.failure, (s, error) => ({
    ...s,
    queue: { ...s.queue, status: "failed", error },
  })),
  on(fetchWeek.request, (s) => ({
    ...s,
    week: { ...s.week, status: "loading", error: null },
  })),
  on(fetchWeek.success, (s, data) => ({
    ...s,
    week: { data, status: "succeeded", error: null },
  })),
  on(fetchWeek.failure, (s, error) => ({
    ...s,
    week: { ...s.week, status: "failed", error },
  })),
  on(startVisit.request, (s, appointmentId) => ({
    ...s,
    action: {
      appointmentId,
      status: "loading",
      error: null,
      consultationId: null,
    },
  })),
  on(startVisit.success, (s, { consultationId }) => ({
    ...s,
    action: { ...s.action, status: "succeeded", consultationId },
  })),
  on(startVisit.failure, (s, error) => ({
    ...s,
    action: { ...s.action, status: "failed", error },
  })),
  on(cancelVisit.request, (s, appointmentId) => ({
    ...s,
    action: {
      appointmentId,
      status: "loading",
      error: null,
      consultationId: null,
    },
  })),
  on(cancelVisit.success, (s, appointmentId) => ({
    ...s,
    queue: {
      ...s.queue,
      data: s.queue.data.filter((q) => q.appointmentId !== appointmentId),
    },
    action: { ...s.action, status: "succeeded" },
  })),
  on(cancelVisit.failure, (s, error) => ({
    ...s,
    action: { ...s.action, status: "failed", error },
  })),
  on(setActionError, (s, { appointmentId, error }) => ({
    ...s,
    action: { appointmentId, status: "failed", error, consultationId: null },
  })),
  on(resetVisitAction, (s) => ({ ...s, action: idleAction })),
]);
