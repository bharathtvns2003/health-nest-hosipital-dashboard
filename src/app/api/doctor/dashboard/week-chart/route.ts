import { connection } from "next/server";
import type { WeekChartDay } from "@/features/doctor/dashboard/dashboard.types";
import { addDaysISO, parseISODate } from "@/utils/date.utils";
import { db } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const COMPLETED = [8, 11, 7, 12, 14, 5, 0];

// Mock of GET /api/doctor/dashboard/week-chart: Monday to Sunday, days still to come are 0.
export async function GET() {
  await connection();
  const today = db().today;
  const offset = (parseISODate(today).getDay() + 6) % 7;
  const monday = addDaysISO(today, -offset);
  const week: WeekChartDay[] = DAYS.map((day, i) => ({
    day,
    date: addDaysISO(monday, i),
    count: i < offset ? COMPLETED[i] : i === offset ? 3 : 0,
  }));
  return ok(week);
}
