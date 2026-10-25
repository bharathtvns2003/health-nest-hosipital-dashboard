import type { CompleteConsultationRequest } from "@/features/doctor/consultation/consultation.logic";
import { completeConsultation, getConsultationSetup } from "../../_mocks/patients";

type Context = RouteContext<"/api/doctor/consultations/[patientId]">;

// Mock: GET opens the prescription pad (patient, suggested draft, catalog).
export async function GET(_request: Request, { params }: Context) {
  const { patientId } = await params;
  const setup = getConsultationSetup(patientId);
  return setup
    ? Response.json(setup)
    : Response.json({ error: "Patient not found" }, { status: 404 });
}

// Mock: POST completes the consultation; the patient leaves the dashboard queue.
export async function POST(request: Request, { params }: Context) {
  const { patientId } = await params;
  const body = (await request.json()) as CompleteConsultationRequest;
  if (!completeConsultation({ ...body, patientId })) {
    return Response.json({ error: "Patient not found" }, { status: 404 });
  }
  return Response.json(
    { id: `c-${patientId}-${Date.now()}`, patientId, completedAt: body.completedAt },
    { status: 201 },
  );
}
