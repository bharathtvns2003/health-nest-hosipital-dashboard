import { writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of DELETE .../diagnoses/{diagnosisId}.
export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/doctor/consultations/[consultationId]/diagnoses/[diagnosisId]">,
) {
  const { consultationId, diagnosisId } = await params;
  const found = writableConsultation(consultationId);
  if (found instanceof Response) return found;
  if (!found.diagnoses.some((d) => d.diagnosisId === diagnosisId)) return fail(404, "DIAGNOSIS_NOT_FOUND", "Diagnosis not found");
  found.diagnoses = found.diagnoses.filter((d) => d.diagnosisId !== diagnosisId);
  return ok();
}
