import { useEffect, useMemo, useState } from "react";
import { takeLatest } from "redux-saga/effects";
import {
  AVATAR_TINTS,
  CONSULT_TYPES,
  DASHBOARD_CONFIG,
  KPI_IDS,
  QUEUE_ACTIONS,
  QUEUE_CONTEXTS,
  QUEUE_FILTERS,
  QUEUE_STATUSES,
  TREND_TONES,
} from "@/config/doctor/dashboard.config";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { apiClient } from "@/utils/api.utils";
import { formatISODate } from "@/utils/date.utils";
import { createApiSaga, createAsyncActions, createAsyncReducer } from "@/utils/store.utils";
import { initials, pickByKey } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type KpiId = (typeof KPI_IDS)[number];
export type QueueFilter = (typeof QUEUE_FILTERS)[number];
export type ConsultType = (typeof CONSULT_TYPES)[number];
export type QueueContext = (typeof QUEUE_CONTEXTS)[number];
export type QueueStatus = (typeof QUEUE_STATUSES)[number];
export type QueueAction = (typeof QUEUE_ACTIONS)[number];
export type TrendTone = (typeof TREND_TONES)[number];
export type AvatarTint = (typeof AVATAR_TINTS)[number];

export type Kpi = { id: KpiId; value: string; trend?: string; tone?: TrendTone };

export type QueueEntry = {
  id: string;
  name: string;
  age: number;
  abhaLast4: string;
  type: ConsultType;
  time: string;
  context: QueueContext;
  status: QueueStatus;
  action: QueueAction;
};

export type UpNext = {
  patientId: string;
  name: string;
  age: number;
  time: string;
  complaint: string;
  duration: string;
};

/** Consultations on one day; `date` is "YYYY-MM-DD". */
export type WeekDay = { date: string; consultations: number };

/** The dashboard payload, as the API sends it. */
export type DashboardData = {
  doctorName: string;
  kpis: Kpi[];
  queue: QueueEntry[];
  upNext: UpNext | null;
  week: WeekDay[];
};

/** A patient avatar, ready to render. */
export type AvatarView = { initials: string; tint: AvatarTint };

/** A queue row, ready to render. */
export type QueueRow = QueueEntry & {
  avatar: AvatarView;
  actionLabel: string;
  actionHref: string;
};

export type UpNextView = UpNext & { avatar: AvatarView };

/** A week-chart bar; `heightPercent` is relative to the busiest day. */
export type WeekBar = { date: string; label: string; heightPercent: number; isPeak: boolean };

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

export function toAvatar(id: string, name: string): AvatarView {
  return { initials: initials(name), tint: pickByKey(AVATAR_TINTS, id) };
}

/** Start opens the consultation; otherwise online patients are joined, in-person ones reviewed. */
export function toQueueRow(entry: QueueEntry): QueueRow {
  const { actionLabels } = DASHBOARD_CONFIG;
  const isStart = entry.action === "start";
  const isOnline = entry.type === "online";
  return {
    ...entry,
    avatar: toAvatar(entry.id, entry.name),
    actionLabel: isStart ? actionLabels.start : isOnline ? actionLabels.join : actionLabels.open,
    actionHref: isStart
      ? DOCTOR_ROUTES.consultation
      : isOnline
        ? DOCTOR_ROUTES.online
        : DOCTOR_ROUTES.summary,
  };
}

export function filterQueue(rows: QueueRow[], filter: QueueFilter): QueueRow[] {
  return filter === "all" ? rows : rows.filter((row) => row.type === filter);
}

export function toWeekBars(week: WeekDay[]): WeekBar[] {
  const { locale, weekdayFormat } = DASHBOARD_CONFIG;
  const max = Math.max(0, ...week.map((d) => d.consultations));
  return week.map((day) => ({
    date: day.date,
    label: formatISODate(day.date, locale, weekdayFormat),
    heightPercent: max === 0 ? 0 : Math.round((day.consultations / max) * 100),
    isPeak: max > 0 && day.consultations === max,
  }));
}

export function toTitle(doctorName: string | undefined): string {
  const { greeting, labels } = DASHBOARD_CONFIG;
  return doctorName ? `${greeting}${labels.nameSeparator}${doctorName}` : greeting;
}

/* ------------------------------------------------------------------ */
/* Actions, reducer, saga                                              */
/* ------------------------------------------------------------------ */

export const fetchDashboard = createAsyncActions<void, DashboardData | null>(
  "doctor/dashboard/fetch",
);

export const dashboardReducer = createAsyncReducer(fetchDashboard, null);

export function* dashboardSaga() {
  yield takeLatest(
    fetchDashboard.request.type,
    createApiSaga(fetchDashboard, () => apiClient.get<DashboardData>(DOCTOR_ENDPOINTS.dashboard)),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/** Everything the Dashboard page renders, plus its handlers. */
export function useDashboard() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.dashboard);
  const [filter, setFilter] = useState<QueueFilter>("all");

  useEffect(() => {
    dispatch(fetchDashboard.request());
  }, [dispatch]);

  const rows = useMemo(() => (data?.queue ?? []).map(toQueueRow), [data]);
  const visibleRows = useMemo(() => filterQueue(rows, filter), [rows, filter]);
  const bars = useMemo(() => toWeekBars(data?.week ?? []), [data]);
  const upNext = useMemo<UpNextView | null>(
    () => (data?.upNext ? { ...data.upNext, avatar: toAvatar(data.upNext.patientId, data.upNext.name) } : null),
    [data],
  );

  return {
    isLoading: status === "idle" || status === "loading",
    error,
    title: toTitle(data?.doctorName),
    kpis: data?.kpis ?? [],
    filter,
    rows: visibleRows,
    upNext,
    bars,
    onFilterChange: setFilter,
  };
}
