// GET /api/departments (contract §4.1): the fixed list, same for every facility.
import { FRONTDESK_ENDPOINTS } from "@/config/frontdesk/endpoints.config";
import type { Department } from "@/features/frontdesk/doctors/doctors.types";
import { apiClient } from "@/utils/api.utils";

export const departmentsApi = {
  list: () => apiClient.get<Department[]>(FRONTDESK_ENDPOINTS.departments),
};
