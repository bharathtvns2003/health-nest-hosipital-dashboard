import { useEffect, useMemo, useState } from "react";
import { ANALYTICS_CONFIG } from "@/config/doctor/analytics.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useToday } from "@/hooks/time.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { fetchAnalytics } from "./analytics.actions";
import type { AnalyticsPreset, AnalyticsRange } from "./analytics.types";
import {
  toGenderBuckets,
  toHistogram,
  toKpis,
  toConsultationSeries,
  toPresetRange,
  toRangeLabel,
  toReturningDonut,
} from "./analytics.utils";

/** The Analytics page: a date range (preset or custom) and every chart for it. */
export function useAnalytics() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.analytics);
  const today = useToday();
  const [preset, setPreset] = useState<AnalyticsPreset | "custom">(ANALYTICS_CONFIG.defaultPreset);
  const [custom, setCustom] = useState<AnalyticsRange | null>(null);

  const range = useMemo(
    () => (preset === "custom" ? custom : today ? toPresetRange(preset, today) : null),
    [preset, custom, today],
  );

  useEffect(() => {
    if (range) dispatch(fetchAnalytics.request(range));
  }, [dispatch, range]);

  const view = useMemo(
    () =>
      data && {
        kpis: toKpis(data),
        series: toConsultationSeries(data),
        ages: toHistogram(data.ageGroups),
        durations: toHistogram(data.durationBuckets),
        gender: toHistogram(toGenderBuckets(data.genderSplit)),
        returning: toReturningDonut(data),
      },
    [data],
  );

  const { charts } = ANALYTICS_CONFIG;
  const grouping = view?.series.grouping ?? "day";
  const seriesChart = grouping === "week" ? charts.perWeek : grouping === "month" ? charts.perMonth : charts.perDay;

  return {
    seriesChart,
    isSeriesDense: (view?.series.bars.length ?? 0) >= ANALYTICS_CONFIG.denseFrom,
    isLoading: !data && status !== "failed",
    isRefreshing: status === "loading" && data !== null,
    error: toErrorMessage(error, ANALYTICS_CONFIG.errors),
    view,
    preset,
    range,
    rangeLabel: range ? toRangeLabel(range) : "",
    maxDate: today ?? "",
    onPreset: (next: AnalyticsPreset) => {
      setPreset(next);
      setCustom(null);
    },
    onFrom: (from: string) => {
      if (!from || !range) return;
      setPreset("custom");
      setCustom({ ...range, from });
    },
    onTo: (to: string) => {
      if (!to || !range) return;
      setPreset("custom");
      setCustom({ ...range, to });
    },
  };
}
