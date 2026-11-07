import { createAction, createAsyncActions } from "@/utils/store.utils";
import type {
  DashboardStats,
  QueueItem,
  StartedConsultation,
  WeekChartDay,
} from "./dashboard.types";

export const fetchStats = createAsyncActions<void, DashboardStats>("doctor/dashboard/fetchStats");

export const fetchQueue = createAsyncActions<void, QueueItem[]>("doctor/dashboard/fetchQueue");

export const fetchWeek = createAsyncActions<void, WeekChartDay[]>("doctor/dashboard/fetchWeek");

export const startVisit = createAsyncActions<string, StartedConsultation>("doctor/dashboard/startVisit");

export const cancelVisit = createAsyncActions<string, string>("doctor/dashboard/cancelVisit");

/** A Resume with no remembered consultation id. */
export const setActionError = createAction<{ appointmentId: string; error: string }>(
  "doctor/dashboard/setActionError",
);

/** Forgets a finished Start once its consultation is open, so returning to the page doesn't open it again. */
export const resetVisitAction = createAction<void>("doctor/dashboard/resetVisitAction");
