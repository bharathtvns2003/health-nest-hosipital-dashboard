import { createAsyncActions } from "@/utils/store.utils";
import type { Analytics, AnalyticsRange } from "./analytics.types";

export const fetchAnalytics = createAsyncActions<AnalyticsRange, Analytics>("doctor/analytics/fetch");
