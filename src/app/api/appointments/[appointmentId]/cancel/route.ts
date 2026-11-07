import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of PATCH /api/appointments/{appointmentId}/cancel: only before the consultation starts.
export async function PATCH(_request: Request, { params }: RouteContext<"/api/appointments/[appointmentId]/cancel">) {
  const { appointmentId } = await params;
  const appointment = db().queue.find((q) => q.appointmentId === appointmentId);
  if (!appointment) return fail(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
  if (!["SCHEDULED", "CHECKED_IN", "WAITING"].includes(appointment.status)) {
    return fail(400, "INVALID_APPOINTMENT_STATUS", "This visit can no longer be cancelled");
  }
  appointment.status = "CANCELLED";
  return ok(appointment);
}
