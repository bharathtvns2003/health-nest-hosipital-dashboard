import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Callout } from "@/components/doctor/Callout/Callout";
import { InvestigationList } from "@/components/doctor/InvestigationList/InvestigationList";
import { Modal } from "@/components/doctor/Modal/Modal";
import { PrescriptionTimeline } from "@/components/doctor/PrescriptionTimeline/PrescriptionTimeline";
import { CONSULTATION_CONFIG, HISTORY_TABS } from "@/config/doctor/consultation.config";
import type { InvestigationRow, PrescriptionEntry } from "@/features/doctor/patient-record/patient-record.types";
import type { HistoryTab } from "../../consultation.types";
import { HistoryViewer, type HistoryViewerProps } from "../HistoryViewer/HistoryViewer";
import styles from "./HistoryPanel.module.scss";

type HistoryPanelProps = {
  open: boolean;
  tab: HistoryTab;
  /** Why the history is closed (no consent, visit ended); null when it is open. */
  gate: string | null;
  isLoading: boolean;
  error: string | null;
  prescriptions: PrescriptionEntry[];
  tests: InvestigationRow[];
  viewer: Omit<HistoryViewerProps, "onBack" | "onPage"> | null;
  onClose: () => void;
  onTab: (tab: HistoryTab) => void;
  onViewPages: (entry: PrescriptionEntry) => void;
  onViewReport: (reportId: string) => void;
  onPage: (step: 1 | -1) => void;
  onBack: () => void;
};

/**
 * Every prescription and test of the patient, from any doctor (contract §8).
 * Open only while this consultation is in progress and with the patient's consent;
 * every request is audit-logged by the backend.
 */
export function HistoryPanel(props: HistoryPanelProps) {
  const { history: labels } = CONSULTATION_CONFIG;
  const list =
    props.tab === "prescriptions" ? (
      props.prescriptions.length ? (
        <>
          <PrescriptionTimeline entries={props.prescriptions} onViewPages={props.onViewPages} />
          <p className={styles.note}>{labels.statusNote}</p>
        </>
      ) : (
        <p className={styles.empty}>{labels.emptyPrescriptions}</p>
      )
    ) : props.tests.length ? (
      <InvestigationList rows={props.tests} onOpenReport={props.onViewReport} />
    ) : (
      <p className={styles.empty}>{labels.emptyTests}</p>
    );

  return (
    <Modal open={props.open} title={CONSULTATION_CONFIG.labels.historyTitle} onClose={props.onClose} wide>
      {props.gate ? (
        <Callout tone="neutral">{props.gate}</Callout>
      ) : props.viewer ? (
        <HistoryViewer {...props.viewer} onBack={props.onBack} onPage={props.onPage} />
      ) : (
        <>
          <div className={styles.toolbar}>
            <div className={styles.tabs} role="tablist">
              {HISTORY_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={props.tab === tab}
                  onClick={() => props.onTab(tab)}
                  className={`${styles.tab} ${props.tab === tab ? styles.active : ""}`}
                >
                  {labels.tabs[tab]}
                </button>
              ))}
            </div>
            <span className={styles.audit}>{labels.audit}</span>
          </div>
          <ErrorMessage message={props.error} className={styles.error} />
          {props.isLoading ? <p className={styles.empty}>{labels.loading}</p> : list}
        </>
      )}
    </Modal>
  );
}
