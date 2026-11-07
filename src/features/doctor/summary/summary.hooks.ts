import { useCallback, useEffect, useMemo, useRef } from "react";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { SUMMARY_CONFIG } from "@/config/doctor/summary.config";
import { useStartVisit } from "@/features/doctor/dashboard/dashboard.hooks";
import { usePatientRecord } from "@/features/doctor/patient-record/patient-record.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useInterval } from "@/hooks/time.hooks";
import type { AppointmentStatus, MitraReadiness, QueueItem } from "@/features/doctor/dashboard/dashboard.types";
import { hasMitraWindow } from "@/utils/appointment.utils";
import { joinPath } from "@/utils/path.utils";
import { useStoredSession } from "@/hooks/session.hooks";
import { resolveConsultationId } from "@/utils/session.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import { fetchAiSummary, fetchAppointment, probeMitra } from "./summary.actions";
import { isMitraOutdated, toMitraView, toReasonView } from "./summary.utils";

/** The visit summary for `appointmentId`: Mitra, the reason for the visit, the record, and Start / Resume. */
export function useSummary(appointmentId: string) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.summary);
  const visit = useStartVisit();

  useEffect(() => {
    dispatch(fetchAppointment.request(appointmentId));
  }, [dispatch, appointmentId]);

  // Ignore a visit left from another id while this one loads.
  const appointment = state.appointmentId === appointmentId ? state.appointment.data : null;
  const status = appointment?.status ?? null;
  const patientId = appointment?.patientId ?? null;
  // Before check-in the record is closed to the doctor (403), so don't ask for it.
  const record = usePatientRecord(status === "SCHEDULED" ? null : patientId, {
    vitalsLimit: PATIENT_RECORD_CONFIG.vitalsLimit.summary,
    appointmentId,
  });

  const inWindow = status !== null && hasMitraWindow(status);
  useEffect(() => {
    if (inWindow && patientId) dispatch(fetchAiSummary.request({ patientId, appointmentId }));
  }, [dispatch, inWindow, patientId, appointmentId]);

  // Mitra writes the summary in the background after check-in, and rewrites it after new
  // vitals: ask again while it hasn't landed or is behind the latest vitals.
  const latestVitalsAt = record.latestVitals?.recordedAt ?? null;
  const preparing = state.mitra.error === "SUMMARY_NOT_GENERATED";
  const outdated = inWindow && isMitraOutdated(state.mitra.data, latestVitalsAt);
  useInterval(
    () => patientId && dispatch(fetchAiSummary.request({ patientId, appointmentId })),
    SUMMARY_CONFIG.mitraPollMs,
    (preparing || outdated) && patientId !== null,
  );

  const mitra = useMemo(
    () => toMitraView(appointment, state.mitra, latestVitalsAt),
    [appointment, state.mitra, latestVitalsAt],
  );
  const reason = useMemo(() => (appointment ? toReasonView(appointment) : null), [appointment]);
  const staffId = useStoredSession()?.staffId ?? null;
  const resumeId = appointment && status === "IN_PROGRESS" ? resolveConsultationId(staffId, appointment) : null;
  const { labels, errors } = SUMMARY_CONFIG;

  return {
    appointment,
    record,
    mitra,
    reason,
    title: record.view.title ?? appointment?.patientName ?? "",
    error: toErrorMessage(state.appointment.error, errors),
    isLoading: !appointment && state.appointment.status !== "failed",
    notCheckedIn: status === "SCHEDULED" ? fillTemplate(labels.notCheckedIn, { name: appointment?.patientName ?? "" }) : null,
    canStart: status === "CHECKED_IN" || status === "WAITING",
    isStarting: visit.startingId === appointmentId,
    startError: visit.error,
    resumeHref: resumeId ? joinPath(DOCTOR_ROUTES.consultation, resumeId) : null,
    canResume: status === "IN_PROGRESS",
    resumeElsewhere: status === "IN_PROGRESS" && !resumeId ? labels.resumeElsewhere : null,
    backHref: DOCTOR_ROUTES.dashboard,
    onStart: () => visit.start(appointmentId),
  };
}

/**
 * Mitra readiness for a list of visits (the dashboard queue). Visits that aren't ready
 * are asked about when the list changes and each time `probe()` runs, e.g. on a poll.
 */
export function useMitraReadiness(items: QueueItem[]) {
  const dispatch = useAppDispatch();
  const readiness = useAppSelector((s) => s.summary.readiness);

  // Read through refs: a probe result must not itself trigger another probe.
  const readinessRef = useRef(readiness);
  const itemsRef = useRef(items);
  useEffect(() => {
    readinessRef.current = readiness;
  }, [readiness]);

  const probe = useCallback(() => {
    for (const { appointmentId, patientId, status } of itemsRef.current) {
      if (hasMitraWindow(status) && readinessRef.current[appointmentId] !== "ready") {
        dispatch(probeMitra.request({ patientId, appointmentId }));
      }
    }
  }, [dispatch]);

  useEffect(() => {
    itemsRef.current = items;
    probe();
  }, [items, probe]);

  const readinessOf = useCallback(
    (appointmentId: string, status: AppointmentStatus): MitraReadiness =>
      hasMitraWindow(status) ? (readiness[appointmentId] ?? "preparing") : "notApplicable",
    [readiness],
  );

  return { readinessOf, probe };
}
