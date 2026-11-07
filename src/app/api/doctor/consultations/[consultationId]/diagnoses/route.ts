import type { Diagnosis } from "@/features/doctor/consultation/consultation.types";
import { writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { newId } from "@/app/api/doctor/_mocks/db";
import { ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of POST .../diagnoses { diagnosisName, icdCode? }.
export async function POST(request: Request, { params }: RouteContext<"/api/doctor/consultations/[consultationId]/diagnoses">) {
  const found = writableConsultation((await params).consultationId);
  if (found instanceof Response) return found;
  const body = await readJson<{ diagnosisName?: string; icdCode?: string }>(request);
  if (!body?.diagnosisName?.trim()) return Response.json({ status: "error", error: "diagnosisName: must not be blank" }, { status: 400 });
  const diagnosis: Diagnosis = { diagnosisId: newId("d"), diagnosisName: body.diagnosisName.trim(), icdCode: body.icdCode ?? null };
  found.diagnoses.push(diagnosis);
  return ok(diagnosis, 201);
}
