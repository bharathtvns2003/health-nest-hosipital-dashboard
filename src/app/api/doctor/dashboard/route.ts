import type { DashboardData } from "@/features/doctor/dashboard/dashboard.logic";
import { addDays, startOfWeek, toISODate } from "@/utils/date.utils";

// Mock data for local development, ported from carecontext-doctor-web.
// Replace with the real backend by setting NEXT_PUBLIC_API_BASE_URL.
const WEEK_CONSULTATIONS = [14, 19, 12, 22, 26, 10]; // Mon–Sat

export function GET() {
  const monday = startOfWeek(new Date());

  const data: DashboardData = {
    doctorName: "Dr. Nair",
    kpis: [
      { id: "patientsToday", value: "18", trend: "+12%", tone: "good" },
      { id: "waiting", value: "4", trend: "Now", tone: "warn" },
      { id: "onlineConsults", value: "6" },
      { id: "avgConsult", value: "11m", trend: "-3m", tone: "good" },
    ],
    queue: [
      { id: "p-4821", name: "Akash M.", age: 28, abhaLast4: "4821", type: "inPerson", time: "10:30", context: "mitraReady", status: "waiting", action: "start" },
      { id: "p-1190", name: "Sunita P.", age: 54, abhaLast4: "1190", type: "online", time: "10:45", context: "mitraReady", status: "intakeDone", action: "open" },
      { id: "p-7732", name: "Ravi K.", age: 41, abhaLast4: "7732", type: "inPerson", time: "11:00", context: "intakePending", status: "vitals", action: "open" },
      { id: "p-5503", name: "Meera N.", age: 33, abhaLast4: "5503", type: "online", time: "11:15", context: "mitraReady", status: "scheduled", action: "open" },
    ],
    upNext: {
      patientId: "p-4821",
      name: "Akash M.",
      age: 28,
      time: "10:30",
      complaint: "Chest tightness",
      duration: "3 days",
    },
    week: WEEK_CONSULTATIONS.map((consultations, d) => ({
      date: toISODate(addDays(monday, d)),
      consultations,
    })),
  };

  return Response.json(data);
}
