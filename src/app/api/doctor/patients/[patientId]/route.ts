import { getSummary } from "../../_mocks/patients";

// Mock: GET the patient summary shown before a consultation.
export async function GET(_request: Request, { params }: RouteContext<"/api/doctor/patients/[patientId]">) {
  const { patientId } = await params;
  const summary = getSummary(patientId);
  return summary
    ? Response.json(summary)
    : Response.json({ error: "Patient not found" }, { status: 404 });
}
