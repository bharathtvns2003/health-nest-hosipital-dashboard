import type { OfflineRxResult } from "@/features/doctor/consultation/consultation.types";
import { writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { db, newId } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

const TYPES = ["application/pdf", "image/jpeg", "image/png"];

// Mock of POST .../offline-rx: the handwritten alternative, one or the other per visit (contract §9).
export async function POST(request: Request, { params }: RouteContext<"/api/doctor/consultations/[consultationId]/offline-rx">) {
  const found = writableConsultation((await params).consultationId);
  if (found instanceof Response) return found;
  if (found.medicines.length) return fail(409, "ERX_ALREADY_STARTED", "Medicines were already added");
  if (db().handwritten.has(found.consultationId)) return fail(409, "HANDWRITTEN_RX_EXISTS", "A handwritten prescription already exists");
  const files = (await request.formData()).getAll("files").filter((f): f is File => f instanceof File);
  if (files.length < 1 || files.length > 5) return fail(400, "INVALID_FILES", "Upload between 1 and 5 files");
  if (files.some((f) => f.size === 0 || !TYPES.includes(f.type))) return fail(400, "INVALID_FILE_TYPE", "Only PDF, JPEG and PNG are accepted");
  db().handwritten.add(found.consultationId);
  const result: OfflineRxResult = { consultationId: found.consultationId, prescriptionId: newId("rx"), status: "PENDING_CONFIRMATION" };
  return ok(result, 201);
}
