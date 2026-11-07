// Everything the doctor Analytics page displays or tunes.
import type { KPI_ICONS } from "./common.config";

export const ANALYTICS_KPI_IDS = ["consultations", "patients", "returning", "avgConsult"] as const;
export const HISTOGRAM_TONES = ["primary", "teal", "amber"] as const;
/** Range presets, in days ending today (the backend allows up to 365). */
export const ANALYTICS_PRESETS = ["7", "30", "90", "365"] as const;
/** Gender buckets as the API sends them (contract §12). */
export const GENDER_BUCKETS = ["MALE", "FEMALE", "OTHER", "UNKNOWN"] as const;

export const ANALYTICS_CONFIG = {
  locale: "en-IN",
  defaultPreset: "30",
  dayLabelFormat: { day: "2-digit", month: "short" },
  monthLabelFormat: { month: "short", year: "2-digit" },
  /** Longer ranges are grouped so every bar stays readable: by week, then by month. */
  groupWeeklyFrom: 32,
  groupMonthlyFrom: 120,
  /** At most this many date labels under the per-day chart; the rest are hidden. */
  maxDayLabels: 10,
  /** From this many bars the per-day chart switches to its dense style. */
  denseFrom: 15,
  /** Histogram scales round the tallest bar up to a multiple of this. */
  scaleStep: 5,
  labels: {
    title: "Analytics",
    heading: "Practice analytics",
    range: "{from} to {to} · completed consultations only",
    loading: "Loading analytics…",
    from: "From",
    to: "To",
    percent: "{value}%",
    barLabel: "{label}: {value}",
    minutes: "{minutes}m",
    noValue: "—",
    newPatients: "{count} first-time patients",
    weekBar: "Week of {label}: {value}",
  },
  presets: { "7": "7 days", "30": "30 days", "90": "90 days", "365": "12 months" },
  kpis: {
    consultations: { label: "Consultations", icon: "activity" },
    patients: { label: "Patients seen", icon: "users" },
    returning: { label: "Returning patients", icon: "activity" },
    avgConsult: { label: "Avg consult time", icon: "clock" },
  },
  charts: {
    perDay: { title: "Consultations per day", subtitle: "By the day each consultation ended", tone: "primary" },
    perWeek: { title: "Consultations per week", subtitle: "Weeks start on Monday; by the day each consultation ended" },
    perMonth: { title: "Consultations per month", subtitle: "By the day each consultation ended" },
    ages: { title: "Age distribution", subtitle: "Distinct patients, age at the end of the range", tone: "teal" },
    durations: { title: "Consultation length", subtitle: "Consultations by duration, in minutes", tone: "amber" },
    gender: { title: "Gender", subtitle: "Distinct patients", tone: "primary" },
    returning: { title: "New vs returning", subtitle: "New means a first visit to you within this range" },
  },
  genders: { MALE: "Male", FEMALE: "Female", OTHER: "Other", UNKNOWN: "Not recorded" },
  returningDonut: { label: "Returning", tone: "teal" },
  errors: {
    default: "Couldn't load analytics. Please try again.",
    INVALID_DATE_RANGE: "Pick a range that starts before it ends and is shorter than a year.",
    NETWORK: "Couldn't reach the server. Check your connection and try again.",
  },
} as const satisfies {
  dayLabelFormat: Intl.DateTimeFormatOptions;
  monthLabelFormat: Intl.DateTimeFormatOptions;
  presets: Record<(typeof ANALYTICS_PRESETS)[number], string>;
  kpis: Record<(typeof ANALYTICS_KPI_IDS)[number], { label: string; icon: (typeof KPI_ICONS)[number] }>;
  charts: Record<"perDay" | "ages" | "durations" | "gender", { title: string; subtitle: string; tone: (typeof HISTOGRAM_TONES)[number] }> & {
    perWeek: { title: string; subtitle: string };
    perMonth: { title: string; subtitle: string };
    returning: { title: string; subtitle: string };
  };
  genders: Record<(typeof GENDER_BUCKETS)[number], string>;
  returningDonut: { label: string; tone: (typeof HISTOGRAM_TONES)[number] };
  [key: string]: unknown;
};
