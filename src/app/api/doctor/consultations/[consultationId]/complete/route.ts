import type { CompleteResult } from "@/features/doctor/consultation/consultation.types";
import { findConsultation } from "@/app/api/doctor/_mocks/consultations";
import { db, newId } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of POST .../complete. Messages are the backend's own display text (contract §9).
export async function POST(_request: Request, { params }: RouteContext<"/api/doctor/consultations/[consultationId]/complete">) {
  const found = findConsultation((await params).consultationId);
  if (found instanceof Response) return found;
  if (found.status === "COMPLETED") {
    const again: CompleteResult = {
      consultationId: found.consultationId,
      status: "COMPLETED",
      durationSeconds: found.durationSeconds ?? 0,
      prescriptionId: null,
      medicinesCount: found.medicines.length,
      message: "Consultation already completed.",
    };
    return ok(again);
  }
  if (found.status !== "IN_PROGRESS") return fail(400, "CONSULTATION_NOT_IN_PROGRESS", "This consultation was cancelled");
  const handwritten = db().handwritten.has(found.consultationId);
  if (handwritten && found.medicines.length) return fail(409, "RX_CONFLICT", "Both an e-prescription and a handwritten one exist");
  found.status = "COMPLETED";
  found.endedAt = new Date().toISOString();
  found.durationSeconds = Math.round((Date.now() - Date.parse(found.startedAt)) / 1000);
  const appointment = db().queue.find((q) => q.appointmentId === found.appointmentId);
  if (appointment) appointment.status = "COMPLETED";
  const issued = handwritten || found.medicines.length > 0;
  const result: CompleteResult = {
    consultationId: found.consultationId,
    status: "COMPLETED",
    durationSeconds: found.durationSeconds,
    prescriptionId: issued ? newId("rx") : null,
    medicinesCount: handwritten ? 0 : found.medicines.length,
    message: handwritten
      ? "Consultation completed. Handwritten prescription sent to the patient app for confirmation."
      : issued
        ? "Consultation completed. Prescription issued to patient app."
        : "Consultation completed. No prescription was issued.",
  };
  return ok(result);
}
