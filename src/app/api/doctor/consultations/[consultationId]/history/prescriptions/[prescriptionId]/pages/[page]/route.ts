import { connection } from "next/server";
import { historyGate } from "@/app/api/doctor/_mocks/consultations";
import { db, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { fail } from "@/app/api/doctor/_mocks/http";
import { watermarked } from "@/app/api/doctor/_mocks/images";

// Mock of GET .../history/prescriptions/{prescriptionId}/pages/{page}: one watermarked page, 0-based.
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/doctor/consultations/[consultationId]/history/prescriptions/[prescriptionId]/pages/[page]">,
) {
  await connection();
  const { consultationId, prescriptionId, page } = await params;
  const found = historyGate(consultationId);
  if (found instanceof Response) return found;
  const data = db();
  const prescription = [...(data.ownPrescriptions[found.patientId] ?? []), ...(data.otherPrescriptions[found.patientId] ?? [])].find(
    (p) => p.prescriptionId === prescriptionId,
  );
  if (!prescription) return fail(404, "PRESCRIPTION_NOT_FOUND", "Prescription not found");
  const index = Number(page);
  if (!Number.isInteger(index)) return Response.json({ status: "error", error: "page must be a whole number" }, { status: 400 });
  if (index < 0 || index >= prescription.pageCount) return fail(404, "PAGE_NOT_FOUND", "Page not found");
  return watermarked(`${prescription.issuedDate} · page ${index + 1}`, staffIdFor(request));
}
