import { AUDIT_CONFIG } from "@/config/admin/audit.config";
import type { AuditRow } from "../../audit.types";
import styles from "./AuditList.module.scss";

type AuditListProps = {
  rows: AuditRow[];
  /** The next page or filter is loading: the current entries fade. */
  isRefreshing: boolean;
};

/** One card per entry: what, when, who, on which record, and what changed when that may be shown. */
export function AuditList({ rows, isRefreshing }: AuditListProps) {
  const { list } = AUDIT_CONFIG;
  return (
    <ol className={`${styles.list} ${isRefreshing ? styles.refreshing : ""}`} aria-label={list.caption} aria-busy={isRefreshing}>
      {rows.map((row) => (
        <li key={row.auditId} className={styles.entry}>
          <div className={styles.head}>
            <span className={styles.action}>{row.actionLabel}</span>
            <span className={styles.at}>{row.atLabel}</span>
          </div>
          <div className={styles.meta}>
            <span className={styles.actor}>{row.actorLabel}</span>
            <span>{row.entityLabel}</span>
            {row.facilityName && <span>{row.facilityName}</span>}
            {row.ipLabel && <span>{row.ipLabel}</span>}
          </div>

          {row.detailsHidden ? (
            <p className={styles.note}>{list.hidden}</p>
          ) : row.changes.length === 0 ? (
            <p className={styles.note}>{list.noChanges}</p>
          ) : (
            <table className={styles.changes}>
              <thead>
                <tr>
                  <th scope="col">{list.field}</th>
                  <th scope="col">{list.before}</th>
                  <th scope="col">
                    <span className={styles.hidden}>{list.arrow}</span>
                  </th>
                  <th scope="col">{list.after}</th>
                </tr>
              </thead>
              <tbody>
                {row.changes.map((change) => (
                  <tr key={change.field}>
                    <th scope="row" className={styles.field}>
                      {change.field}
                    </th>
                    <td className={styles.before}>{change.before}</td>
                    <td className={styles.arrow} aria-hidden>
                      {list.arrow}
                    </td>
                    <td className={styles.after}>{change.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </li>
      ))}
    </ol>
  );
}
