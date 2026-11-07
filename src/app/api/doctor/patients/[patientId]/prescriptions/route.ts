import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/doctor/patients/[patientId]/prescriptions: only this doctor's own prescriptions.
export async function GET(request: Request, { params }: RouteContext<"/api/doctor/patients/[patientId]/prescriptions">) {
  await connection();
  const { patientId } = await params;
  // A patient who never checked in with this doctor is closed to them (contract §7).
  if (!db().summaries[patientId]) return fail(403, "ACCESS_DENIED", "You do not have access to this patient");
  return ok(db().ownPrescriptions[patientId] ?? []);
}
