import { createAsyncState, createReducer } from "@/utils/store.utils";
import { fetchPlatformMe } from "./access.actions";
import type { AccessState } from "./access.types";

// createAsyncReducer can't start from null for a non-null answer, so the three handlers are spelled out.
export const adminAccessReducer = createReducer<AccessState>(createAsyncState(null), (on) => [
  on(fetchPlatformMe.request, (s) => ({ ...s, status: "loading", error: null })),
  on(fetchPlatformMe.success, (_s, data) => ({ data, status: "succeeded", error: null })),
  on(fetchPlatformMe.failure, (s, error) => ({ ...s, status: "failed", error })),
]);
