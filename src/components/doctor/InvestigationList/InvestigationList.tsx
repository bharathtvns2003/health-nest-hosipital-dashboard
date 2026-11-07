import { Pill } from "@/components/doctor/Pill/Pill";
import { IconDoc, IconFlask, IconUpload } from "@/components/icons";
import type { InvestigationRow } from "@/features/doctor/patient-record/patient-record.types";
import styles from "./InvestigationList.module.scss";

type InvestigationListProps = {
  rows: InvestigationRow[];
  onOpenReport: (reportId: string, fileName: string) => void;
  /** Offers "Upload report" per test (tests this doctor ordered). */
  onUpload?: (row: InvestigationRow) => void;
  uploadLabel?: string;
};

/** Ordered tests with their status and report files. */
export function InvestigationList({ rows, onOpenReport, onUpload, uploadLabel }: InvestigationListProps) {
  return (
    <ul>
      {rows.map((row) => (
        <li key={row.key} className={styles.row}>
          <div className={styles.main}>
            <span className={`${styles.tile} ${styles.primary}`}>
              <IconFlask className={styles.icon} aria-hidden />
            </span>
            <div className={styles.text}>
              <div className={styles.name}>{row.name}</div>
              <div className={styles.detail}>{row.detail}</div>
            </div>
            <Pill tone={row.tag.tone}>{row.tag.label}</Pill>
          </div>
          {(row.reports.length > 0 || onUpload) && (
            <div className={styles.reports}>
              {row.reports.map((report) => (
                <button
                  key={report.reportId}
                  type="button"
                  title={report.title}
                  onClick={() => onOpenReport(report.reportId, report.fileName)}
                  className={styles.report}
                >
                  <IconDoc className={styles.reportIcon} aria-hidden /> {report.fileName}
                </button>
              ))}
              {onUpload && uploadLabel && (
                <button type="button" onClick={() => onUpload(row)} className={styles.upload}>
                  <IconUpload className={styles.reportIcon} aria-hidden /> {uploadLabel}
                </button>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
