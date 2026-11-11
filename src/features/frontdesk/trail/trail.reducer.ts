import { createAsyncReducer } from "@/utils/store.utils";
import { fetchTrail } from "./trail.actions";
import type { TrailEntry } from "./trail.types";

export const trailReducer = createAsyncReducer(fetchTrail, [] as TrailEntry[]);
