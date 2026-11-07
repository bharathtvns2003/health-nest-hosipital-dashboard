import { db, newId } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

const TYPES = ["application/pdf", "image/jpeg", "image/png"];

// Mock of POST /api/investigations/{investigationId}/reports: 1–5 PDF/JPEG/PNG files under "files".
export async function POST(request: Request, { params }: RouteContext<"/api/investigations/[investigationId]/reports">) {
  const { investigationId } = await params;
  const files = (await request.formData()).getAll("files").filter((f): f is File => f instanceof File);
  const investigation = Object.values(db().investigations).flat().find((i) => i.investigationId === investigationId);
  if (!investigation) return fail(404, "INVESTIGATION_NOT_FOUND", "Investigation not found");
  if (files.length < 1 || files.length > 5 || files.some((f) => f.size === 0)) return fail(400, "INVALID_FILES", "Upload between 1 and 5 files");
  if (files.some((f) => !TYPES.includes(f.type))) return fail(400, "INVALID_FILE_TYPE", "Only PDF, JPEG and PNG are accepted");
  const uploadedAt = new Date().toISOString();
  investigation.reports.push(
    ...files.map((f) => ({ reportId: newId("r"), fileName: f.name, contentType: f.type, uploaderRole: "DOCTOR" as const, uploadedAt })),
  );
  investigation.status = "RESULT_UPLOADED";
  investigation.completedAt ??= uploadedAt;
  return ok(investigation, 201);
}
