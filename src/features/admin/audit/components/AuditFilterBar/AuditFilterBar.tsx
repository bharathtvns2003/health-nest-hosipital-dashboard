import { Field } from "@/components/admin/Field/Field";
import { AUDIT_CONFIG } from "@/config/admin/audit.config";
import type { AuditActionOption, AuditFilters } from "../../audit.types";
import styles from "./AuditFilterBar.module.scss";

type AuditFilterBarProps = {
  filters: AuditFilters;
  facilities: { id: string; name: string }[];
  actions: AuditActionOption[];
  isFiltered: boolean;
  onChange: (change: Partial<AuditFilters>) => void;
  onClear: () => void;
};

/** Facility, action and date range; every change reloads from the first page. */
export function AuditFilterBar({ filters, facilities, actions, isFiltered, onChange, onClear }: AuditFilterBarProps) {
  const config = AUDIT_CONFIG.filters;
  return (
    <section className={styles.bar} aria-label={config.label}>
      <Field label={config.facility.label}>
        <select value={filters.facilityId} onChange={(e) => onChange({ facilityId: e.target.value })}>
          <option value="">{config.facility.all}</option>
          {facilities.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label={config.action.label}>
        <select value={filters.action} onChange={(e) => onChange({ action: e.target.value })}>
          <option value="">{config.action.all}</option>
          {actions.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label={config.from.label}>
        <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => onChange({ from: e.target.value })} />
      </Field>
      <Field label={config.to.label}>
        <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => onChange({ to: e.target.value })} />
      </Field>
      {isFiltered && (
        <button type="button" className={styles.clear} onClick={onClear}>
          {config.clear}
        </button>
      )}
    </section>
  );
}
