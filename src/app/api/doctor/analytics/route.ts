import { connection } from "next/server";
import type { Analytics } from "@/features/doctor/analytics/analytics.types";
import { addDaysISO, parseISODate } from "@/utils/date.utils";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

const share = (total: number, parts: number[]) => {
  const sum = parts.reduce((a, b) => a + b, 0);
  return parts.map((p) => Math.round((total * p) / sum));
};

// Mock of GET /api/doctor/analytics?from=&to=: completed consultations only (contract §12).
export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const to = url.searchParams.get("to") ?? db().today;
  const from = url.searchParams.get("from") ?? addDaysISO(to, -29);
  const span = Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / 86_400_000);
  if (span < 0 || span >= 366) return fail(400, "INVALID_DATE_RANGE", "Pick a range shorter than a year");
  const perDay = Array.from({ length: span + 1 }, (_, i) => {
    const date = addDaysISO(from, i);
    const weekday = parseISODate(date).getDay();
    const count = weekday === 0 ? 0 : Math.max(0, Math.round(6 + 5 * Math.sin(i / 2.3) + (weekday === 6 ? -3 : 2)));
    return { date, count };
  });
  const total = perDay.reduce((sum, d) => sum + d.count, 0);
  const visited = Math.round(total * 0.83);
  const fresh = Math.round(visited * 0.31);
  const gender = share(visited, [54, 44, 1, 1]);
  const ages = share(visited, [7, 33, 30, 18, 10, 2]);
  const lengths = share(total, [12, 44, 28, 11, 5]);
  const data: Analytics = {
    from,
    to,
    totalConsultations: total,
    patientsVisited: visited,
    newPatients: fresh,
    returningPatients: visited - fresh,
    avgConsultSeconds: total ? 846.2 : 0,
    genderSplit: ["MALE", "FEMALE", "OTHER", "UNKNOWN"].map((label, i) => ({ label, count: gender[i] })),
    ageGroups: ["0-17", "18-30", "31-45", "46-60", "60+", "Unknown"].map((label, i) => ({ label, count: ages[i] })),
    durationBuckets: ["<5", "5-10", "10-15", "15-20", ">20"].map((label, i) => ({ label, count: lengths[i] })),
    consultationsPerDay: perDay,
  };
  return ok(data);
}
