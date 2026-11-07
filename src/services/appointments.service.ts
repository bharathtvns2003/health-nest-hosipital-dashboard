// Appointment and vitals endpoints shared by every staff module.
import { APPOINTMENT_PATHS, ENDPOINTS } from "@/constants/endpoints";
import type { Vital, VitalsRequest } from "@/features/doctor/patient-record/patient-record.types";
import type { Appointment } from "@/features/doctor/summary/summary.types";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";

export const appointmentsApi = {
  get: (appointmentId: string) => apiClient.get<Appointment>(joinPath(ENDPOINTS.appointments, appointmentId)),
  cancel: (appointmentId: string) =>
    apiClient.patch<void>(joinPath(ENDPOINTS.appointments, appointmentId) + APPOINTMENT_PATHS.cancel),
};

export const vitalsApi = {
  /** `readings` is a JSON object as a string. */
  record: (body: VitalsRequest) => apiClient.post<Vital>(ENDPOINTS.vitals, body),
};
