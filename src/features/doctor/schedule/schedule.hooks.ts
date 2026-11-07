import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { SCHEDULE_CONFIG } from "@/config/doctor/schedule.config";
import { useDoctorProfile } from "@/features/doctor/profile/profile.hooks";
import { useStoredSession } from "@/hooks/session.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useNow } from "@/hooks/time.hooks";
import { addDaysISO, timeInIndia, todayInIndia } from "@/utils/date.utils";
import { joinPath } from "@/utils/path.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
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
import type { OverrideDraft, ScheduleTab, Shift, SlotView, WeekDraft } from "./schedule.types";
import {
  toAvailabilityBody,
  toBlockRangeLabel,
  toBlockRequest,
  toBlockedRanges,
  toDayTitle,
  toOverrideRequest,
  toOverrideRows,
  toSlotViews,
  toWeekDraft,
  toWeekRows,
  toastFor,
  toggleSelection,
} from "./schedule.utils";

/** The day grid: move between dates, block a run of open slots, unblock. */
function useDayView(today: string | null, now: string | null) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { date: loadedDate, day, save } = useAppSelector((s) => s.schedule);
  const [date, setDate] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [reason, setReason] = useState("");
  const current = date ?? today;

  useEffect(() => {
    if (current) dispatch(fetchDay.request(current));
  }, [dispatch, current]);

  // A block or unblock changes the grid: load it again.
  const changedGrid = save.status === "succeeded" && (save.change === "block" || save.change === "unblock");
  useEffect(() => {
    if (changedGrid && current) dispatch(fetchDay.request(current));
  }, [dispatch, changedGrid, current]);

  const data = loadedDate === current ? day.data : null;
  const isPast = Boolean(current && today && current < today);
  const isToday = current === today;
  const nowToday = isToday ? now : null;
  const slots = useMemo(() => toSlotViews(data, selected, isPast, nowToday), [data, selected, isPast, nowToday]);
  const go = (next: string) => {
    setDate(next);
    setSelected([]);
  };

  return {
    date: current ?? "",
    title: current ? toDayTitle(current) : "",
    isToday,
    isPast,
    isLoading: day.status === "loading" && !data,
    error: toErrorMessage(day.error, SCHEDULE_CONFIG.errors),
    slots,
    slotLength: data ? fillTemplate(SCHEDULE_CONFIG.day.slotLength, { minutes: data.slotDurationMinutes }) : null,
    summary: data?.summary ?? null,
    isWorkingDay: (data?.slots.length ?? 0) > 0,
    blocked: isPast ? [] : toBlockedRanges(data),
    selectionLabel: toBlockRangeLabel(data, selected),
    reason,
    isSaving: save.status === "loading" && (save.change === "block" || save.change === "unblock"),
    onPrevious: () => current && go(addDaysISO(current, -1)),
    onNext: () => current && go(addDaysISO(current, 1)),
    onToday: () => today && go(today),
    onPickDate: (value: string) => value && go(value),
    onSlot: (slot: SlotView, index: number) => {
      if (slot.status === "AVAILABLE") setSelected((s) => toggleSelection(s, index));
      else if (slot.appointmentId) router.push(joinPath(DOCTOR_ROUTES.summary, slot.appointmentId));
    },
    onReason: setReason,
    onClearSelection: () => setSelected([]),
    onBlock: () => {
      const request = data ? toBlockRequest(data, selected, reason) : null;
      if (!request) return;
      dispatch(blockSlots.request(request));
      setSelected([]);
      setReason("");
    },
    onUnblock: (blockIds: string[]) => dispatch(unblockSlots.request(blockIds)),
  };
}

/** The usual week, edited as shifts per weekday and saved in one PUT. */
function useWeeklyHours(staffId: string | null) {
  const dispatch = useAppDispatch();
  const { availability, save } = useAppSelector((s) => s.schedule);
  const { profile } = useDoctorProfile();
  const [edits, setEdits] = useState<WeekDraft | null>(null);

  useEffect(() => {
    if (staffId) dispatch(fetchAvailability.request(staffId));
  }, [dispatch, staffId]);

  const draft = useMemo(() => edits ?? toWeekDraft(availability.data), [edits, availability.data]);
  const rows = useMemo(() => toWeekRows(draft), [draft]);
  const setDay = (dayOfWeek: number, shifts: Shift[]) => setEdits({ ...draft, [dayOfWeek]: shifts });
  const { defaultShift, nextShiftEnd } = SCHEDULE_CONFIG;

  return {
    isLoading: availability.status === "loading" && !availability.data.length,
    error: toErrorMessage(availability.error, SCHEDULE_CONFIG.errors),
    subtitle: fillTemplate(SCHEDULE_CONFIG.week.subtitle, { minutes: profile?.slotDurationMinutes ?? "" }),
    rows,
    isValid: rows.every((r) => r.error === null),
    isSaving: save.status === "loading" && save.change === "week",
    onToggleDay: (dayOfWeek: number, working: boolean) => setDay(dayOfWeek, working ? [] : [{ ...defaultShift }]),
    onShiftChange: (dayOfWeek: number, index: number, shift: Shift) =>
      setDay(dayOfWeek, draft[dayOfWeek].map((s, i) => (i === index ? shift : s))),
    onAddShift: (dayOfWeek: number) => {
      const last = draft[dayOfWeek].at(-1);
      setDay(dayOfWeek, [...draft[dayOfWeek], { start: last?.end ?? defaultShift.start, end: nextShiftEnd }]);
    },
    onRemoveShift: (dayOfWeek: number, index: number) => setDay(dayOfWeek, draft[dayOfWeek].filter((_, i) => i !== index)),
    onSave: () => {
      if (!staffId) return;
      dispatch(saveAvailability.request({ staffId, slots: toAvailabilityBody(draft) }));
      setEdits(null);
    },
  };
}

/** One-off date changes for the next year. */
function useDateChanges(staffId: string | null, today: string | null) {
  const dispatch = useAppDispatch();
  const { overrides, save } = useAppSelector((s) => s.schedule);
  const { defaultShift } = SCHEDULE_CONFIG;
  const [form, setForm] = useState<Omit<OverrideDraft, "overrideDate"> & { overrideDate: string | null }>({
    overrideDate: null,
    overrideType: "DAY_OFF",
    start: defaultShift.start,
    end: defaultShift.end,
    reason: "",
  });

  useEffect(() => {
    if (staffId && today) {
      dispatch(fetchOverrides.request({ staffId, from: today, to: addDaysISO(today, SCHEDULE_CONFIG.overridesAheadDays) }));
    }
  }, [dispatch, staffId, today]);

  const rows = useMemo(() => toOverrideRows(overrides.data), [overrides.data]);
  const overrideDate = form.overrideDate ?? today ?? "";

  return {
    isLoading: overrides.status === "loading" && !overrides.data.length,
    error: toErrorMessage(overrides.error, SCHEDULE_CONFIG.errors),
    rows,
    minDate: today ?? "",
    form: { ...form, overrideDate },
    isSaving: save.status === "loading" && save.change === "overrideSaved",
    onFormChange: (patch: Partial<OverrideDraft>) => setForm((f) => ({ ...f, ...patch })),
    onSubmit: () => {
      if (!staffId || !overrideDate) return;
      dispatch(createOverride.request({ staffId, body: toOverrideRequest({ ...form, overrideDate }) }));
      setForm((f) => ({ ...f, reason: "" }));
    },
    onDelete: (overrideId: string) => dispatch(deleteOverride.request(overrideId)),
  };
}

/** The Schedule page: three tabs, one toast and one error line for whatever was saved last. */
export function useSchedule() {
  const dispatch = useAppDispatch();
  const session = useStoredSession();
  const save = useAppSelector((s) => s.schedule.save);
  const [tab, setTab] = useState<ScheduleTab>("day");
  // The clock decides which of today's slots have passed, so it ticks while the page is open.
  const now = useNow(SCHEDULE_CONFIG.clockTickMs);
  const today = now ? todayInIndia(now) : null;
  const staffId = session?.staffId ?? null;
  const onDismissToast = useCallback(() => dispatch(dismissChange()), [dispatch]);

  return {
    tab,
    onTab: setTab,
    day: useDayView(today, now ? timeInIndia(now) : null),
    week: useWeeklyHours(staffId),
    overrides: useDateChanges(staffId, today),
    toast: toastFor(save.change),
    showToast: save.status === "succeeded" && save.change !== null,
    saveError: toErrorMessage(save.error, SCHEDULE_CONFIG.saveErrors),
    onDismissToast,
  };
}
