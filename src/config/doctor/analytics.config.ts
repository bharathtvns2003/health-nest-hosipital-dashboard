// Everything the doctor Analytics page displays or tunes.
import type { KPI_ICONS, KPI_TONES } from "./common.config";

export const ANALYTICS_KPI_IDS = ["patients", "avgConsult", "online", "returning"] as const;
export const HISTOGRAM_TONES = ["primary", "teal", "amber"] as const;
export const MIX_IDS = ["online", "male"] as const;

export const ANALYTICS_CONFIG = {
  locale: "en-GB",
  weekdayFormat: { weekday: "short" },
  /** Histogram scales round the tallest bar up to a multiple of this. */
  scaleStep: 10,
  labels: {
    title: "Analytics",
    heading: "Practice analytics",
    subtitle: "Last 30 days · all consultations",
    period: "This month",
    loading: "Loading analytics…",
    loadError: "Couldn't load analytics. Please refresh to try again.",
    percent: "{value}%",
    barLabel: "{label}: {value}",
  },
  kpis: {
    patients: { label: "Patients this month", icon: "users" },
    avgConsult: { label: "Avg consult time", icon: "clock" },
    online: { label: "Online consults", icon: "video" },
    returning: { label: "Returning patients", icon: "activity" },
  },
  charts: {
    visits: { title: "Patients visited", subtitle: "By day of week", tone: "primary" },
    ages: { title: "Age distribution", subtitle: "Across all patients seen", tone: "teal" },
    durations: {
      title: "Consultation time",
      subtitle: "Distribution of consult duration (minutes)",
      tone: "amber",
    },
    mix: { title: "Consultation mix", subtitle: "Online vs in-person · gender split" },
  },
  mix: {
    online: { label: "Online", rest: "{percent}% in-person", tone: "primary" },
    male: { label: "Male", rest: "{percent}% female", tone: "teal" },
  },
} as const satisfies {
  weekdayFormat: Intl.DateTimeFormatOptions;
  kpis: Record<
    (typeof ANALYTICS_KPI_IDS)[number],
    { label: string; icon: (typeof KPI_ICONS)[number] }
  >;
  charts: Record<
    "visits" | "ages" | "durations",
    { title: string; subtitle: string; tone: (typeof HISTOGRAM_TONES)[number] }
  > & { mix: { title: string; subtitle: string } };
  mix: Record<
    (typeof MIX_IDS)[number],
    { label: string; rest: string; tone: (typeof HISTOGRAM_TONES)[number] }
  >;
  [key: string]: unknown;
};

export type AnalyticsKpiTone = (typeof KPI_TONES)[number];
