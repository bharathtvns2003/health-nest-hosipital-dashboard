import { createAsyncActions } from "@/utils/store.utils";
import type { AuditPage, AuditQuery } from "./audit.types";

export const fetchAudit = createAsyncActions<AuditQuery, AuditPage>("admin/audit/fetch");
