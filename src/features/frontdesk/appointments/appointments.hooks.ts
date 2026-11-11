import { useCallback, useEffect, useMemo, useState } from "react";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { useIssuedCount } from "@/features/frontdesk/booking/booking.hooks";
import type { BookingPreset, ExistingVisit } from "@/features/frontdesk/booking/booking.types";
import { useDepartments, useDeskDoctors } from "@/features/frontdesk/doctors/doctors.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useInterval, useNow, useToday } from "@/hooks/time.hooks";
import { formatInIndia, hourInIndia } from "@/utils/date.utils";
import { toErrorMessage } from "@/utils/store.utils";
import {
  actOnVisit,
  changeHistorySharing,
  clearMutation,
  clearNotice,
  fetchOrderedTests,
  fetchSummary,
  fetchVisits,
  fetchVisitVitals,
  fetchVitalsTemplate,
  recordPayment,
  saveVitals,
  sendHistoryOtp,
  uploadPapers,
} from "./appointments.actions";
import type {
  AppointmentFilters,
  AppointmentsState,
  FilterSummary,
  HistoryChange,
  MutationKind,
  PaymentBody,
  TimeRange,
  UploadKind,
  ViewMode,
  VisitAction,
  VisitRow,
} from "./appointments.types";
import {
  filterRows,
  findExistingVisit,
  isFiltered,
  toRange,
  toReadings,
  toRecordedVitals,
  toResultLabel,
  toStatCards,
  toTakings,
  toToastMessage,
  toUploadError,
  toVisitRow,
  toVitalFields,
  toWeekDays,
  toWeekHours,
} from "./appointments.utils";

const { refreshEveryMs, clockFormat, errors, actionErrors, papers } = APPOINTMENTS_CONFIG;
const { locale, clockEveryMs } = FRONTDESK_COMMON;

const INITIAL_FILTERS: AppointmentFilters = { doctorId: "", status: "ALL", range: "week", query: "" };

type Mutations = AppointmentsState["mutations"];

/** A kind of change in flight for this visit. */
const isBusyIn = (mutations: Mutations, kind: MutationKind, visitId: string | null) =>
  mutations[kind].status === "loading" && mutations[kind].visitId === visitId;

/** The message of a failed change of one of `kinds` for this visit. */
function errorIn(mutations: Mutations, kinds: MutationKind[], visitId: string | null): string | null {
  const kind = kinds.find((k) => mutations[k].status === "failed" && mutations[k].visitId === visitId);
  return kind ? toErrorMessage(mutations[kind].error, actionErrors) : null;
}

/** The Appointments page: the queue and its filters, the counts, the selection and the token dialog. */
export function useAppointments() {
  const dispatch = useAppDispatch();
  const { visits, summary, notice } = useAppSelector((state) => state.frontdeskAppointments);
  const today = useToday();
  const now = useNow(clockEveryMs);
  const { names: departmentNames } = useDepartments();
  const doctorsToday = useDeskDoctors(today);
  const issuedCount = useIssuedCount();

  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [filters, setFilters] = useState<AppointmentFilters>(INITIAL_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingPreset | null>(null);

  // The queue covers the week, or 31 days when that range is picked; the counts follow the doctor filter.
  const loadRange: TimeRange = filters.range === "month" ? "month" : "week";
  const summaryDoctor = filters.doctorId;
  const reloadDoctors = doctorsToday.reload;
  const refresh = useCallback(() => {
    if (!today) return;
    dispatch(fetchVisits.request(toRange(loadRange, today)));
    dispatch(fetchSummary.request({ date: today, doctorId: summaryDoctor || undefined }));
  }, [dispatch, today, loadRange, summaryDoctor]);

  useEffect(() => refresh(), [refresh]);
  useInterval(() => {
    refresh();
    reloadDoctors();
  }, refreshEveryMs);

  // A token (from the dialog), a status move or a paper prescription (which may complete the
  // visit) changes the queue and the counts.
  const changed = notice && (notice.kind === "visitAction" || notice.kind === "upload") ? notice : null;
  useEffect(() => {
    if (changed) refresh();
  }, [changed, refresh]);
  useEffect(() => {
    if (issuedCount > 0) refresh();
  }, [issuedCount, refresh]);

  const rows = useMemo(
    () => (today ? visits.data.map((v) => toVisitRow(v, today, departmentNames)) : []),
    [visits.data, today, departmentNames],
  );
  const visible = useMemo(() => (today ? filterRows(rows, filters, today) : []), [rows, filters, today]);
  const nowHour = now ? hourInIndia(now) : null;
  const week = useMemo(() => {
    const days = today ? toWeekDays(today) : [];
    return { days, hours: toWeekHours(visible, days, nowHour) };
  }, [visible, today, nowHour]);
  const takings = useMemo(
    () => (today ? toTakings(visits.data, today, filters.doctorId) : { total: 0, cash: 0, upi: 0 }),
    [visits.data, today, filters.doctorId],
  );

  const selected = rows.find((r) => r.visitId === selectedId) ?? null;
  const onToastClose = useCallback(() => dispatch(clearNotice()), [dispatch]);
  const filterSummary: FilterSummary = {
    label: toResultLabel(visible.length),
    isFiltered: isFiltered(filters, INITIAL_FILTERS),
    onClear: () => setFilters(INITIAL_FILTERS),
  };

  return {
    isLoading: !today || visits.status === "idle" || (visits.status === "loading" && visits.data.length === 0),
    error: toErrorMessage(visits.error ?? summary.error, errors),
    today,
    clockLabel: now ? formatInIndia(now, locale, clockFormat) : null,
    stats: toStatCards(summary.data, takings),
    viewMode,
    onViewModeChange: setViewMode,
    filters,
    onFiltersChange: (change: Partial<AppointmentFilters>) => setFilters((current) => ({ ...current, ...change })),
    filterSummary,
    doctorFilters: doctorsToday.doctors.map((d) => ({ id: d.staffId, name: d.fullName })),
    doctorsToday: doctorsToday.view,
    onRetryDoctors: reloadDoctors,
    rows: visible,
    week,
    selected,
    onSelect: (id: string | null) => setSelectedId((current) => (current === id ? null : id)),
    booking: {
      preset: booking,
      onOpen: () => setBooking({ doctorId: null, move: null }),
      onWalkIn: (doctorId: string) => setBooking({ doctorId, move: null }),
      /** Another sitting for the same patient: the dialog starts at the doctor step. */
      onMove: (row: VisitRow) =>
        setBooking({
          doctorId: row.doctorId,
          move: {
            visitId: row.visitId,
            patient: { patientId: row.patientId, name: row.patientName, meta: row.ageGender, isOwner: false, phone: row.phoneE164 },
          },
        }),
      onClose: () => setBooking(null),
      /** VISIT_EXISTS: close the dialog and open the visit the patient already has. */
      onShowVisit: (existing: ExistingVisit) => {
        const row = findExistingVisit(rows, existing);
        setBooking(null);
        if (!row) return;
        setFilters(INITIAL_FILTERS);
        setSelectedId(row.visitId);
      },
    },
    toast: {
      show: notice !== null,
      message: toToastMessage(notice),
      onClose: onToastClose,
    },
  };
}

/** The selected visit's panel: moves, fee box, vitals, papers and history sharing. */
export function useVisitDetails(row: VisitRow | null) {
  const dispatch = useAppDispatch();
  const { orderedTests, vitalsTemplates, visitVitals, mutations, saved } = useAppSelector((s) => s.frontdeskAppointments);
  const visitId = row?.visitId ?? null;
  const doctorId = row?.doctorId ?? null;

  // The vitals the visit's doctor wants (their template, loaded once per doctor), and what is recorded.
  const hasTemplate = doctorId !== null && doctorId in vitalsTemplates;
  useEffect(() => {
    if (doctorId && !hasTemplate) dispatch(fetchVitalsTemplate.request(doctorId));
  }, [dispatch, doctorId, hasTemplate]);
  // Again after every save (the counter changes only then, so closing a toast reloads nothing).
  useEffect(() => {
    if (visitId) dispatch(fetchVisitVitals.request(visitId));
  }, [dispatch, visitId, saved.vitals]);
  // The tests the doctor ordered, once the visit has reached the doctor; again after every upload.
  const showsTests = row?.hasOrderedTests ?? false;
  useEffect(() => {
    if (visitId && showsTests) dispatch(fetchOrderedTests.request(visitId));
  }, [dispatch, visitId, showsTests, saved.upload]);

  const fields = useMemo(() => toVitalFields(doctorId ? vitalsTemplates[doctorId] : null), [doctorId, vitalsTemplates]);
  const vitalsHere = visitVitals.visitId === visitId;
  const testsHere = orderedTests.visitId === visitId;
  // Files picked but refused before sending (type, size, count), by visit.
  const [pickError, setPickError] = useState<{ visitId: string; message: string } | null>(null);

  return {
    /** Each form's key: changes only when that form's own save went through, which resets it. */
    formKeys: saved,
    busyAction: isBusyIn(mutations, "visitAction", visitId),
    isSavingPayment: isBusyIn(mutations, "payment", visitId),
    isSavingVitals: isBusyIn(mutations, "vitals", visitId),
    isUploading: isBusyIn(mutations, "upload", visitId),
    error: errorIn(mutations, ["visitAction", "payment", "vitals", "upload"], visitId),
    uploadError: pickError && pickError.visitId === visitId ? pickError.message : null,
    tests: {
      isLoading: !testsHere || (orderedTests.status === "loading" && orderedTests.data.length === 0),
      error: testsHere ? toErrorMessage(orderedTests.error, papers.testsErrors) : null,
      tests: testsHere ? orderedTests.data : [],
    },
    vitals: {
      fields,
      isLoading: !vitalsHere || (visitVitals.status === "loading" && visitVitals.data.length === 0),
      recorded: vitalsHere ? toRecordedVitals(visitVitals.data, fields) : [],
    },
    history: {
      isSendingOtp: isBusyIn(mutations, "historyOtp", visitId),
      isOtpSent: mutations.historyOtp.status === "succeeded" && mutations.historyOtp.visitId === visitId,
      isSaving: isBusyIn(mutations, "history", visitId),
      error: errorIn(mutations, ["historyOtp", "history"], visitId),
    },
    onAction: (r: VisitRow, action: VisitAction) => dispatch(actOnVisit.request({ visitId: r.visitId, action })),
    onPayment: (r: VisitRow, body: PaymentBody) => dispatch(recordPayment.request({ visitId: r.visitId, body })),
    onSaveVitals: (r: VisitRow, values: Record<string, string>) => {
      const readings = toReadings(values, fields);
      if (!readings) return;
      dispatch(saveVitals.request({ appointmentId: r.visitId, patientId: r.patientId, patientName: r.patientName, readings }));
    },
    onUpload: (r: VisitRow, kind: UploadKind, files: File[], investigationId?: string) => {
      const problem = toUploadError(files);
      setPickError(problem ? { visitId: r.visitId, message: problem } : null);
      if (!problem) dispatch(uploadPapers.request({ visitId: r.visitId, kind, files, investigationId }));
    },
    onSendHistoryOtp: (r: VisitRow, recaptchaContainerId: string) => {
      if (mutations.history.status === "failed") dispatch(clearMutation("history"));
      dispatch(sendHistoryOtp.request({ visitId: r.visitId, phone: r.phoneE164, recaptchaContainerId }));
    },
    onHistoryChange: (r: VisitRow, change: HistoryChange) =>
      dispatch(changeHistorySharing.request({ visitId: r.visitId, patientId: r.patientId, phone: r.phoneE164, name: r.patientName, change })),
  };
}
