import Link from "next/link";
import { Pill } from "@/components/Pill/Pill";
import { FACILITIES_CONFIG } from "@/config/admin/facilities.config";
import { fillTemplate } from "@/utils/string.utils";
import type { Facility, FacilityRow } from "../../facilities.types";
import styles from "./FacilityTable.module.scss";

type FacilityTableProps = {
  rows: FacilityRow[];
  /** A save is in flight: the row actions wait. */
  isBusy: boolean;
  onEdit: (facility: Facility) => void;
  onSuspend: (facility: Facility) => void;
  onRestore: (facility: Facility) => void;
};

/** Every facility; its name opens its staff. */
export function FacilityTable({ rows, isBusy, onEdit, onSuspend, onRestore }: FacilityTableProps) {
  const { table, edit, editLabel, suspend, restore, openStaff } = FACILITIES_CONFIG;
  return (
    <div className={styles.card}>
      <table className={styles.table}>
        <caption className={styles.caption}>{table.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{table.name}</th>
            <th scope="col">{table.contact}</th>
            <th scope="col">{table.staff}</th>
            <th scope="col">{table.status}</th>
            <th scope="col">
              <span className={styles.caption}>{table.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.facilityId}>
              <td>
                <Link href={row.href} className={styles.name} aria-label={fillTemplate(openStaff, { name: row.name })}>
                  {row.name}
                </Link>
                <div className={styles.sub}>{row.typeLabel}</div>
              </td>
              <td className={styles.muted}>{row.contact}</td>
              <td className={styles.muted}>{row.staffSummary}</td>
              <td>
                <Pill tone={row.statusTone}>{row.statusLabel}</Pill>
              </td>
              <td>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.action}
                    onClick={() => onEdit(row.facility)}
                    disabled={isBusy}
                    aria-label={fillTemplate(editLabel, { name: row.name })}
                  >
                    {edit}
                  </button>
                  {row.isActive ? (
                    <button type="button" className={styles.danger} onClick={() => onSuspend(row.facility)} disabled={isBusy}>
                      {suspend}
                    </button>
                  ) : (
                    <button type="button" className={styles.action} onClick={() => onRestore(row.facility)} disabled={isBusy}>
                      {restore}
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
