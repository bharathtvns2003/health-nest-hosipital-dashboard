import { connection } from "next/server";
import { db, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { fail } from "@/app/api/doctor/_mocks/http";
import { watermarked } from "@/app/api/doctor/_mocks/images";

// Mock of GET /api/investigations/reports/{reportId}/file. The backend sends the original bytes;
// the mock has none, so it answers with a placeholder page.
export async function GET(request: Request, { params }: RouteContext<"/api/investigations/reports/[reportId]/file">) {
  await connection();
  const { reportId } = await params;
  const report = Object.values(db().investigations)
    .flat()
    .flatMap((i) => i.reports)
    .find((r) => r.reportId === reportId);
  return report ? watermarked(report.fileName, staffIdFor(request)) : fail(404, "REPORT_NOT_FOUND", "Report not found");
}
