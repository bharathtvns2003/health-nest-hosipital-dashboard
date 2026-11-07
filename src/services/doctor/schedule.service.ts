// The doctor's day grid and slot blocks. Weekly hours and date overrides are staff
// endpoints: see staffApi.
import { DOCTOR_ENDPOINTS, SCHEDULE_PATHS } from "@/config/doctor/endpoints.config";
import type { Block, BlockRequest, DaySchedule } from "@/features/doctor/schedule/schedule.types";
import { apiClient } from "@/utils/api.utils";
import { joinPath } from "@/utils/path.utils";

const blocksPath = DOCTOR_ENDPOINTS.schedule + SCHEDULE_PATHS.blocks;

export const scheduleApi = {
  day: (date: string) => apiClient.get<DaySchedule>(DOCTOR_ENDPOINTS.schedule, { date }),
  block: (body: BlockRequest) => apiClient.post<Block>(blocksPath, body),
  unblock: (blockId: string) => apiClient.delete<void>(joinPath(blocksPath, blockId)),
};
