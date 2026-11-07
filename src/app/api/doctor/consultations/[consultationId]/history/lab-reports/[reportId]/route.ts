import { connection } from "next/server";
import { historyGate } from "@/app/api/doctor/_mocks/consultations";
import { db, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { fail } from "@/app/api/doctor/_mocks/http";
import { watermarked } from "@/app/api/doctor/_mocks/images";

// Mock of GET .../history/lab-reports/{reportId}: a watermarked report; PDFs can't be previewed (415).
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/doctor/consultations/[consultationId]/history/lab-reports/[reportId]">,
) {
  await connection();
  const { consultationId, reportId } = await params;
  const found = historyGate(consultationId);
  if (found instanceof Response) return found;
  const data = db();
  const report = [...(data.investigations[found.patientId] ?? []), ...(data.otherInvestigations[found.patientId] ?? [])]
    .flatMap((i) => i.reports)
    .find((r) => r.reportId === reportId);
  if (!report) return fail(404, "REPORT_NOT_FOUND", "Report not found");
  if (report.contentType === "application/pdf") return fail(415, "PDF_PREVIEW_UNAVAILABLE", "PDF pages cannot be previewed");
  return watermarked(report.fileName, staffIdFor(request));
}
