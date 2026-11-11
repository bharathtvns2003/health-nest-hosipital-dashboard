import { APPOINTMENTS_CONFIG, STAT_IDS, VISIT_ACTIONS, VITAL_FIELDS } from "@/config/frontdesk/appointments.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { FILE_UPLOAD_CONFIG } from "@/config/upload.config";
import { addDaysISO, formatInIndia, formatISODate, formatTimeOfDay } from "@/utils/date.utils";
import { addFiles } from "@/utils/file.utils";
import {
  joinParts,
  toAgeLabel,
  toDateTimeLabel,
  toDayLabel,
  toGenderLabel,
  toTimeLabel,
  toTokenLabel,
} from "@/utils/frontdesk.utils";
import { toDisplayPhone } from "@/utils/phone.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  AppointmentFilters,
  DeskSummary,
  DeskVital,
  Notice,
  Payment,
  PaymentView,
  RecordedVitalsView,
  StatCardView,
  TemplateField,
  TimeRange,
  Visit,
  VisitAction,
  VisitRange,
  VisitRow,
  VitalFieldView,
  WeekDayView,
  WeekHourRow,
} from "./appointments.types";

const { locale, labels, timeFormat, paisePerRupee, currency } = FRONTDESK_COMMON;

const isIn = (list: readonly string[], value: string) => list.includes(value);

const hourOf = (time: string) => Number(time.slice(0, 2));

/** The days a time filter covers. */
export function toRange(range: TimeRange, today: string): VisitRange {
  const { weekDays, monthDays } = APPOINTMENTS_CONFIG;
  if (range === "today") return { from: today, to: today };
  if (range === "tomorrow") return { from: addDaysISO(today, 1), to: addDaysISO(today, 1) };
  return { from: today, to: addDaysISO(today, (range === "month" ? monthDays : weekDays) - 1) };
}

/* ---- Money ---- */

/** Whole paise -> "₹600". */
export function toRupees(paise: number): string {
  return new Intl.NumberFormat(locale, currency).format(paise / paisePerRupee);
}

/** What the desk typed in rupees -> whole paise; null when it isn't a positive amount. */
export function toPaise(rupees: string): number | null {
  const value = Number(rupees.trim());
  return Number.isFinite(value) && value > 0 ? Math.round(value * paisePerRupee) : null;
}

export function toPaymentView(payment: Payment): PaymentView {
  const { payments, paymentModes, freeReasons, payment: copy } = APPOINTMENTS_CONFIG;
  const detail =
    payment.status === "PAID" && payment.mode
      ? fillTemplate(copy.paidVia, { mode: paymentModes[payment.mode] })
      : payment.status === "FREE" && payment.freeReason
        ? fillTemplate(copy.freeAs, { reason: freeReasons[payment.freeReason] })
        : null;
  return {
    status: payment.status,
    label: payments[payment.status].label,
    tone: payments[payment.status].tone,
    amount: payment.feePaise === null ? null : toRupees(payment.feePaise),
    detail,
    feeRupees: payment.feePaise === null ? "" : String(payment.feePaise / paisePerRupee),
  };
}

/* ---- Rows ---- */

/** Which desk moves a visit allows now: status rules (§8.3–8.6) plus the day rules. */
export function toVisitActions(visit: Pick<Visit, "status" | "date">, today: string): VisitAction[] {
  const { actionStatuses } = APPOINTMENTS_CONFIG;
  const dayAllows: Record<VisitAction, boolean> = {
    checkIn: visit.date === today,
    noShow: visit.date <= today,
    cancel: true,
    complete: true,
  };
  return VISIT_ACTIONS.filter((action) => dayAllows[action] && isIn(actionStatuses[action], visit.status));
}

export function toVisitRow(visit: Visit, today: string, departmentNames: Record<string, string>): VisitRow {
  const { statuses, bookingKinds, actionStatuses, details } = APPOINTMENTS_CONFIG;
  const { patient, doctor, status } = visit;
  const age = toAgeLabel(patient.age);
  return {
    visitId: visit.visitId,
    date: visit.date,
    rawTime: visit.time,
    patientId: patient.patientId,
    patientName: patient.fullName,
    phone: toDisplayPhone(patient.phone),
    phoneE164: patient.phone,
    doctorId: doctor.staffId,
    doctorName: doctor.fullName,
    departmentName: (doctor.department && departmentNames[doctor.department]) ?? doctor.department ?? labels.noValue,
    status,
    tokenLabel: toTokenLabel(visit.token),
    time: toTimeLabel(visit.time),
    dayLabel: toDayLabel(visit.date, today),
    dateTimeLabel: toDateTimeLabel(visit.date, visit.time, today),
    meta: joinParts([age, toDisplayPhone(patient.phone)]),
    ageGender: joinParts([age, toGenderLabel(patient.gender)]),
    bookingLabel: bookingKinds[visit.bookingKind],
    checkedInLabel: visit.checkedInAt
      ? fillTemplate(details.checkedInAt, { time: formatInIndia(new Date(visit.checkedInAt), locale, timeFormat) })
      : null,
    statusLabel: statuses[status].label,
    statusTone: statuses[status].tone,
    payment: toPaymentView(visit.payment),
    actions: toVisitActions(visit, today),
    canMove: isIn(actionStatuses.move, status),
    canLogVitals: visit.date === today && isIn(actionStatuses.vitals, status),
    canUploadPast: isIn(actionStatuses.pastPrescriptions, status),
    canUploadPrescription: isIn(actionStatuses.prescription, status),
    hasOrderedTests: isIn(actionStatuses.orderedTests, status),
  };
}

/** The rows the toolbar filters and the header search leave. */
export function filterRows(rows: VisitRow[], filters: AppointmentFilters, today: string): VisitRow[] {
  const { from, to } = toRange(filters.range, today);
  const query = filters.query.trim().toLowerCase();
  const digits = query.replace(/\D/g, "");
  return rows.filter(
    (r) =>
      r.date >= from &&
      r.date <= to &&
      (filters.doctorId === "" || r.doctorId === filters.doctorId) &&
      (filters.status === "ALL" || r.status === filters.status) &&
      (query === "" ||
        r.patientName.toLowerCase().includes(query) ||
        (digits.length > 0 && r.phoneE164.replace(/\D/g, "").includes(digits))),
  );
}

export function isFiltered(filters: AppointmentFilters, initial: AppointmentFilters): boolean {
  return (Object.keys(initial) as (keyof AppointmentFilters)[]).some((key) => filters[key] !== initial[key]);
}

export function toResultLabel(count: number): string {
  const { resultCount, resultCountOne } = APPOINTMENTS_CONFIG.labels;
  return count === 1 ? resultCountOne : fillTemplate(resultCount, { count });
}

/** The visit a VISIT_EXISTS answer means: same patient, doctor, day and sitting, not yet closed. */
export function findExistingVisit(
  rows: VisitRow[],
  { patientId, doctorId, date, sittingStart }: { patientId: string; doctorId: string; date: string; sittingStart: string },
): VisitRow | null {
  const closed = ["COMPLETED", "CANCELLED", "NO_SHOW"];
  return (
    rows.find(
      (r) =>
        r.patientId === patientId && r.doctorId === doctorId && r.date === date && r.rawTime === sittingStart && !closed.includes(r.status),
    ) ?? null
  );
}

/* ---- Counts ---- */

/**
 * The day's takings: the fee of every PAID visit (contract §9), split by how it was paid. Read
 * from the queue, so it follows the doctor filter too.
 */
export function toTakings(visits: Visit[], today: string, doctorId: string) {
  const paid = visits.filter(
    (v) => v.date === today && v.payment.status === "PAID" && (doctorId === "" || v.doctor.staffId === doctorId),
  );
  const sum = (mode: string | null) =>
    paid.filter((v) => mode === null || v.payment.mode === mode).reduce((total, v) => total + (v.payment.feePaise ?? 0), 0);
  return { total: sum(null), cash: sum("CASH"), upi: sum("UPI") };
}

export function toStatCards(summary: DeskSummary | null, takings: { total: number; cash: number; upi: number }): StatCardView[] {
  if (!summary) return [];
  const values: Record<(typeof STAT_IDS)[number], string> = {
    totalBookings: String(summary.totalBookings),
    waiting: String(summary.waiting),
    completed: String(summary.completed),
    noShow: String(summary.noShow),
    takings: toRupees(takings.total),
  };
  const notes: Record<(typeof STAT_IDS)[number], Record<string, string | number>> = {
    totalBookings: { walkIns: summary.walkIns, phone: summary.phoneBookings, app: summary.appBookings },
    waiting: { count: summary.inProgress },
    completed: {},
    noShow: { count: summary.cancelled },
    takings: { cash: toRupees(takings.cash), upi: toRupees(takings.upi) },
  };
  return STAT_IDS.map((id) => {
    const { label, icon, tone } = APPOINTMENTS_CONFIG.stats[id];
    return { id, label, icon, tone, value: values[id], note: fillTemplate(APPOINTMENTS_CONFIG.statNotes[id], notes[id]) };
  });
}

/* ---- Calendar view ---- */

/** The calendar view's columns: a week from today. */
export function toWeekDays(today: string): WeekDayView[] {
  return Array.from({ length: APPOINTMENTS_CONFIG.weekDays }, (_, i) => {
    const date = addDaysISO(today, i);
    return {
      date,
      name: i < 2 ? toDayLabel(date, today) : formatISODate(date, locale, { weekday: "short" }),
      dayOfMonth: formatISODate(date, locale, { day: "numeric" }),
      isToday: i === 0,
    };
  });
}

/**
 * One row per hour (the configured span, widened to fit every visit) with each day's visits.
 * `nowHour` (IST) marks the current hour in today's column. Tokens sit at their sitting's start.
 */
export function toWeekHours(rows: VisitRow[], days: WeekDayView[], nowHour: number | null): WeekHourRow[] {
  const { from, to } = APPOINTMENTS_CONFIG.calendarHours;
  const hours = rows.map((r) => hourOf(r.rawTime));
  const first = Math.min(from, ...hours);
  const last = Math.max(to, ...hours);
  return Array.from({ length: last - first + 1 }, (_, i) => {
    const hour = first + i;
    return {
      hour,
      label: formatTimeOfDay(`${String(hour).padStart(2, "0")}:00`, locale, { hour: "numeric", hour12: true }),
      isNow: hour === nowHour,
      cells: days.map((day) => rows.filter((r) => r.date === day.date && hourOf(r.rawTime) === hour)),
    };
  });
}

/** The accessible name of a table row's patient button. */
export function toSelectLabel(row: VisitRow): string {
  return fillTemplate(APPOINTMENTS_CONFIG.table.select, { name: row.patientName });
}

/** "#4 · Dr Riya Nair" under a calendar event's name. */
export function toEventMeta(row: VisitRow): string {
  return fillTemplate(APPOINTMENTS_CONFIG.calendar.eventMeta, { token: row.tokenLabel, doctor: row.doctorName });
}

export function toEventLabel(row: VisitRow): string {
  return fillTemplate(APPOINTMENTS_CONFIG.calendar.event, {
    name: row.patientName,
    token: row.tokenLabel,
    time: row.time,
    doctor: row.doctorName,
    status: row.statusLabel,
  });
}

/** The question asked before a no-show, cancel or desk completion. */
export function toConfirmLabel(action: Exclude<VisitAction, "checkIn">, row: VisitRow): string {
  return fillTemplate(APPOINTMENTS_CONFIG.details.confirm[action], { name: row.patientName });
}

/** "1 report", "3 reports" under an ordered test. */
export function toReportsLabel(count: number): string {
  const { reports, reportsOne } = APPOINTMENTS_CONFIG.papers;
  return count === 1 ? reportsOne : fillTemplate(reports, { count });
}

/** Why picked files can't be sent (type, size, count: the backend's limits), or null when they can. */
export function toUploadError(files: File[]): string | null {
  return addFiles([], files, FILE_UPLOAD_CONFIG.maxFiles).error;
}

/* ---- Vitals ---- */

const BP_PATTERN = /^(\d{2,3})\s*\/\s*(\d{2,3})$/;

const isTemplateField = (f: unknown): f is TemplateField =>
  typeof f === "object" && f !== null && typeof (f as TemplateField).key === "string";

/**
 * The vitals form's inputs from the doctor's template (a JSON array as a string). Keys the desk
 * knows (VITAL_FIELDS) keep their checks; others are free text. No template, or an unreadable
 * one, gives the desk's usual four.
 */
export function toVitalFields(template: string | null | undefined): VitalFieldView[] {
  const known = (key: string) => VITAL_FIELDS.find((f) => f.key === key);
  const fromKnown = (f: (typeof VITAL_FIELDS)[number]): VitalFieldView => ({ ...f, min: f.min, max: f.max });
  const fallback = VITAL_FIELDS.map(fromKnown);
  if (!template) return fallback;
  try {
    const value: unknown = JSON.parse(template);
    const fields = Array.isArray(value) ? value.filter(isTemplateField) : [];
    if (fields.length === 0) return fallback;
    return fields.map((f) => {
      const rules = known(f.key);
      return rules
        ? { ...fromKnown(rules), label: f.label || rules.label, unit: f.unit ?? rules.unit }
        : { key: f.key, label: f.label || f.key, unit: f.unit ?? "", placeholder: "", isNumber: false, min: null, max: null };
    });
  } catch {
    return fallback;
  }
}

/** What is wrong with the typed vitals, one message per bad field; empty when they can be saved. */
export function toVitalErrors(values: Record<string, string>, fields: VitalFieldView[]): string[] {
  const { range, bp } = APPOINTMENTS_CONFIG.details.vitalsErrors;
  return fields.flatMap((field) => {
    const value = values[field.key]?.trim() ?? "";
    if (value === "" || field.min === null || field.max === null) return [];
    const { min, max } = field;
    if (!field.isNumber) {
      const match = BP_PATTERN.exec(value);
      const ok = match && [match[1], match[2]].every((n) => Number(n) >= min && Number(n) <= max);
      return ok ? [] : [bp];
    }
    const number = Number(value);
    return Number.isFinite(number) && number >= min && number <= max ? [] : [fillTemplate(range, { label: field.label, min, max })];
  });
}

/** The typed vitals as the JSON-object string POST /api/vitals takes; null when nothing was entered. */
export function toReadings(values: Record<string, string>, fields: VitalFieldView[]): string | null {
  const entries = fields.flatMap((field) => {
    const value = values[field.key]?.trim() ?? "";
    if (value === "") return [];
    const number = Number(value);
    return [[field.key, field.isNumber && Number.isFinite(number) ? number : value] as const];
  });
  return entries.length > 0 ? JSON.stringify(Object.fromEntries(entries)) : null;
}

/** The visit's recorded vitals, newest first, labelled with the form's fields. */
export function toRecordedVitals(vitals: DeskVital[], fields: VitalFieldView[]): RecordedVitalsView[] {
  const { reading } = APPOINTMENTS_CONFIG.details;
  return vitals.flatMap((v) => {
    let readings: Record<string, unknown>;
    try {
      readings = JSON.parse(v.readings) as Record<string, unknown>;
    } catch {
      return [];
    }
    const parts = Object.entries(readings).map(([key, value]) => {
      const field = fields.find((f) => f.key === key);
      return fillTemplate(reading, { label: field?.label ?? key, value: String(value), unit: field?.unit ?? "" }).trim();
    });
    return [{ vitalId: v.vitalId, time: formatInIndia(new Date(v.recordedAt), locale, timeFormat), text: parts.join(labels.metaSeparator) }];
  });
}

/* ---- Toast ---- */

export function toToastMessage(notice: Notice | null): string {
  if (!notice) return "";
  const { toasts } = APPOINTMENTS_CONFIG;
  if (notice.kind === "visitAction") return fillTemplate(toasts[notice.action], { name: notice.visit.patient.fullName });
  return fillTemplate(toasts[notice.kind], { name: notice.name });
}
