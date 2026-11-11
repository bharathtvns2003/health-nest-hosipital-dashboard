import type { AUDIT_ACTIONS } from "@/config/admin/audit.config";
import type { AsyncState } from "@/utils/store.utils";

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/* ---- API (front-desk-api-contract.md §15.12) ---- */

/** Who acted; null for what the system did on its own. */
export type AuditActor = { userId: string; phone: string; fullName: string | null };

export type AuditEntry = {
  auditId: string;
  /** ISO instant. */
  at: string;
  /** An action name (§15.12, §19); a newer backend may add ones this console doesn't list. */
  action: string;
  entityType: string;
  entityId: string | null;
  facilityId: string | null;
  actor: AuditActor | null;
  ipAddress: string | null;
  /** Only for administrative actions; null and `detailsHidden` for clinical and desk ones. */
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  detailsHidden: boolean;
};

/** GET /api/platform/audit: one page, newest first. `page` is 0-based. */
export type AuditPage = {
  entries: AuditEntry[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
};

/** Its query; empty filters are left out. Dates are "YYYY-MM-DD", both included. */
export type AuditQuery = {
  facilityId?: string;
  action?: string;
  from?: string;
  to?: string;
  page: number;
  size: number;
};

export type AuditState = AsyncState<AuditPage | null>;

/* ---- View types ---- */

/** The filters as chosen; "" means any. */
export type AuditFilters = { facilityId: string; action: string; from: string; to: string };

export type AuditChange = { field: string; before: string; after: string };

export type AuditRow = {
  auditId: string;
  atLabel: string;
  actionLabel: string;
  /** "Ops Founder · +919811111111", or "System". */
  actorLabel: string;
  /** "facilities · 1d6f3a8c" */
  entityLabel: string;
  facilityName: string | null;
  ipLabel: string | null;
  detailsHidden: boolean;
  changes: AuditChange[];
};

export type AuditPager = { label: string; page: number; canPrevious: boolean; canNext: boolean };

export type AuditActionOption = { value: AuditAction; label: string };
