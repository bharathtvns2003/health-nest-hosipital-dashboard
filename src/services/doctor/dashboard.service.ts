// The doctor's home page and analytics.
import { DOCTOR_ENDPOINTS } from "@/config/doctor/endpoints.config";
import type { Analytics, AnalyticsRange } from "@/features/doctor/analytics/analytics.types";
import type { DashboardStats, QueueItem, WeekChartDay } from "@/features/doctor/dashboard/dashboard.types";
import { apiClient } from "@/utils/api.utils";

export const dashboardApi = {
  stats: () => apiClient.get<DashboardStats>(DOCTOR_ENDPOINTS.dashboard.stats),
  queue: () => apiClient.get<QueueItem[]>(DOCTOR_ENDPOINTS.dashboard.queue),
  weekChart: () => apiClient.get<WeekChartDay[]>(DOCTOR_ENDPOINTS.dashboard.weekChart),
};

export const analyticsApi = {
  /** Completed consultations only; the range may be at most a year. */
  get: ({ from, to }: AnalyticsRange) => apiClient.get<Analytics>(DOCTOR_ENDPOINTS.analytics, { from, to }),
};
