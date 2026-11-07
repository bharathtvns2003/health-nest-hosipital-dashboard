import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useInterval, useIsSlow } from "@/hooks/time.hooks";
import { useMitraReadiness } from "@/features/doctor/summary/summary.hooks";
import { formatInstantTime, timeInIndia, todayInIndia } from "@/utils/date.utils";
import { joinPath } from "@/utils/path.utils";
import { useStoredSession } from "@/hooks/session.hooks";
import { resolveConsultationId } from "@/utils/session.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import {
  cancelVisit,
  fetchQueue,
  fetchStats,
  fetchWeek,
  resetVisitAction,
  setActionError,
  startVisit,
} from "./dashboard.actions";
import type { MitraReadiness, QueueRow } from "./dashboard.types";
import { sortQueue, toGreeting, toKpis, toQueueRow, toTitle, toWeekBars } from "./dashboard.utils";

/** Starts a consultation for a checked-in visit and opens it; shared with the summary page. */
export function useStartVisit() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const action = useAppSelector((state) => state.dashboard.action);
  const [requested, setRequested] = useState<string | null>(null);

  useEffect(() => {
    if (requested && action.appointmentId === requested && action.status === "succeeded" && action.consultationId) {
      router.push(joinPath(DOCTOR_ROUTES.consultation, action.consultationId));
      // Next keeps this page mounted while hidden; without the reset, coming back re-runs this push.
      dispatch(resetVisitAction());
    }
  }, [requested, action, router, dispatch]);

  const start = useCallback(
    (appointmentId: string) => {
      setRequested(appointmentId);
      dispatch(startVisit.request(appointmentId));
    },
    [dispatch],
  );

  return {
    start,
    startingId: action.status === "loading" ? action.appointmentId : null,
    error:
      requested && action.appointmentId === requested
        ? toErrorMessage(action.error, DASHBOARD_CONFIG.actionErrors)
        : null,
  };
}

/**
 * The next checked-in patient after `currentAppointmentId` finishes, for a "Next patient" link.
 * Loads the queue once when given an id; null while there is nobody waiting.
 */
export function useNextPatient(currentAppointmentId: string | null) {
  const dispatch = useAppDispatch();
  const queue = useAppSelector((state) => state.dashboard.queue.data);

  useEffect(() => {
    if (currentAppointmentId) dispatch(fetchQueue.request());
  }, [dispatch, currentAppointmentId]);

  const next = currentAppointmentId
    ? queue.find((q) => q.appointmentId !== currentAppointmentId && (q.status === "CHECKED_IN" || q.status === "WAITING"))
    : undefined;
  return next ? { name: next.patientName, href: joinPath(DOCTOR_ROUTES.summary, next.appointmentId) } : null;
}

/** Everything the Dashboard page renders, plus its handlers. */
export function useDashboard(doctorName: string | undefined) {
  const dispatch = useAppDispatch();
  const { stats, queue, week, action } = useAppSelector((state) => state.dashboard);
  const visit = useStartVisit();
  const [now, setNow] = useState<Date | null>(null);
  const mitra = useMitraReadiness(queue.data);
  const probeMitra = mitra.probe;

  // One poll tick: stats, queue, and Mitra for rows not ready yet (an unchanged queue keeps
  // the same array, so the probe on queue change alone isn't enough).
  const refresh = useCallback(() => {
    dispatch(fetchStats.request());
    dispatch(fetchQueue.request());
    probeMitra();
    setNow(new Date());
  }, [dispatch, probeMitra]);

  useEffect(() => {
    const first = window.setTimeout(() => {
      refresh();
      dispatch(fetchWeek.request());
    }, 0);
    return () => window.clearTimeout(first);
  }, [dispatch, refresh]);
  useInterval(refresh, DASHBOARD_CONFIG.refreshEveryMs);

  // Cancel waits for the Undo window to close; leaving the page sends it at once.
  const [cancelling, setCancelling] = useState<QueueRow | null>(null);
  const undone = useRef(false);
  // The page stays mounted while hidden, so its effects re-run on return: remember what was sent.
  const sentCancel = useRef<string | null>(null);
  useEffect(() => {
    if (!cancelling) return;
    const id = cancelling.appointmentId;
    const send = () => {
      if (undone.current || sentCancel.current === id) return;
      sentCancel.current = id;
      dispatch(cancelVisit.request(id));
    };
    const timer = window.setTimeout(
      () => {
        send();
        setCancelling(null);
      },
      sentCancel.current === id ? 0 : DASHBOARD_CONFIG.undoCancelMs,
    );
    return () => {
      window.clearTimeout(timer);
      send();
    };
  }, [dispatch, cancelling]);

  const staffId = useStoredSession()?.staffId ?? null;
  const nowTime = now ? timeInIndia(now) : null;
  const rows = useMemo(
    () =>
      sortQueue(queue.data)
        .filter((item) => item.appointmentId !== cancelling?.appointmentId)
        .map((item) => toQueueRow(item, resolveConsultationId(staffId, item), nowTime)),
    [queue.data, staffId, nowTime, cancelling],
  );
  const today = now ? todayInIndia(now) : null;
  const bars = useMemo(() => toWeekBars(week.data, today), [week.data, today]);
  const inRoom = rows.find((r) => r.status === "IN_PROGRESS") ?? null;
  const upNext = rows.find((r) => r.status === "CHECKED_IN" || r.status === "WAITING") ?? null;

  const readinessOf = (row: QueueRow): MitraReadiness => mitra.readinessOf(row.appointmentId, row.status);

  const actionError =
    visit.error ??
    (action.status === "failed" ? toErrorMessage(action.error, DASHBOARD_CONFIG.actionErrors) : null);

  // Only the first load shows the loading message; polls update the page in place.
  const isLoading = queue.status === "idle" || queue.status === "loading";
  const isSlow = useIsSlow(isLoading, DOCTOR_COMMON_CONFIG.slowServer.afterMs);

  return {
    isLoading,
    loadingMessage: isSlow ? DOCTOR_COMMON_CONFIG.slowServer.message : DASHBOARD_CONFIG.labels.loading,
    error: toErrorMessage(queue.error ?? stats.error, DASHBOARD_CONFIG.errors),
    actionError,
    title: toTitle(toGreeting(now), doctorName),
    updatedLabel: now
      ? fillTemplate(DASHBOARD_CONFIG.labels.updated, {
          time: formatInstantTime(now.toISOString(), DASHBOARD_CONFIG.locale),
        })
      : null,
    kpis: toKpis(stats.data),
    rows,
    inRoom,
    upNext,
    bars,
    readinessOf,
    busyId: action.status === "loading" ? action.appointmentId : null,
    onStart: (row: QueueRow) => visit.start(row.appointmentId),
    onResume: (row: QueueRow) => {
      if (!row.resumeHref) {
        dispatch(setActionError({ appointmentId: row.appointmentId, error: "RESUME_UNKNOWN" }));
      }
    },
    onCancel: (row: QueueRow) => {
      undone.current = false;
      setCancelling(row);
    },
    undo: cancelling
      ? {
          message: fillTemplate(DASHBOARD_CONFIG.labels.cancelPending, { name: cancelling.patientName, time: cancelling.time }),
          onUndo: () => {
            undone.current = true;
            setCancelling(null);
          },
        }
      : null,
  };
}
