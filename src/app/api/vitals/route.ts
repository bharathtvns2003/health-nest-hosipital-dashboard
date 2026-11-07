import type { Vital, VitalsRequest } from "@/features/doctor/patient-record/patient-record.types";
import { db, newId } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

const MITRA_REWRITE_MS = 20_000;

// Mock of POST /api/vitals: `readings` is a JSON object as a string (contract §5).
export async function POST(request: Request) {
  const body = await readJson<VitalsRequest>(request);
  if (!body?.readings) return Response.json({ status: "error", error: "readings: must not be blank" }, { status: 400 });
  try {
    const parsed: unknown = JSON.parse(body.readings);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
  } catch {
    return fail(400, "INVALID_READINGS", "readings must be a JSON object");
  }
  const summary = db().summaries[body.patientId];
  if (!summary) return fail(403, "ACCESS_DENIED", "You do not have access to this patient");
  const vital: Vital = {
    vitalId: newId("v"),
    patientId: body.patientId,
    appointmentId: body.appointmentId ?? null,
    readings: body.readings,
    recordedAt: new Date().toISOString(),
  };
  summary.recentVitals = [vital, ...summary.recentVitals];
  // Like the backend, new vitals make Mitra rewrite the visit's summary in the background.
  if (vital.appointmentId && db().aiSummaries[vital.appointmentId]) {
    db().mitraRefreshAt[vital.appointmentId] = Date.now() + MITRA_REWRITE_MS;
  }
  return ok(vital, 201);
}
