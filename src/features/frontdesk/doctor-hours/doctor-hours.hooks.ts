import { useCallback, useEffect, useMemo, useState } from "react";
import { DOCTOR_HOURS_CONFIG } from "@/config/frontdesk/doctor-hours.config";
import { HOURS_CONFIG } from "@/config/hours.config";
import { useDeskDoctors } from "@/features/frontdesk/doctors/doctors.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useToday } from "@/hooks/time.hooks";
import { addDaysISO } from "@/utils/date.utils";
import {
  emptyOverrideDraft,
  toAvailabilityBody,
  toOverrideRequest,
  toOverrideRows,
  toWeekDraft,
  toWeekRows,
  withAddedShift,
  withDayToggled,
  withoutShift,
  withShift,
  type OverrideDraft,
  type Shift,
  type WeekDraft,
} from "@/utils/hours.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import {
  createDateChange,
  deleteDateChange,
  dismissHoursChange,
  fetchDateChanges,
  fetchWeek,
  saveWeek,
} from "./doctor-hours.actions";

const { toasts, errors, saveErrors, weekSubtitle } = DOCTOR_HOURS_CONFIG;

/** The Doctor hours page: pick a doctor, then edit their usual week and date changes. */
export function useDoctorHours() {
  const dispatch = useAppDispatch();
  const { staffId: loadedFor, availability, overrides, save } = useAppSelector((s) => s.frontdeskDoctorHours);
  const today = useToday();
  // The desk's doctor list (contract §5.1) names every doctor of the facility, whatever the day.
  const { doctors: deskDoctors, view: doctorsView } = useDeskDoctors(today);
  const [chosenId, setChosenId] = useState<string | null>(null);
  // Edits belong to one doctor: picking another starts from that doctor's saved week.
  const [edits, setEdits] = useState<{ staffId: string; draft: WeekDraft } | null>(null);
  const [form, setForm] = useState<OverrideDraft | null>(null);

  const staffId = chosenId ?? deskDoctors[0]?.staffId ?? null;
  useEffect(() => {
    if (!staffId || !today) return;
    dispatch(fetchWeek.request(staffId));
    dispatch(fetchDateChanges.request({ staffId, from: today, to: addDaysISO(today, HOURS_CONFIG.overridesAheadDays) }));
  }, [dispatch, staffId, today]);

  const isCurrent = loadedFor === staffId;
  const saved = useMemo(() => toWeekDraft(isCurrent ? availability.data : []), [isCurrent, availability.data]);
  const draft = edits && edits.staffId === staffId ? edits.draft : saved;
  const rows = useMemo(() => toWeekRows(draft), [draft]);
  const edit = (next: WeekDraft) => {
    if (staffId) setEdits({ staffId, draft: next });
  };
  const doctor = deskDoctors.find((d) => d.staffId === staffId) ?? null;
  const overrideForm = form ?? emptyOverrideDraft(today ?? "");
  const onDismissToast = useCallback(() => dispatch(dismissHoursChange()), [dispatch]);

  return {
    isLoading: !today || doctorsView.isLoading,
    doctorsError: doctorsView.error,
    doctors: deskDoctors.map((d) => ({ id: d.staffId, name: d.fullName })),
    staffId,
    onDoctorChange: (id: string) => {
      setChosenId(id);
      setForm(null);
    },
    loadError: isCurrent ? toErrorMessage(availability.error ?? overrides.error, errors) : null,
    week: {
      subtitle: fillTemplate(weekSubtitle, { name: doctor?.fullName ?? "" }),
      rows,
      isValid: rows.every((r) => r.error === null),
      isSaving: save.status === "loading" && save.change === "week",
      onToggleDay: (dayOfWeek: number, working: boolean) => edit(withDayToggled(draft, dayOfWeek, working)),
      onShiftChange: (dayOfWeek: number, index: number, shift: Shift) => edit(withShift(draft, dayOfWeek, index, shift)),
      onAddShift: (dayOfWeek: number) => edit(withAddedShift(draft, dayOfWeek)),
      onRemoveShift: (dayOfWeek: number, index: number) => edit(withoutShift(draft, dayOfWeek, index)),
      onSave: () => {
        if (!staffId) return;
        dispatch(saveWeek.request({ staffId, slots: toAvailabilityBody(draft) }));
        setEdits(null);
      },
    },
    dateChanges: {
      rows: isCurrent ? toOverrideRows(overrides.data) : [],
      minDate: today ?? "",
      form: overrideForm,
      isSaving: save.status === "loading" && save.change === "overrideSaved",
      onFormChange: (patch: Partial<OverrideDraft>) => setForm({ ...overrideForm, ...patch }),
      onSubmit: () => {
        if (!staffId || !overrideForm.overrideDate) return;
        dispatch(createDateChange.request({ staffId, body: toOverrideRequest(overrideForm) }));
        setForm({ ...overrideForm, reason: "" });
      },
      onDelete: (overrideId: string) => dispatch(deleteDateChange.request(overrideId)),
    },
    saveError: toErrorMessage(save.status === "failed" ? save.error : null, saveErrors),
    toast: {
      show: save.status === "succeeded" && save.change !== null,
      message: save.change ? toasts[save.change] : "",
      onClose: onDismissToast,
    },
  };
}
