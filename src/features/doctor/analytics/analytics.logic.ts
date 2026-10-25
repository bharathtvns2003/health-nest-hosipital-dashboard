import { useEffect, useMemo } from "react";
import { takeLatest } from "redux-saga/effects";
import {
  ANALYTICS_CONFIG,
  type ANALYTICS_KPI_IDS,
  type AnalyticsKpiTone,
  type HISTOGRAM_TONES,
  MIX_IDS,
} from "@/config/doctor/analytics.config";
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { apiClient } from "@/utils/api.utils";
import { formatISODate } from "@/utils/date.utils";
import { createApiSaga, createAsyncActions, createAsyncReducer } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type AnalyticsKpiId = (typeof ANALYTICS_KPI_IDS)[number];
export type HistogramTone = (typeof HISTOGRAM_TONES)[number];
export type MixId = (typeof MIX_IDS)[number];

export type AnalyticsKpi = { id: AnalyticsKpiId; value: string; trend?: string; tone?: AnalyticsKpiTone };
export type Bucket = { label: string; value: number };

/** Practice analytics, as the API sends it. Dates are "YYYY-MM-DD"; mix values are percentages. */
export type AnalyticsData = {
  kpis: AnalyticsKpi[];
  visitsByWeekday: { date: string; value: number }[];
  ageBands: Bucket[];
  consultDurations: Bucket[];
  mix: Record<MixId, number>;
};

/** A histogram bar; `heightPercent` is relative to the chart scale. */
export type HistogramBar = Bucket & { key: string; heightPercent: number; ariaLabel: string };

/** One donut: `percent` of the whole, and a line about the remainder. */
export type DonutView = {
  id: MixId;
  label: string;
  percent: number;
  percentLabel: string;
  ariaLabel: string;
  rest: string;
  tone: HistogramTone;
};

/* ------------------------------------------------------------------ */
/* Pure logic                                                          */
/* ------------------------------------------------------------------ */

/** The tallest value rounded up to a multiple of `step`, so bars leave headroom. */
export function toScaleMax(values: number[], step: number): number {
  const max = Math.max(0, ...values);
  return Math.max(step, Math.ceil(max / step) * step);
}

export function toHistogram(buckets: Bucket[]): HistogramBar[] {
  const { scaleStep, labels } = ANALYTICS_CONFIG;
  const scale = toScaleMax(buckets.map((b) => b.value), scaleStep);
  return buckets.map((b) => ({
    ...b,
    key: b.label,
    heightPercent: Math.round((b.value / scale) * 100),
    ariaLabel: fillTemplate(labels.barLabel, b),
  }));
}

export function toWeekdayBuckets(days: AnalyticsData["visitsByWeekday"]): Bucket[] {
  const { locale, weekdayFormat } = ANALYTICS_CONFIG;
  return days.map((d) => ({ label: formatISODate(d.date, locale, weekdayFormat), value: d.value }));
}

export function toDonuts(mix: AnalyticsData["mix"]): DonutView[] {
  const { labels } = ANALYTICS_CONFIG;
  return MIX_IDS.map((id) => {
    const percent = Math.min(100, Math.max(0, mix[id]));
    const { label, rest, tone } = ANALYTICS_CONFIG.mix[id];
    const percentLabel = fillTemplate(labels.percent, { value: percent });
    return {
      id,
      label,
      percent,
      percentLabel,
      ariaLabel: fillTemplate(labels.barLabel, { label, value: percentLabel }),
      rest: fillTemplate(rest, { percent: 100 - percent }),
      tone,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Actions, reducer, saga                                              */
/* ------------------------------------------------------------------ */

export const fetchAnalytics = createAsyncActions<void, AnalyticsData | null>(
  "doctor/analytics/fetch",
);

export const analyticsReducer = createAsyncReducer(fetchAnalytics, null);

export function* analyticsSaga() {
  yield takeLatest(
    fetchAnalytics.request.type,
    createApiSaga(fetchAnalytics, () => apiClient.get<AnalyticsData>(DOCTOR_ENDPOINTS.analytics)),
  );
}

/* ------------------------------------------------------------------ */
/* Hook                                                                */
/* ------------------------------------------------------------------ */

/** Everything the Analytics page renders. */
export function useAnalytics() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics.request());
  }, [dispatch]);

  const view = useMemo(
    () =>
      data && {
        kpis: data.kpis,
        visits: toHistogram(toWeekdayBuckets(data.visitsByWeekday)),
        ages: toHistogram(data.ageBands),
        durations: toHistogram(data.consultDurations),
        donuts: toDonuts(data.mix),
      },
    [data],
  );

  return {
    isLoading: !data && (status === "idle" || status === "loading"),
    error: !data && error ? ANALYTICS_CONFIG.labels.loadError : null,
    view,
  };
}
