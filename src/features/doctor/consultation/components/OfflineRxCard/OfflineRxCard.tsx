import { FileDrop } from "@/components/doctor/FileDrop/FileDrop";
import { Pill } from "@/components/doctor/Pill/Pill";
import { IconCheck } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import { fillTemplate } from "@/utils/string.utils";
import styles from "./OfflineRxCard.module.scss";

type OfflineRxCardProps = {
  handwritten: boolean;
  canUpload: boolean;
  files: File[];
  isUploading: boolean;
  onFilesChange: (files: File[]) => void;
  onUpload: () => void;
};

/** The handwritten alternative to the e-prescription: one or the other per visit (contract §9). */
export function OfflineRxCard({ handwritten, canUpload, files, isUploading, onFilesChange, onUpload }: OfflineRxCardProps) {
  const { labels } = CONSULTATION_CONFIG;
  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{labels.offlineTitle}</h3>
        <Pill tone="muted">{labels.optional}</Pill>
      </div>
      {handwritten ? (
        <p className={styles.done}>
          <IconCheck className={styles.doneIcon} aria-hidden /> {labels.offlineUploaded}
        </p>
      ) : !canUpload ? (
        <p className={styles.help}>{labels.offlineBlocked}</p>
      ) : (
        <>
          <p className={styles.help}>{labels.offlineHelp}</p>
          <FileDrop files={files} onChange={onFilesChange} disabled={isUploading} />
          {files.length > 0 && (
            <button type="button" onClick={onUpload} disabled={isUploading} className={styles.upload}>
              {isUploading ? labels.uploading : fillTemplate(labels.uploadPages, { count: files.length })}
            </button>
          )}
        </>
      )}
    </section>
  );
}
