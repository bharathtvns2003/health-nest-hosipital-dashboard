import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/doctor/dashboard/queue: today's visits still to finish, by queue number.
export async function GET() {
  await connection();
  const open = ["SCHEDULED", "CHECKED_IN", "WAITING", "IN_PROGRESS"];
  return ok(db().queue.filter((q) => open.includes(q.status)).sort((a, b) => (a.queueNumber ?? 0) - (b.queueNumber ?? 0)));
}
