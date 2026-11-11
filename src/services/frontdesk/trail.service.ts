// The facility admin's review trail (contract §13.1).
import { DESK_PATHS } from "@/config/frontdesk/endpoints.config";
import type { TrailEntry, TrailRange } from "@/features/frontdesk/trail/trail.types";
import { apiClient } from "@/utils/api.utils";
import { deskPath } from "./desk.client";

export const deskTrailApi = {
  /** Newest first; at most 31 days and 1000 entries. */
  list: ({ from, to }: TrailRange) => apiClient.get<TrailEntry[]>(deskPath(DESK_PATHS.trail), { from, to }),
};
