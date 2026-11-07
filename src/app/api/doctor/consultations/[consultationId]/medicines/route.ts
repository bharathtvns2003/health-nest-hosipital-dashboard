import { FREQUENCY_CODES } from "@/config/doctor/consultation.config";
import type { ConsultMedicine, MedicineInput } from "@/features/doctor/consultation/consultation.types";
import { durationProblem, writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { db, newId } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

const CODES: readonly string[] = FREQUENCY_CODES;

// Mock of POST .../medicines: the e-prescription line (contract §9).
export async function POST(request: Request, { params }: RouteContext<"/api/doctor/consultations/[consultationId]/medicines">) {
  const found = writableConsultation((await params).consultationId);
  if (found instanceof Response) return found;
  if (db().handwritten.has(found.consultationId)) return fail(409, "HANDWRITTEN_RX_EXISTS", "A handwritten prescription was already uploaded");
  const body = await readJson<MedicineInput>(request);
  if (!body?.medicineName?.trim()) return Response.json({ status: "error", error: "medicineName: must not be blank" }, { status: 400 });
  if (!CODES.includes(body.frequencyCode)) return fail(400, "INVALID_FREQUENCY_CODE", "Unknown frequency code");
  const problem = durationProblem(body);
  if (problem) return problem;
  const fields = Object.fromEntries(Object.entries(body).filter(([key]) => key !== "medicineId")) as Omit<ConsultMedicine, "consultMedicineId">;
  const medicine: ConsultMedicine = { ...fields, consultMedicineId: newId("cm") };
  found.medicines.push(medicine);
  return ok(medicine, 201);
}
