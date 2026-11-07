import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/doctor/patients/{patientId}/ai-summary?appointmentId= (contract §13).
export async function GET(request: Request, { params }: RouteContext<"/api/doctor/patients/[patientId]/ai-summary">) {
  await connection();
  await params;
  const appointmentId = new URL(request.url).searchParams.get("appointmentId") ?? "";
  const appointment = db().queue.find((q) => q.appointmentId === appointmentId);
  if (!appointment) return fail(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
  if (!["CHECKED_IN", "WAITING", "IN_PROGRESS"].includes(appointment.status)) {
    return fail(403, "SUMMARY_NOT_AVAILABLE", "The summary is available from check-in until the visit ends");
  }
  const summary = db().aiSummaries[appointmentId];
  const refreshAt = db().mitraRefreshAt[appointmentId];
  if (summary && refreshAt && Date.now() >= refreshAt) {
    summary.generatedAt = new Date(refreshAt).toISOString();
    delete db().mitraRefreshAt[appointmentId];
  }
  return summary ? ok(summary) : fail(404, "SUMMARY_NOT_GENERATED", "Mitra is still preparing this summary");
}
