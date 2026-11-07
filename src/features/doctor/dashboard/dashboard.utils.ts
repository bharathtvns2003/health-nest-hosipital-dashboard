import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { formatInstantTime, formatISODate, hourInIndia, toHourMinute } from "@/utils/date.utils";
import { toPercentOf, toScaleMax } from "@/utils/chart.utils";
import { joinPath } from "@/utils/path.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  AppointmentStatus,
  DashboardStats,
  Kpi,
  QueueAction,
  QueueItem,
  QueueRow,
  WeekBar,
  WeekChartDay,
} from "./dashboard.types";

export function toQueueAction(status: AppointmentStatus): QueueAction {
  if (status === "IN_PROGRESS") return "resume";
  if (status === "CHECKED_IN" || status === "WAITING") return "open";
  return "cancel";
}

const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** How late a patient who hasn't arrived is at `now` ("HH:mm", IST), or null. */
export function toLateLabel(item: QueueItem, now: string | null): string | null {
  if (!now || item.status !== "SCHEDULED") return null;
  const late = minutesOf(now) - minutesOf(item.scheduledTime);
  if (late < DASHBOARD_CONFIG.lateAfterMinutes) return null;
  const { lateMinutes, lateHours } = DASHBOARD_CONFIG.labels;
  return late < 60
    ? fillTemplate(lateMinutes, { minutes: late })
    : fillTemplate(lateHours, { hours: Math.floor(late / 60), minutes: late % 60 });
}

/** The queue in the order the doctor works through it; ties keep the slot order. */
export function sortQueue(items: QueueItem[]): QueueItem[] {
  const order: readonly string[] = DASHBOARD_CONFIG.queueOrder;
  const rank = (item: QueueItem) => order.indexOf(item.status);
  const arrival = (item: QueueItem) => item.checkedInAt ?? "";
  return [...items].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (a.status === "CHECKED_IN" || a.status === "WAITING" ? arrival(a).localeCompare(arrival(b)) : 0) ||
      a.scheduledTime.localeCompare(b.scheduledTime),
  );
}

export function toQueueRow(item: QueueItem, resumeId: string | null, now: string | null): QueueRow {
  const { labels, locale } = DASHBOARD_CONFIG;
  const status = DOCTOR_COMMON_CONFIG.appointmentStatuses[item.status];
  return {
    ...item,
    number: item.queueNumber === null ? labels.noValue : String(item.queueNumber),
    time: toHourMinute(item.scheduledTime),
    checkedInLabel: item.checkedInAt
      ? fillTemplate(labels.checkedInAt, { time: formatInstantTime(item.checkedInAt, locale) })
      : null,
    complaint: item.chiefComplaint ?? labels.noComplaint,
    statusLabel: status.label,
    statusTone: status.tone,
    action: toQueueAction(item.status),
    summaryHref: joinPath(DOCTOR_ROUTES.summary, item.appointmentId),
    resumeHref: resumeId ? joinPath(DOCTOR_ROUTES.consultation, resumeId) : null,
    lateLabel: toLateLabel(item, now),
  };
}

export function toKpis(stats: DashboardStats | null): Kpi[] {
  const { labels, waitingTrend } = DASHBOARD_CONFIG;
  if (!stats) return [];
  const minutes = Math.round(stats.avgConsultTimeSeconds / 60);
  return [
    { id: "patientsToday", value: String(stats.patientsToday) },
    {
      id: "waiting",
      value: String(stats.waiting),
      ...(stats.waiting > 0 ? { trend: waitingTrend, tone: "warn" as const } : {}),
    },
    { id: "avgConsult", value: minutes > 0 ? fillTemplate(labels.avgMinutes, { minutes }) : labels.noValue },
  ];
}

export function toWeekBars(week: WeekChartDay[], today: string | null): WeekBar[] {
  const { locale, weekdayFormat, weekdayLongFormat, labels } = DASHBOARD_CONFIG;
  const scale = toScaleMax(week.map((d) => d.count));
  return week.map((day) => ({
    date: day.date,
    label: formatISODate(day.date, locale, weekdayFormat),
    ariaLabel: fillTemplate(labels.weekBarLabel, {
      day: formatISODate(day.date, locale, weekdayLongFormat),
      count: day.count,
    }),
    heightPercent: toPercentOf(day.count, scale),
    isToday: day.date === today,
  }));
}

export function toGreeting(now: Date | null): string {
  const { greetings, greetingHours } = DASHBOARD_CONFIG;
  if (!now) return greetings.neutral;
  const hour = hourInIndia(now);
  if (hour >= greetingHours.evening) return greetings.evening;
  if (hour >= greetingHours.afternoon) return greetings.afternoon;
  return greetings.morning;
}

export function toTitle(greeting: string, doctorName: string | undefined): string {
  return doctorName ? `${greeting}${DASHBOARD_CONFIG.labels.nameSeparator}${doctorName}` : greeting;
}
