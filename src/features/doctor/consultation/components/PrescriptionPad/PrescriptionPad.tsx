import type { ReactNode } from "react";
import { IconFlask, IconPill, IconPlus, IconShield } from "@/components/icons";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import type { ChipItem, NoteField } from "../../consultation.types";
import { ChipPicker } from "../ChipPicker/ChipPicker";
import styles from "./PrescriptionPad.module.scss";

type PrescriptionPadProps = {
  letterhead: { name: string; meta: string; footer: string };
  padDate: string;
  patient: { name: string; ageSex: string; bloodGroup: string | null; vitalsLine: string | null; allergies: string };
  noteValue: (field: NoteField) => string;
  onNoteChange: (field: NoteField, value: string) => void;
  onNoteCommit: (field: NoteField) => void;
  diagnoses: ChipItem[];
  investigations: ChipItem[];
  minFollowUp: string;
  /** "Since" read from the complaint, offered while the field is empty. */
  sinceSuggestion: string | null;
  onUseSince: () => void;
  canAddMedicine: boolean;
  onAddMedicine: () => void;
  onAddDiagnosis: (name: string) => void;
  onRemoveDiagnosis: (key: string) => void;
  onAddInvestigation: (name: string) => void;
  onRemoveInvestigation: (key: string) => void;
  /** The medication list (rows are their own component). */
  medications: ReactNode;
};

/** The e-prescription: letterhead, patient line, complaint, diagnosis, medicines, tests, advice. */
export function PrescriptionPad(props: PrescriptionPadProps) {
  const { labels, limits, diagnoses, investigations } = CONSULTATION_CONFIG;
  const { patient } = props;
  const note = (field: NoteField) => ({
    value: props.noteValue(field),
    onChange: (e: { target: { value: string } }) => props.onNoteChange(field, e.target.value),
    onBlur: () => props.onNoteCommit(field),
  });

  return (
    <section className={styles.pad}>
      <div className={styles.letterhead}>
        <div>
          <div className={styles.doctor}>{props.letterhead.name}</div>
          <div className={styles.doctorMeta}>{props.letterhead.meta}</div>
          <div className={styles.facility}>{props.letterhead.footer}</div>
        </div>
        <div className={styles.rxBlock}>
          <div className={styles.rx}>{labels.rx}</div>
          <div className={styles.date}>{props.padDate}</div>
        </div>
      </div>

      <div className={styles.patientLine}>
        <span>
          <span className={styles.key}>{labels.patient}</span> <strong>{patient.name}</strong>
        </span>
        <span>
          <span className={styles.key}>{labels.ageSex}</span> <strong>{patient.ageSex}</strong>
        </span>
        {patient.bloodGroup && (
          <span>
            <span className={styles.key}>{labels.blood}</span> <strong>{patient.bloodGroup}</strong>
          </span>
        )}
        {patient.vitalsLine && (
          <span>
            <span className={styles.key}>{labels.vitals}</span> <strong>{patient.vitalsLine}</strong>
          </span>
        )}
      </div>

      {patient.allergies && (
        <div className={styles.allergy}>
          <IconShield className={styles.allergyIcon} aria-hidden />
          <span>
            <strong>{labels.allergicTo}</strong> {patient.allergies}
          </span>
        </div>
      )}

      <div className={`${styles.section} ${styles.complaintRow}`}>
        <label className={styles.field}>
          <span className={styles.label}>{labels.complaint}</span>
          <textarea className={`${styles.textarea} ${styles.short}`} maxLength={limits.complaint} {...note("chiefComplaint")} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{labels.complaintSince}</span>
          <input
            className={styles.input}
            maxLength={limits.complaintDuration}
            placeholder={labels.complaintSincePlaceholder}
            {...note("complaintDuration")}
          />
          {props.sinceSuggestion && (
            <button type="button" onClick={props.onUseSince} className={styles.suggestion}>
              {props.sinceSuggestion}
            </button>
          )}
        </label>
      </div>

      <div className={styles.section}>
        <div className={styles.label}>{labels.diagnosis}</div>
        <ChipPicker
          chips={props.diagnoses}
          options={diagnoses.map((d) => d.name)}
          addLabel={labels.addDiagnosis}
          onAdd={props.onAddDiagnosis}
          onRemove={props.onRemoveDiagnosis}
        />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.label}>
            <IconPill className={styles.labelIcon} aria-hidden /> {labels.medications}
          </h3>
          {props.canAddMedicine && (
            <button type="button" onClick={props.onAddMedicine} className={styles.add}>
              <IconPlus className={styles.addIcon} aria-hidden /> {labels.addMedicine}
            </button>
          )}
        </div>
        {props.medications}
      </div>

      <div className={styles.section}>
        <h3 className={styles.label}>
          <IconFlask className={styles.labelIcon} aria-hidden /> {labels.investigations}
        </h3>
        <ChipPicker
          chips={props.investigations}
          options={investigations}
          addLabel={labels.addInvestigation}
          onAdd={props.onAddInvestigation}
          onRemove={props.onRemoveInvestigation}
        />
      </div>

      <div className={`${styles.section} ${styles.adviceRow}`}>
        <label className={styles.field}>
          <span className={styles.label}>{labels.advice}</span>
          <textarea className={styles.textarea} maxLength={limits.advice} {...note("advice")} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{labels.followUp}</span>
          <input type="date" className={styles.input} min={props.minFollowUp} {...note("followUpDate")} />
        </label>
      </div>
    </section>
  );
}
