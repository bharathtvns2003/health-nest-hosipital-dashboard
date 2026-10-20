import type { ScheduleDay, SlotStatus } from "@/features/doctor/schedule/schedule.logic";
import { addDays, startOfWeek, toISODate } from "@/utils/date.utils";

// Mock data for local development. Replace with the real backend by setting
// NEXT_PUBLIC_API_BASE_URL. Saved changes live in memory until the server restarts.
const WORKING_DAYS = 6;
const SLOT_TIMES = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00",
];

// Same seeded pattern as carecontext-doctor-web: Saturday afternoon off, a
// scattering of booked slots, everything else open.
function seedStatus(day: number, slot: number): SlotStatus {
  if (day === 5 && slot > 6) return "blocked";
  if ((day + slot) % 7 === 0 || (day * 3 + slot) % 5 === 0) return "booked";
  return "available";
}

function seedWeek(): ScheduleDay[] {
  const monday = startOfWeek(new Date());
  return Array.from({ length: WORKING_DAYS }, (_, d) => ({
    date: toISODate(addDays(monday, d)),
    working: d !== 5,
    slots: SLOT_TIMES.map((time, s) => ({ time, status: seedStatus(d, s) })),
  }));
}

let saved: ScheduleDay[] | null = null;

export function GET() {
  return Response.json(saved ?? seedWeek());
}

export async function PUT(request: Request) {
  saved = (await request.json()) as ScheduleDay[];
  return Response.json(saved);
}
