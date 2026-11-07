import { ANALYTICS_CONFIG, GENDER_BUCKETS } from "@/config/doctor/analytics.config";
import { addDaysISO, formatDayMonthYear, parseISODate, startOfWeek, toISODate } from "@/utils/date.utils";
import { toPercentOf, toScaleMax } from "@/utils/chart.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { Analytics, AnalyticsKpi, AnalyticsPreset, AnalyticsRange, Bucket, DonutView, HistogramBar } from "./analytics.types";

const { labels, scaleStep } = ANALYTICS_CONFIG;

/** The last `preset` days, ending today. */
export function toPresetRange(preset: AnalyticsPreset, today: string): AnalyticsRange {
  return { from: addDaysISO(today, -(Number(preset) - 1)), to: today };
}

export function toRangeLabel(range: AnalyticsRange): string {
  const { locale } = ANALYTICS_CONFIG;
  return fillTemplate(labels.range, {
    from: formatDayMonthYear(range.from, locale),
    to: formatDayMonthYear(range.to, locale),
  });
}

/**
 * `labelEvery` > 1 keeps every nth label under a long chart (the bar still has its aria-label).
 * `ariaTemplate` words each bar's text alternative and hover tooltip.
 */
export function toHistogram(buckets: Bucket[], labelEvery = 1, ariaTemplate: string = labels.barLabel): HistogramBar[] {
  const scale = toScaleMax(buckets.map((b) => b.count), scaleStep);
  return buckets.map((b, i) => ({
    key: `${b.label}-${i}`,
    label: i % labelEvery === 0 ? b.label : "",
    value: b.count,
    heightPercent: toPercentOf(b.count, scale),
    ariaLabel: fillTemplate(ariaTemplate, { label: b.label, value: b.count }),
  }));
}

export type SeriesGrouping = "day" | "week" | "month";

/** Sums daily counts into buckets keyed by `keyOf`, in date order. */
function groupDays(days: Analytics["consultationsPerDay"], keyOf: (date: Date) => string): { key: string; count: number }[] {
  const groups = new Map<string, number>();
  for (const d of days) {
    const key = keyOf(parseISODate(d.date));
    groups.set(key, (groups.get(key) ?? 0) + d.count);
  }
  return [...groups].map(([key, count]) => ({ key, count }));
}

/** Consultations over the range: a bar per day, per week, or per month as the range grows. */
export function toConsultationSeries(data: Analytics): { grouping: SeriesGrouping; bars: HistogramBar[] } {
  const { locale, dayLabelFormat, monthLabelFormat, maxDayLabels, groupWeeklyFrom, groupMonthlyFrom } = ANALYTICS_CONFIG;
  const days = data.consultationsPerDay;
  const dayFormat = new Intl.DateTimeFormat(locale, dayLabelFormat);
  const every = (count: number) => Math.max(1, Math.ceil(count / maxDayLabels));

  if (days.length < groupWeeklyFrom) {
    const buckets = days.map((d) => ({ label: dayFormat.format(parseISODate(d.date)), count: d.count }));
    return { grouping: "day", bars: toHistogram(buckets, every(buckets.length)) };
  }
  if (days.length < groupMonthlyFrom) {
    const weeks = groupDays(days, (date) => toISODate(startOfWeek(date)));
    const buckets = weeks.map((w) => ({ label: dayFormat.format(parseISODate(w.key)), count: w.count }));
    return { grouping: "week", bars: toHistogram(buckets, every(buckets.length), labels.weekBar) };
  }
  const monthFormat = new Intl.DateTimeFormat(locale, monthLabelFormat);
  const months = groupDays(days, (date) => toISODate(new Date(date.getFullYear(), date.getMonth(), 1)));
  const buckets = months.map((m) => ({ label: monthFormat.format(parseISODate(m.key)), count: m.count }));
  return { grouping: "month", bars: toHistogram(buckets, every(buckets.length)) };
}

export function toGenderBuckets(split: Bucket[]): Bucket[] {
  return GENDER_BUCKETS.map((g) => ({ label: ANALYTICS_CONFIG.genders[g], count: split.find((b) => b.label === g)?.count ?? 0 }));
}

function percentOf(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export function toKpis(data: Analytics): AnalyticsKpi[] {
  const minutes = Math.round(data.avgConsultSeconds / 60);
  return [
    { id: "consultations", value: String(data.totalConsultations) },
    { id: "patients", value: String(data.patientsVisited) },
    {
      id: "returning",
      value: data.patientsVisited ? fillTemplate(labels.percent, { value: percentOf(data.returningPatients, data.patientsVisited) }) : labels.noValue,
      trend: fillTemplate(labels.newPatients, { count: data.newPatients }),
    },
    { id: "avgConsult", value: minutes > 0 ? fillTemplate(labels.minutes, { minutes }) : labels.noValue },
  ];
}

export function toReturningDonut(data: Analytics): DonutView {
  const { returningDonut } = ANALYTICS_CONFIG;
  const percent = percentOf(data.returningPatients, data.patientsVisited);
  const percentLabel = fillTemplate(labels.percent, { value: percent });
  return {
    id: "returning",
    label: returningDonut.label,
    percent,
    percentLabel,
    ariaLabel: fillTemplate(labels.barLabel, { label: returningDonut.label, value: percentLabel }),
    rest: fillTemplate(labels.newPatients, { count: data.newPatients }),
    tone: returningDonut.tone,
  };
}
