import type { AnalyticsData } from "@/features/doctor/analytics/analytics.logic";
import { addDays, startOfWeek, toISODate } from "@/utils/date.utils";

// Mock practice analytics for local development, ported from
// carecontext-doctor-web. Replace with the real backend by setting
// NEXT_PUBLIC_API_BASE_URL.
const VISITS_BY_WEEKDAY = [22, 18, 26, 31, 38, 14]; // Mon–Sat

export function GET() {
  const monday = startOfWeek(new Date());

  const data: AnalyticsData = {
    kpis: [
      { id: "patients", value: "486", trend: "+12% vs last month", tone: "good" },
      { id: "avgConsult", value: "11m", trend: "-2m vs last month", tone: "good" },
      { id: "online", value: "38%", trend: "184 of 486", tone: "muted" },
      { id: "returning", value: "64%", trend: "Strong retention", tone: "good" },
    ],
    visitsByWeekday: VISITS_BY_WEEKDAY.map((value, d) => ({
      date: toISODate(addDays(monday, d)),
      value,
    })),
    ageBands: [
      { label: "0–17", value: 8 },
      { label: "18–30", value: 34 },
      { label: "31–45", value: 41 },
      { label: "46–60", value: 28 },
      { label: "61–75", value: 17 },
      { label: "76+", value: 6 },
    ],
    consultDurations: [
      { label: "< 5", value: 12 },
      { label: "5–10", value: 38 },
      { label: "10–15", value: 44 },
      { label: "15–20", value: 22 },
      { label: "> 20", value: 9 },
    ],
    mix: { online: 38, male: 54 },
  };

  return Response.json(data);
}
