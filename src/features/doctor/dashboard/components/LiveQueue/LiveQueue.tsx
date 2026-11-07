import Link from "next/link";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { Pill } from "@/components/doctor/Pill/Pill";
import { DASHBOARD_CONFIG } from "@/config/doctor/dashboard.config";
import type { MitraReadiness, QueueRow } from "../../dashboard.types";
import { MitraPill } from "../MitraPill/MitraPill";
import styles from "./LiveQueue.module.scss";

type LiveQueueProps = {
  rows: QueueRow[];
  updatedLabel: string | null;
  actionError: string | null;
  /** A cancel waiting out its Undo window. */
  undo: { message: string; onUndo: () => void } | null;
  busyId: string | null;
  readinessOf: (row: QueueRow) => MitraReadiness;
  onStart: (row: QueueRow) => void;
  onResume: (row: QueueRow) => void;
  onCancel: (row: QueueRow) => void;
};

/** Today's queue; the buttons on each row depend on where the visit is. */
export function LiveQueue({
  rows,
  updatedLabel,
  actionError,
  undo,
  busyId,
  readinessOf,
  onStart,
  onResume,
  onCancel,
}: LiveQueueProps) {
  const { labels, queueColumns, actionLabels } = DASHBOARD_CONFIG;

  return (
    <section className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title}>{labels.queue}</h2>
        {updatedLabel && <span className={styles.updated}>{updatedLabel}</span>}
      </div>

      <ErrorMessage message={actionError} variant="banner" className={styles.error} />

      {undo && (
        <p className={styles.undo} role="status">
          {undo.message}
          <button type="button" onClick={undo.onUndo} className={styles.undoButton}>
            {labels.undo}
          </button>
        </p>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>{queueColumns.number}</th>
              <th>{queueColumns.patient}</th>
              <th>{queueColumns.slot}</th>
              <th className={styles.mitraColumn}>{queueColumns.mitra}</th>
              <th>{queueColumns.status}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const busy = busyId === row.appointmentId;
              return (
                <tr key={row.appointmentId}>
                  <td className={styles.number}>{row.number}</td>
                  <td>
                    <div className={styles.patient}>
                      <Avatar name={row.patientName} seed={row.patientId} />
                      <div className={styles.patientText}>
                        <div className={styles.patientName}>{row.patientName}</div>
                        <div className={styles.patientMeta}>{row.complaint}</div>
                      </div>
                    </div>
                  </td>
                  <td className={styles.time}>
                    {row.time}
                    {row.checkedInLabel && <div className={styles.timeMeta}>{row.checkedInLabel}</div>}
                    {row.lateLabel && <div className={styles.late}>{row.lateLabel}</div>}
                  </td>
                  <td className={styles.mitraColumn}>
                    <MitraPill readiness={readinessOf(row)} />
                  </td>
                  <td>
                    <span className={styles.statusStack}>
                      {/* On a narrow card the Mitra column folds in here. */}
                      {readinessOf(row) !== "notApplicable" && (
                        <span className={styles.mitraInline}>
                          <MitraPill readiness={readinessOf(row)} />
                        </span>
                      )}
                      <Pill tone={row.statusTone}>{row.statusLabel}</Pill>
                    </span>
                  </td>
                  <td className={styles.actionCell}>
                    {row.action === "cancel" && (
                      <button type="button" disabled={busy} onClick={() => onCancel(row)} className={styles.buttonOutline}>
                        {actionLabels.cancel}
                      </button>
                    )}
                    {row.action === "open" && (
                      <span className={styles.actions}>
                        <Link href={row.summaryHref} className={styles.buttonOutline}>
                          {actionLabels.summary}
                        </Link>
                        <button type="button" disabled={busy} onClick={() => onStart(row)} className={styles.buttonPrimary}>
                          {busy ? actionLabels.starting : actionLabels.start}
                        </button>
                      </span>
                    )}
                    {row.action === "resume" &&
                      (row.resumeHref ? (
                        <Link href={row.resumeHref} className={styles.buttonPrimary}>
                          {actionLabels.resume}
                        </Link>
                      ) : (
                        <button type="button" onClick={() => onResume(row)} className={styles.buttonPrimary}>
                          {actionLabels.resume}
                        </button>
                      ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 ? (
          <p className={styles.empty}>{labels.emptyQueue}</p>
        ) : (
          <p className={styles.note}>{labels.queueNote}</p>
        )}
      </div>
    </section>
  );
}
