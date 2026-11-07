import { FREQUENCY_CODES } from "@/config/doctor/consultation.config";
import type { MedicineInput } from "@/features/doctor/consultation/consultation.types";
import { durationProblem, writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

type Context = RouteContext<"/api/doctor/consultations/[consultationId]/medicines/[medicineId]">;
const CODES: readonly string[] = FREQUENCY_CODES;

// Mock of PUT (partial update) and DELETE .../medicines/{consultMedicineId}.
export async function PUT(request: Request, { params }: Context) {
  const { consultationId, medicineId } = await params;
  const found = writableConsultation(consultationId);
  if (found instanceof Response) return found;
  const medicine = found.medicines.find((m) => m.consultMedicineId === medicineId);
  if (!medicine) return fail(404, "MEDICINE_NOT_FOUND", "Medicine not found");
  const patch = (await readJson<Partial<MedicineInput>>(request)) ?? {};
  const next = { ...medicine, ...Object.fromEntries(Object.entries(patch).filter(([key]) => key !== "medicineId")) };
  if (!CODES.includes(next.frequencyCode)) return fail(400, "INVALID_FREQUENCY_CODE", "Unknown frequency code");
  const problem = durationProblem(next);
  if (problem) return problem;
  Object.assign(medicine, next);
  return ok(medicine);
}

export async function DELETE(_request: Request, { params }: Context) {
  const { consultationId, medicineId } = await params;
  const found = writableConsultation(consultationId);
  if (found instanceof Response) return found;
  if (!found.medicines.some((m) => m.consultMedicineId === medicineId)) return fail(404, "MEDICINE_NOT_FOUND", "Medicine not found");
  found.medicines = found.medicines.filter((m) => m.consultMedicineId !== medicineId);
  return ok();
}
