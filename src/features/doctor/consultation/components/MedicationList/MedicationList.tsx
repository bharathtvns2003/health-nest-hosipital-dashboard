import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import type { MedicineDraft, MedicineMaster, MedicineOption, MedicineRowView } from "../../consultation.types";
import { MedicineRow } from "../MedicineRow/MedicineRow";
import styles from "./MedicationList.module.scss";

type MedicationListProps = {
  medicines: MedicineRowView[];
  draft: MedicineDraft | null;
  draftWarning: string | null;
  /** "Repeat your last prescription", offered while the pad is empty. */
  repeat: { label: string; onRepeat: () => void } | null;
  /** Medicines a repeat couldn't copy. */
  repeatNote: string | null;
  draftStrengths: readonly string[];
  draftSubmit: { label: string; disabled: boolean };
  handwritten: boolean;
  disabled: boolean;
  strengthsOf: (consultMedicineId: string) => readonly string[];
  optionsFor: (row: string) => MedicineOption[];
  noteFor: (row: string) => string | null;
  onQuery: (row: string, value: string) => void;
  onCloseSearch: () => void;
  onEdit: (consultMedicineId: string, patch: Partial<MedicineDraft>, commit: boolean) => void;
  onPick: (consultMedicineId: string, name: string, master: MedicineMaster | null) => void;
  onRemove: (consultMedicineId: string) => void;
  onDraftChange: (patch: Partial<MedicineDraft>) => void;
  onDraftPick: (name: string, master: MedicineMaster | null) => void;
  onDiscardDraft: () => void;
  onAddDraft: () => void;
};

const DRAFT = "draft";

/** The medicines on the pad, each saved as it changes, plus the one being written. */
export function MedicationList(props: MedicationListProps) {
  const { medicineColumns: cols, labels } = CONSULTATION_CONFIG;

  if (props.handwritten) return <p className={styles.note}>{labels.handwrittenBlocks}</p>;

  return (
    <div>
      <div className={styles.head}>
        <span>{cols.name}</span>
        <span>{cols.strength}</span>
        <span>{cols.frequency}</span>
        <span>{cols.duration}</span>
        <span>{cols.timing}</span>
        <span />
      </div>
      <div className={styles.rows}>
        {props.medicines.map((m) => (
          <MedicineRow
            key={m.consultMedicineId}
            medicine={{ ...m, medicineId: null }}
            strengths={props.strengthsOf(m.consultMedicineId)}
            options={props.optionsFor(m.consultMedicineId)}
            searchNote={props.noteFor(m.consultMedicineId)}
            disabled={props.disabled || m.isPending}
            warning={m.allergyWarning}
            onChange={(patch, commit) => props.onEdit(m.consultMedicineId, patch, commit)}
            onQuery={(value) => props.onQuery(m.consultMedicineId, value)}
            onPick={(name, master) => props.onPick(m.consultMedicineId, name, master)}
            onCloseSearch={props.onCloseSearch}
            onRemove={() => props.onRemove(m.consultMedicineId)}
          />
        ))}
        {props.draft && (
          <MedicineRow
            medicine={props.draft}
            strengths={props.draftStrengths}
            options={props.optionsFor(DRAFT)}
            searchNote={props.noteFor(DRAFT)}
            onChange={(patch) => props.onDraftChange(patch)}
            onQuery={(value) => props.onQuery(DRAFT, value)}
            onPick={props.onDraftPick}
            onCloseSearch={props.onCloseSearch}
            onRemove={props.onDiscardDraft}
            warning={props.draftWarning}
            submit={{ ...props.draftSubmit, onSubmit: props.onAddDraft }}
          />
        )}
        {props.medicines.length === 0 && !props.draft && <p className={styles.note}>{labels.noMedicines}</p>}
      </div>
      {props.repeat && (
        <button type="button" onClick={props.repeat.onRepeat} className={styles.repeat}>
          {props.repeat.label}
        </button>
      )}
      {props.repeatNote && <p className={styles.repeatNote}>{props.repeatNote}</p>}
      {!props.disabled && <p className={styles.shortcuts}>{labels.shortcuts}</p>}
    </div>
  );
}
