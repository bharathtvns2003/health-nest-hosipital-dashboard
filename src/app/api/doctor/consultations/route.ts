import type { Consultation } from "@/features/doctor/consultation/consultation.types";
import { db, newId, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

// Mock of POST /api/doctor/consultations { appointmentId }: only after check-in, once per visit (contract §9).
export async function POST(request: Request) {
  const body = await readJson<{ appointmentId?: string }>(request);
  const appointment = db().queue.find((q) => q.appointmentId === body?.appointmentId);
  if (!appointment) return fail(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
  if (Object.values(db().consultations).some((c) => c.appointmentId === appointment.appointmentId)) {
    return fail(409, "CONSULTATION_ALREADY_EXISTS", "A consultation already exists for this visit");
  }
  if (appointment.status !== "CHECKED_IN" && appointment.status !== "WAITING") {
    return fail(400, "INVALID_APPOINTMENT_STATUS", "The patient has not checked in yet");
  }
  appointment.status = "IN_PROGRESS";
  const consultation: Consultation = {
    consultationId: newId("c"),
    appointmentId: appointment.appointmentId,
    doctorId: staffIdFor(request),
    patientId: appointment.patientId,
    consultationType: "IN_PERSON",
    status: "IN_PROGRESS",
    chiefComplaint: appointment.chiefComplaint,
    complaintDuration: null,
    advice: null,
    followUpDate: null,
    startedAt: new Date().toISOString(),
    endedAt: null,
    durationSeconds: null,
    diagnoses: [],
    medicines: [],
    investigations: [],
  };
  db().consultations[consultation.consultationId] = consultation;
  appointment.consultationId = consultation.consultationId;
  return ok(consultation, 201);
}
