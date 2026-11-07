import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/appointments/{appointmentId}.
export async function GET(_request: Request, { params }: RouteContext<"/api/appointments/[appointmentId]">) {
  await connection();
  const { appointmentId } = await params;
  const appointment = db().queue.find((q) => q.appointmentId === appointmentId);
  return appointment ? ok(appointment) : fail(404, "APPOINTMENT_NOT_FOUND", "Appointment not found");
}
