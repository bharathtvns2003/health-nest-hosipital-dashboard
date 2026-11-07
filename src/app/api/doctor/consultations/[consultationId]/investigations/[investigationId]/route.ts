import { writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of DELETE .../investigations/{investigationId}: refused once a report is in.
export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/doctor/consultations/[consultationId]/investigations/[investigationId]">,
) {
  const { consultationId, investigationId } = await params;
  const found = writableConsultation(consultationId);
  if (found instanceof Response) return found;
  if (!found.investigations.some((i) => i.investigationId === investigationId)) {
    return fail(404, "INVESTIGATION_NOT_FOUND", "Investigation not found");
  }
  const record = db().investigations[found.patientId] ?? [];
  if (record.some((i) => i.investigationId === investigationId && i.reports.length > 0)) {
    return fail(409, "INVESTIGATION_HAS_REPORTS", "This test already has a report");
  }
  found.investigations = found.investigations.filter((i) => i.investigationId !== investigationId);
  db().investigations[found.patientId] = record.filter((i) => i.investigationId !== investigationId);
  return ok();
}
