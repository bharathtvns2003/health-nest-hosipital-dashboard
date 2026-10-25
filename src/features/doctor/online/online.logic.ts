import { useCallback, useEffect, useMemo, useState } from "react";
import { takeLatest } from "redux-saga/effects";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import {
  type CALL_TYPES,
  ONLINE_CONFIG,
  type ONLINE_STAT_IDS,
  type ONLINE_STATUSES,
} from "@/config/doctor/online.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useElapsedSeconds } from "@/hooks/time.hooks";
import { apiClient } from "@/utils/api.utils";
import { formatClock } from "@/utils/date.utils";
import { joinPath } from "@/utils/path.utils";
import { createApiSaga, createAsyncActions, createAsyncReducer } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type OnlineStatus = (typeof ONLINE_STATUSES)[number];
export type CallType = (typeof CALL_TYPES)[number];
export type OnlineStatId = (typeof ONLINE_STAT_IDS)[number];

export type OnlinePatient = {
  id: string;
  name: string;
  age: number;
  abhaLast4: string;
  /** Slot time, "HH:mm". */
  time: string;
  complaint: string;
  duration: string;
  status: OnlineStatus;
  mitraReady: boolean;
};

/** The online consultation room, as the API sends it. */
export type OnlineData = {
  patients: OnlinePatient[];
  completedToday: number;
  avgCallMinutes: number;
};

/** A patient, ready to render. */
export type OnlineRow = OnlinePatient & {
  title: string;
  complaintLine: string;
  slotLine: string;
  summaryHref: string;
  consultationHref: string;
};

export type OnlineStat = { id: OnlineStatId; value: string };

/** The call in progress; `startedAt` is epoch ms. */
export type ActiveCall = { patientId: string; type: CallType; startedAt: number };

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

export function toOnlineRow(p: OnlinePatient): OnlineRow {
  const { separator, abhaMask } = DOCTOR_COMMON_CONFIG;
  return {
    ...p,
    title: [p.name, p.age].join(separator),
    complaintLine: [p.complaint, p.duration].join(separator),
    slotLine: fillTemplate(ONLINE_CONFIG.labels.slot, {
      mask: abhaMask,
      abha: p.abhaLast4,
      time: p.time,
    }),
    summaryHref: joinPath(DOCTOR_ROUTES.summary, p.id),
    consultationHref: joinPath(DOCTOR_ROUTES.consultation, p.id),
  };
}

export function toStats(data: OnlineData, waiting: number): OnlineStat[] {
  return [
    { id: "waiting", value: String(waiting) },
    { id: "completed", value: String(data.completedToday) },
    {
      id: "avgCall",
      value: fillTemplate(ONLINE_CONFIG.avgCallValue, { minutes: data.avgCallMinutes }),
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Actions, reducer, saga                                              */
/* ------------------------------------------------------------------ */

export const fetchOnline = createAsyncActions<void, OnlineData | null>("doctor/online/fetch");

export const onlineReducer = createAsyncReducer(fetchOnline, null);

export function* onlineSaga() {
  yield takeLatest(
    fetchOnline.request.type,
    createApiSaga(fetchOnline, () => apiClient.get<OnlineData>(DOCTOR_ENDPOINTS.online)),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/**
 * Everything the Online consults page renders, plus its handlers. The call
 * itself is simulated: selection, call type, mute and camera are UI state.
 */
export function useOnlineConsults() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.online);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [callType, setCallType] = useState<CallType>("video");
  const [call, setCall] = useState<ActiveCall | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  useEffect(() => {
    dispatch(fetchOnline.request());
  }, [dispatch]);

  const rows = useMemo(() => (data?.patients ?? []).map(toOnlineRow), [data]);
  const waiting = rows.filter((r) => r.status === "waiting");
  const activeId = call?.patientId ?? selectedId;
  const active = rows.find((r) => r.id === activeId) ?? null;
  const seconds = useElapsedSeconds(call?.startedAt ?? null, null, ONLINE_CONFIG.timerIntervalMs);

  const startCall = useCallback((patientId: string, type: CallType) => {
    setSelectedId(patientId);
    setMuted(false);
    setCameraOff(false);
    setCall({ patientId, type, startedAt: Date.now() });
  }, []);

  return {
    isLoading: !data && (status === "idle" || status === "loading"),
    error: !data && error ? ONLINE_CONFIG.labels.loadError : null,
    rows,
    summary: fillTemplate(ONLINE_CONFIG.labels.summary, {
      waiting: waiting.length,
      total: rows.length,
    }),
    stats: data ? toStats(data, waiting.length) : [],
    active,
    activeId,
    callType: call?.type ?? callType,
    inCall: call !== null && active !== null,
    clock: formatClock(seconds),
    muted,
    cameraOff,
    nextWaiting: waiting[0] ?? null,
    onSelect: (id: string) => {
      if (!call) setSelectedId(id);
    },
    onCallTypeChange: setCallType,
    onJoin: () => {
      if (active) startCall(active.id, callType);
    },
    onJoinNext: () => {
      if (waiting[0]) startCall(waiting[0].id, callType);
    },
    onEndCall: () => {
      setCall(null);
      setSelectedId(null);
    },
    onToggleMute: () => setMuted((m) => !m),
    onToggleCamera: () => setCameraOff((c) => !c),
  };
}
