import type { APPOINTMENT_STATUSES } from "@/config/doctor/common.config";

type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

const MITRA_WINDOW: readonly AppointmentStatus[] = ["CHECKED_IN", "WAITING", "IN_PROGRESS"];

/** The Mitra summary is readable from check-in until the visit is completed (contract §13). */
export function hasMitraWindow(status: AppointmentStatus): boolean {
  return MITRA_WINDOW.includes(status);
}
