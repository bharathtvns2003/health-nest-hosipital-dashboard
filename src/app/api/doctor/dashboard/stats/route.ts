import { connection } from "next/server";
import type { DashboardStats } from "@/features/doctor/dashboard/dashboard.types";
import { db } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/doctor/dashboard/stats (contract §6).
export async function GET() {
  await connection();
  const queue = db().queue;
  const stats: DashboardStats = {
    patientsToday: queue.filter((q) => q.status !== "CANCELLED" && q.status !== "NO_SHOW").length + 7,
    waiting: queue.filter((q) => q.status === "CHECKED_IN" || q.status === "WAITING").length,
    avgConsultTimeSeconds: 842.5,
  };
  return ok(stats);
}
