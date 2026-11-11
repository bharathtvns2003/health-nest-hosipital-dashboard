import { DESK_DOCTORS_CONFIG } from "@/config/frontdesk/doctors.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { formatTimeOfDay } from "@/utils/date.utils";
import { toErrorMessage, type AsyncState } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { Department, DeskDoctor, DeskSitting, DoctorOption, DoctorsView, SittingView } from "./doctors.types";

const { labels, locale } = FRONTDESK_COMMON;
const toTime = (time: string) => formatTimeOfDay(time, locale);

/** `nowTime` ("HH:mm", IST) marks today's sittings that are over; null for another day. */
export function toSittingView(sitting: DeskSitting, nowTime: string | null): SittingView {
  const { range, meta } = DESK_DOCTORS_CONFIG.sittings;
  return {
    start: sitting.start,
    label: fillTemplate(range, { start: toTime(sitting.start), end: toTime(sitting.end) }),
    meta: fillTemplate(meta, { issued: sitting.tokensIssued, next: sitting.nextToken, waiting: sitting.waiting }),
    nextToken: sitting.nextToken,
    isOver: nowTime !== null && sitting.end.slice(0, 5) <= nowTime,
  };
}

export function toDoctorOption(doctor: DeskDoctor, nowTime: string | null): DoctorOption {
  const presence = DESK_DOCTORS_CONFIG.presences[doctor.currentStatus];
  const room = doctor.roomNumber ? fillTemplate(DESK_DOCTORS_CONFIG.room, { room: doctor.roomNumber }) : null;
  return {
    staffId: doctor.staffId,
    name: doctor.fullName,
    department: doctor.department,
    departmentName: doctor.departmentName ?? labels.noValue,
    specialty: doctor.specialty ?? labels.noValue,
    meta: [doctor.departmentName, room].filter(Boolean).join(labels.metaSeparator) || labels.noValue,
    room: doctor.roomNumber,
    presenceLabel: presence.label,
    presenceTone: presence.tone,
    sittings: doctor.sittings.map((s) => toSittingView(s, nowTime)),
  };
}

/** One day's doctors; `nowTime` is set only for today. */
export function toDoctorsView(entry: AsyncState<DeskDoctor[]> | undefined, nowTime: string | null): DoctorsView {
  return {
    isLoading: !entry || (entry.status === "loading" && entry.data.length === 0),
    error: toErrorMessage(entry?.error ?? null, DESK_DOCTORS_CONFIG.errors),
    doctors: (entry?.data ?? []).map((d) => toDoctorOption(d, nowTime)),
  };
}

/** Department code -> name. */
export function toDepartmentNames(departments: Department[]): Record<string, string> {
  return Object.fromEntries(departments.map((d) => [d.code, d.name]));
}
