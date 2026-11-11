import { Avatar } from "@/components/Avatar/Avatar";
import { Pill } from "@/components/Pill/Pill";
import { FACILITY_STAFF_CONFIG } from "@/config/admin/facility-staff.config";
import { fillTemplate } from "@/utils/string.utils";
import type { StaffProfile, StaffRow } from "../../facility-staff.types";
import styles from "./StaffTable.module.scss";

type StaffTableProps = {
  rows: StaffRow[];
  /** A save is in flight: the row actions wait. */
  isBusy: boolean;
  onEdit: (profile: StaffProfile) => void;
  onRemove: (profile: StaffProfile) => void;
};

/** The facility's staff; a removed role is listed without actions. */
export function StaffTable({ rows, isBusy, onEdit, onRemove }: StaffTableProps) {
  const { table, edit, editLabel, remove, removeLabel } = FACILITY_STAFF_CONFIG;
  return (
    <div className={styles.card}>
      <table className={styles.table}>
        <caption className={styles.caption}>{table.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{table.name}</th>
            <th scope="col">{table.phone}</th>
            <th scope="col">{table.details}</th>
            <th scope="col">{table.status}</th>
            <th scope="col">
              <span className={styles.caption}>{table.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.staffId} className={row.isRemoved ? styles.removed : undefined}>
              <td>
                <div className={styles.person}>
                  <Avatar name={row.name} seed={row.staffId} size="sm" />
                  <div>
                    <div className={styles.name}>{row.name}</div>
                    <div className={styles.sub}>{row.roleLabel}</div>
                  </div>
                </div>
              </td>
              <td className={styles.muted}>{row.phone}</td>
              <td className={styles.muted}>{row.details}</td>
              <td>
                <Pill tone={row.statusTone}>{row.statusLabel}</Pill>
              </td>
              <td>
                {!row.isRemoved && (
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.action}
                      onClick={() => onEdit(row.profile)}
                      disabled={isBusy}
                      aria-label={fillTemplate(editLabel, { name: row.name })}
                    >
                      {edit}
                    </button>
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => onRemove(row.profile)}
                      disabled={isBusy}
                      aria-label={fillTemplate(removeLabel, { name: row.name })}
                    >
                      {remove}
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
