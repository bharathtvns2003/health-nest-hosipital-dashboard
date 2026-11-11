import { ADMIN_COMMON } from "@/config/admin/common.config";
import { AUDIT_ACTIONS, AUDIT_CONFIG } from "@/config/admin/audit.config";
import { formatInIndia } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";
import type {
  AuditAction,
  AuditActionOption,
  AuditChange,
  AuditEntry,
  AuditFilters,
  AuditPage,
  AuditPager,
  AuditQuery,
  AuditRow,
} from "./audit.types";

const { list } = AUDIT_CONFIG;

export const emptyAuditFilters: AuditFilters = { facilityId: "", action: "", from: "", to: "" };

export function isFiltered(filters: AuditFilters): boolean {
  return Object.values(filters).some(Boolean);
}

export function toAuditQuery(filters: AuditFilters, page: number): AuditQuery {
  return {
    ...(filters.facilityId && { facilityId: filters.facilityId }),
    ...(filters.action && { action: filters.action }),
    ...(filters.from && { from: filters.from }),
    ...(filters.to && { to: filters.to }),
    page,
    size: AUDIT_CONFIG.pageSize,
  };
}

const isKnownAction = (action: string): action is AuditAction => (AUDIT_ACTIONS as readonly string[]).includes(action);

/** "FACILITY_UPDATED" -> "Facility updated", unless the config words it better. */
export function toActionLabel(action: string): string {
  const custom = isKnownAction(action) ? AUDIT_CONFIG.actionLabels[action] : undefined;
  if (custom) return custom;
  const words = action.toLowerCase().split("_").join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function toActionOptions(): AuditActionOption[] {
  return AUDIT_ACTIONS.map((value) => ({ value, label: toActionLabel(value) }));
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return AUDIT_CONFIG.none;
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

/** Every field in before or after, with its two values; unchanged fields are left out. */
export function toChanges(before: Record<string, unknown> | null, after: Record<string, unknown> | null): AuditChange[] {
  const fields = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])];
  return fields
    .map((field) => ({ field, before: formatValue(before?.[field]), after: formatValue(after?.[field]) }))
    .filter((change) => change.before !== change.after);
}

const shortId = (id: string) => id.slice(0, AUDIT_CONFIG.idLength);

export function toAuditRow(entry: AuditEntry, facilityNames: Record<string, string>): AuditRow {
  const { actor } = entry;
  return {
    auditId: entry.auditId,
    atLabel: formatInIndia(new Date(entry.at), ADMIN_COMMON.locale, AUDIT_CONFIG.dateTime),
    actionLabel: toActionLabel(entry.action),
    actorLabel: actor
      ? actor.fullName
        ? fillTemplate(list.actor, { name: actor.fullName, phone: actor.phone })
        : actor.phone
      : list.system,
    entityLabel: entry.entityId
      ? fillTemplate(list.entity, { type: entry.entityType, id: shortId(entry.entityId) })
      : entry.entityType,
    facilityName: entry.facilityId ? (facilityNames[entry.facilityId] ?? list.unknownFacility) : null,
    ipLabel: entry.ipAddress ? fillTemplate(list.ip, { ip: entry.ipAddress }) : null,
    detailsHidden: entry.detailsHidden,
    changes: entry.detailsHidden ? [] : toChanges(entry.before, entry.after),
  };
}

/** "Page 1 of 3 · 37 entries"; pages are 0-based in the API and 1-based on screen. */
export function toPager(data: AuditPage | null, page: number): AuditPager {
  const pages = Math.max(data?.totalPages ?? 1, 1);
  return {
    label: fillTemplate(AUDIT_CONFIG.pager.summary, { page: page + 1, pages, total: data?.totalItems ?? 0 }),
    page,
    canPrevious: page > 0,
    canNext: page + 1 < pages,
  };
}
