import { BLOOD_GROUPS, BOOKING_CONFIG, RELATIONSHIPS } from "@/config/frontdesk/booking.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { GENDERS } from "@/constants/enums";
import type { DoctorOption } from "@/features/frontdesk/doctors/doctors.types";
import type { Visit } from "@/features/frontdesk/appointments/appointments.types";
import { formatISODate, toISODate } from "@/utils/date.utils";
import { joinParts, toAgeLabel, toDateTimeLabel, toGenderLabel, toTokenLabel } from "@/utils/frontdesk.utils";
import { toE164Loose } from "@/utils/phone.utils";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  BookingState,
  CalendarCell,
  IssueResult,
  MonthView,
  NewPatientDraft,
  PatientOption,
  PhoneLookupView,
  PhoneRecord,
  RegisterPatientRequest,
  SlipView,
} from "./booking.types";

const { locale } = FRONTDESK_COMMON;

/** Whether the typed number has enough digits for a search (the backend wants the whole number). */
export function isWholePhone(phone: string): boolean {
  return phone.replace(/\D/g, "").length >= BOOKING_CONFIG.minPhoneDigits;
}

/** The key a search is remembered under: the number as the backend will read it. */
export const toLookupKey = (phone: string) => toE164Loose(phone) ?? phone.trim();

export function doctorsIn(doctors: DoctorOption[], department: string): DoctorOption[] {
  return department === "" ? doctors : doctors.filter((d) => d.department === department);
}

export function toPatientOption(record: PhoneRecord, phone: string): PatientOption {
  return {
    patientId: record.patientId,
    name: record.fullName,
    meta: joinParts([toAgeLabel(record.age), toGenderLabel(record.gender), BOOKING_CONFIG.relationships[record.relationship]]),
    isOwner: record.owner,
    phone,
  };
}

export function toPhoneLookupView(lookup: BookingState["lookup"]): PhoneLookupView {
  const { booking, lookupErrors } = BOOKING_CONFIG;
  const data = lookup.data;
  return {
    isLoading: lookup.status === "loading",
    error: toErrorMessage(lookup.error, lookupErrors),
    phone: data?.phone ?? null,
    emptyNote: data && data.records.length === 0 ? (data.accountExists ? booking.accountNoRecords : booking.noRecords) : null,
    records: data ? data.records.map((r) => toPatientOption(r, data.phone)) : [],
    hasOwner: data?.records.some((r) => r.owner) ?? false,
  };
}

export const emptyPatientDraft: NewPatientDraft = {
  fullName: "",
  gender: "",
  relationship: "",
  ageInput: "age",
  ageYears: "",
  dateOfBirth: "",
  bloodGroup: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
};

const pick = <T extends string>(list: readonly T[], value: string): T | undefined => list.find((item) => item === value);

/** The form as POST …/desk/patients takes it; null while something required is missing. */
export function toRegisterRequest(draft: NewPatientDraft, phone: string): RegisterPatientRequest | null {
  const fullName = draft.fullName.trim();
  const gender = pick(GENDERS, draft.gender);
  const relationship = pick(RELATIONSHIPS, draft.relationship);
  const age = Number(draft.ageYears);
  const hasAge = draft.ageInput === "age" && draft.ageYears.trim() !== "" && Number.isInteger(age) && age >= 0 && age <= 120;
  const hasDob = draft.ageInput === "dateOfBirth" && draft.dateOfBirth !== "";
  const emergencyPhone = draft.emergencyContactPhone.trim();
  // An emergency number, when given, must be whole like any other phone (contract §6.2).
  if (!fullName || !gender || !relationship || !(hasAge || hasDob) || (emergencyPhone && !isWholePhone(emergencyPhone))) {
    return null;
  }
  return {
    phone,
    fullName,
    gender,
    relationship,
    ...(hasAge ? { ageYears: age } : { dateOfBirth: draft.dateOfBirth }),
    bloodGroup: pick(BLOOD_GROUPS, draft.bloodGroup),
    emergencyContactName: draft.emergencyContactName.trim() || undefined,
    emergencyContactPhone: emergencyPhone || undefined,
  };
}

/** "Back to Patient", for a finished step in the stepper. */
export function toStepLabel(step: string): string {
  return fillTemplate(BOOKING_CONFIG.booking.goToStep, { step });
}

/* ---- Date picker ---- */

export function toMonthView(iso: string): MonthView {
  const [year, month] = iso.split("-").map(Number);
  return { year, month: month - 1 };
}

export function shiftMonth({ year, month }: MonthView, delta: number): MonthView {
  const index = year * 12 + month + delta;
  return { year: Math.floor(index / 12), month: index % 12 };
}

export function toMonthLabel({ year, month }: MonthView): string {
  return new Intl.DateTimeFormat(locale, BOOKING_CONFIG.calendarPicker.monthFormat).format(new Date(year, month, 1));
}

/** The month's day cells, Sunday first, with blanks before the 1st. */
export function toMonthGrid({ year, month }: MonthView, today: string, selected: string | null): CalendarCell[] {
  const { dayFormat } = BOOKING_CONFIG.calendarPicker;
  const blank: CalendarCell = { date: null, label: "", ariaLabel: "", isToday: false, isSelected: false, isPast: false };
  const leading = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells: CalendarCell[] = Array.from({ length: leading }, () => blank);
  for (let day = 1; day <= days; day++) {
    const date = toISODate(new Date(year, month, day));
    cells.push({
      date,
      label: String(day),
      ariaLabel: formatISODate(date, locale, dayFormat),
      isToday: date === today,
      isSelected: date === selected,
      isPast: date < today,
    });
  }
  return cells;
}

/* ---- Token slip ---- */

/** What the slip shows: the number large, then who, with whom, where and when. */
export function toSlipView(issued: IssueResult, doctor: DoctorOption | null, today: string): SlipView {
  const { slip } = BOOKING_CONFIG;
  const { labels } = FRONTDESK_COMMON;
  const visit: Visit = issued.visit;
  const kind = visit.bookingKind === "TOKEN_WALK_IN" ? BOOKING_CONFIG.booking.kinds.walkIn : BOOKING_CONFIG.booking.kinds.phone;
  return {
    token: toTokenLabel(visit.token),
    rows: [
      { key: "patient", label: slip.rows.patient, value: visit.patient.fullName },
      { key: "doctor", label: slip.rows.doctor, value: visit.doctor.fullName },
      { key: "room", label: slip.rows.room, value: doctor?.room ?? labels.noValue },
      { key: "when", label: slip.rows.when, value: toDateTimeLabel(visit.date, visit.time, today) },
      { key: "kind", label: slip.rows.kind, value: kind },
    ],
    note: issued.replacedVisitId ? (issued.moveFailed ? slip.moveFailed : slip.moved) : null,
    isWarning: issued.moveFailed,
  };
}
