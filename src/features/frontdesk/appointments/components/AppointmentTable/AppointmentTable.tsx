import { Avatar } from "@/components/Avatar/Avatar";
import { Pill } from "@/components/Pill/Pill";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import type { VisitRow } from "../../appointments.types";
import { toSelectLabel } from "../../appointments.utils";
import styles from "./AppointmentTable.module.scss";

type AppointmentTableProps = {
  rows: VisitRow[];
  selectedId: string | null;
  onSelect: (visitId: string) => void;
  /** Offered in the empty state when filters are hiding visits. */
  onClearFilters: (() => void) | null;
};

const COLUMNS = ["token", "patient", "time", "doctor", "fee", "status"] as const;

/** The filtered visits; a row opens its details on the right. */
export function AppointmentTable({ rows, selectedId, onSelect, onClearFilters }: AppointmentTableProps) {
  const { table, labels } = APPOINTMENTS_CONFIG;

  return (
    <div className={styles.card}>
      <table className={styles.table}>
        <caption className={styles.caption}>{table.caption}</caption>
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col">
                {table.columns[column]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={COLUMNS.length} className={styles.empty}>
                <p>{onClearFilters ? labels.emptyFiltered : labels.empty}</p>
                {onClearFilters && (
                  <button type="button" className={styles.clear} onClick={onClearFilters}>
                    {labels.clearFilters}
                  </button>
                )}
              </td>
            </tr>
          )}
          {rows.map((row) => {
            const isSelected = row.visitId === selectedId;
            return (
              <tr
                key={row.visitId}
                className={`${styles.row} ${isSelected ? styles.selected : ""}`}
                onClick={() => onSelect(row.visitId)}
              >
                <td className={styles.tokenCell}>
                  <span className={styles.token}>{row.tokenLabel}</span>
                </td>
                <td className={styles.patientCell}>
                  <div className={styles.patient}>
                    <Avatar name={row.patientName} seed={row.patientId} size="sm" />
                    <div>
                      <button
                        type="button"
                        className={styles.name}
                        aria-pressed={isSelected}
                        aria-label={toSelectLabel(row)}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(row.visitId);
                        }}
                      >
                        {row.patientName}
                      </button>
                      <div className={styles.sub}>{row.meta}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className={styles.strong}>{row.time}</div>
                  <div className={styles.sub}>{row.dayLabel}</div>
                </td>
                <td className={styles.doctorCell}>
                  <div className={styles.strong}>{row.doctorName}</div>
                  <div className={styles.sub}>{row.departmentName}</div>
                </td>
                <td>
                  <div className={styles.strong}>{row.payment.amount ?? FRONTDESK_COMMON.labels.noValue}</div>
                  <div className={styles.sub}>{row.payment.label}</div>
                </td>
                <td className={styles.statusCell}>
                  <Pill tone={row.statusTone}>{row.statusLabel}</Pill>
                  <div className={styles.sub}>{row.bookingLabel}</div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
