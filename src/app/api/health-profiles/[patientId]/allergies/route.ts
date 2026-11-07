import type { Allergy, AllergyRequest } from "@/features/doctor/patient-record/patient-record.types";
import { db, newId, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of POST /api/health-profiles/{patientId}/allergies: saved under the doctor's name (contract §3).
export async function POST(request: Request, { params }: RouteContext<"/api/health-profiles/[patientId]/allergies">) {
  const { patientId } = await params;
  const summary = db().summaries[patientId];
  const body = await readJson<AllergyRequest>(request);
  if (!summary) return fail(403, "ACCESS_DENIED", "You do not have access to this patient");
  if (!body?.allergenName?.trim()) return Response.json({ status: "error", error: "allergenName: must not be blank" }, { status: 400 });
  const staffId = staffIdFor(request);
  const allergy: Allergy = {
    allergyId: newId("al"),
    allergenName: body.allergenName.trim(),
    allergenType: body.allergenType,
    severity: body.severity ?? null,
    reaction: body.reaction ?? null,
    reportedDate: null,
    isActive: true,
    recordedByStaffId: staffId,
    recordedByName: db().profiles[staffId]?.fullName ?? null,
  };
  summary.allergies = [...summary.allergies, allergy];
  return ok(allergy, 201);
}
