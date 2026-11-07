import { createReducer } from "@/utils/store.utils";
import { fetchAnalytics } from "./analytics.actions";
import type { AnalyticsState } from "./analytics.types";

const initialState: AnalyticsState = { data: null, status: "idle", error: null, range: null };

export const analyticsReducer = createReducer(initialState, (on) => [
  on(fetchAnalytics.request, (s, range) => ({ ...s, range, status: "loading", error: null })),
  // Only the last requested range counts.
  on(fetchAnalytics.success, (s, data) =>
    s.range && data.from === s.range.from && data.to === s.range.to ? { ...s, data, status: "succeeded" } : s,
  ),
  on(fetchAnalytics.failure, (s, error) => ({ ...s, status: "failed", error })),
]);
