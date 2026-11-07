import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/doctor/patients/[patientId]/vitals: newest first, `limit` kept between 1 and 50.
export async function GET(request: Request, { params }: RouteContext<"/api/doctor/patients/[patientId]/vitals">) {
  await connection();
  const { patientId } = await params;
  // A patient who never checked in with this doctor is closed to them (contract §7).
  if (!db().summaries[patientId]) return fail(403, "ACCESS_DENIED", "You do not have access to this patient");
  const limit = Math.min(50, Math.max(1, Number(new URL(request.url).searchParams.get("limit") ?? 6) || 6));
  return ok(db().summaries[patientId].recentVitals.slice(0, limit));
}
