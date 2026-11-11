// The facility's doctors on a date, with their sittings and tokens (contract §5.1).
import { DESK_PATHS } from "@/config/frontdesk/endpoints.config";
import type { DeskDoctor } from "@/features/frontdesk/doctors/doctors.types";
import { apiClient } from "@/utils/api.utils";
import { deskPath } from "./desk.client";

export const deskDoctorsApi = {
  list: (date: string) => apiClient.get<DeskDoctor[]>(deskPath(DESK_PATHS.doctors), { date }),
};
