import type { OrderedInvestigation } from "@/features/doctor/consultation/consultation.types";
import { writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { db, newId } from "@/app/api/doctor/_mocks/db";
import { ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of POST .../investigations { investigationName }. The test also joins the patient's record.
export async function POST(request: Request, { params }: RouteContext<"/api/doctor/consultations/[consultationId]/investigations">) {
  const found = writableConsultation((await params).consultationId);
  if (found instanceof Response) return found;
  const body = await readJson<{ investigationName?: string }>(request);
  if (!body?.investigationName?.trim()) return Response.json({ status: "error", error: "investigationName: must not be blank" }, { status: 400 });
  const ordered: OrderedInvestigation = {
    investigationId: newId("i"),
    investigationName: body.investigationName.trim(),
    status: "ORDERED",
    orderedAt: new Date().toISOString(),
  };
  found.investigations.push(ordered);
  const record = db().investigations;
  record[found.patientId] = [
    { ...ordered, consultationId: found.consultationId, completedAt: null, reports: [] },
    ...(record[found.patientId] ?? []),
  ];
  return ok(ordered, 201);
}
