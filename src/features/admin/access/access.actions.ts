import { createAsyncActions } from "@/utils/store.utils";
import type { PlatformMe } from "./access.types";

/** GET /api/platform/me (contract §15.1). */
export const fetchPlatformMe = createAsyncActions<void, PlatformMe>("admin/access/fetchMe");
