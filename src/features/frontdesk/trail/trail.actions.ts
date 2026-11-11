import { createAsyncActions } from "@/utils/store.utils";
import type { TrailEntry, TrailRange } from "./trail.types";

export const fetchTrail = createAsyncActions<TrailRange, TrailEntry[]>("frontdesk/trail/fetch");
