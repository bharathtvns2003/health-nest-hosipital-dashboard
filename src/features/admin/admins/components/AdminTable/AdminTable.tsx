import { Avatar } from "@/components/Avatar/Avatar";
import { Pill } from "@/components/Pill/Pill";
import { ADMINS_CONFIG } from "@/config/admin/admins.config";
import { fillTemplate } from "@/utils/string.utils";
import type { AdminRow } from "../../admins.types";
import styles from "./AdminTable.module.scss";

type AdminTableProps = {
  rows: AdminRow[];
  /** A save is in flight: the row actions wait. */
  isBusy: boolean;
  onRemove: (admin: AdminRow) => void;
};

/** The active super admins, longest-serving first. */
export function AdminTable({ rows, isBusy, onRemove }: AdminTableProps) {
  const { table, you, remove, removeLabel } = ADMINS_CONFIG;
  return (
    <div className={styles.card}>
      <table className={styles.table}>
        <caption className={styles.caption}>{table.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{table.name}</th>
            <th scope="col">{table.phone}</th>
            <th scope="col">{table.added}</th>
            <th scope="col">
              <span className={styles.caption}>{table.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.userId}>
              <td>
                <div className={styles.person}>
                  <Avatar name={row.hasName ? row.name : row.phone} seed={row.userId} size="sm" />
                  <span className={row.hasName ? styles.name : styles.unnamed}>{row.name}</span>
                  {row.isYou && <Pill tone="teal">{you}</Pill>}
                </div>
              </td>
              <td className={styles.muted}>{row.phone}</td>
              <td className={styles.muted}>{row.addedLabel}</td>
              <td>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.danger}
                    onClick={() => onRemove(row)}
                    disabled={isBusy}
                    aria-label={fillTemplate(removeLabel, { name: row.hasName ? row.name : row.phone })}
                  >
                    {remove}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
