import { createAsyncState, createReducer } from "@/utils/store.utils";
import { fetchAudit } from "./audit.actions";
import type { AuditState } from "./audit.types";

// createAsyncReducer can't start from null for a non-null answer, so the three handlers are spelled out.
export const adminAuditReducer = createReducer<AuditState>(createAsyncState(null), (on) => [
  on(fetchAudit.request, (s) => ({ ...s, status: "loading", error: null })),
  on(fetchAudit.success, (_s, data) => ({ data, status: "succeeded", error: null })),
  on(fetchAudit.failure, (s, error) => ({ ...s, status: "failed", error })),
]);
