import type { ANALYTICS_KPI_IDS, ANALYTICS_PRESETS, HISTOGRAM_TONES } from "@/config/doctor/analytics.config";
import type { AsyncState } from "@/utils/store.utils";

export type AnalyticsKpiId = (typeof ANALYTICS_KPI_IDS)[number];
export type HistogramTone = (typeof HISTOGRAM_TONES)[number];
export type AnalyticsPreset = (typeof ANALYTICS_PRESETS)[number];

/** Every bucket list is { label, count }, always with all labels in a fixed order (contract §12). */
export type Bucket = { label: string; count: number };

/** GET /api/doctor/analytics?from=&to= — this doctor's completed consultations only. */
export type Analytics = {
  from: string;
  to: string;
  totalConsultations: number;
  patientsVisited: number;
  newPatients: number;
  returningPatients: number;
  avgConsultSeconds: number;
  genderSplit: Bucket[];
  ageGroups: Bucket[];
  durationBuckets: Bucket[];
  consultationsPerDay: { date: string; count: number }[];
};

export type AnalyticsRange = { from: string; to: string };

export type AnalyticsState = AsyncState<Analytics | null> & { range: AnalyticsRange | null };

/* ---- View types ---- */

export type AnalyticsKpi = { id: AnalyticsKpiId; value: string; trend?: string };
export type HistogramBar = { key: string; label: string; value: number; heightPercent: number; ariaLabel: string };
/** One donut: `percent` of the whole, and a line about the remainder. */
export type DonutView = {
  id: string;
  label: string;
  percent: number;
  percentLabel: string;
  ariaLabel: string;
  rest: string;
  tone: HistogramTone;
};
