import type { DashboardData } from "@/features/doctor/dashboard/dashboard.logic";
import { addDays, startOfWeek, toISODate } from "@/utils/date.utils";
import { getQueue } from "../_mocks/patients";
import { getProfile } from "../_mocks/profile";

// Mock data for local development, ported from carecontext-doctor-web.
// The queue comes from ../_mocks/patients and drops patients whose
// consultation was completed. Replace with the real backend by setting
// NEXT_PUBLIC_API_BASE_URL.
const WEEK_CONSULTATIONS = [14, 19, 12, 22, 26, 10]; // Mon–Sat

export function GET() {
  const monday = startOfWeek(new Date());
  const queue = getQueue();
  const next = queue[0];

  const data: DashboardData = {
    doctorName: getProfile().name,
    kpis: [
      { id: "patientsToday", value: "18", trend: "+12%", tone: "good" },
      { id: "waiting", value: String(queue.length), trend: "Now", tone: "warn" },
      { id: "onlineConsults", value: "6" },
      { id: "avgConsult", value: "11m", trend: "-3m", tone: "good" },
    ],
    queue: queue.map((p) => p.queue),
    upNext: next
      ? {
          patientId: next.queue.id,
          name: next.queue.name,
          age: next.queue.age,
          time: next.queue.time,
          ...next.upNext,
        }
      : null,
    week: WEEK_CONSULTATIONS.map((consultations, d) => ({
      date: toISODate(addDays(monday, d)),
      consultations,
    })),
  };

  return Response.json(data);
}
