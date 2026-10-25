import { IconFlask, IconPill, IconPlus } from "@/components/icons";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { CONSULTATION_CONFIG } from "@/config/doctor/consultation.config";
import type { DoctorProfile } from "@/features/doctor/profile/profile.logic";
import { fillTemplate } from "@/utils/string.utils";
import type {
  Catalog,
  ConsultationPatient,
  MedicineField,
  PrescriptionDraft,
} from "../../consultation.logic";
import { ChipPicker } from "../ChipPicker/ChipPicker";
import { MedicationList } from "../MedicationList/MedicationList";
import styles from "./PrescriptionPad.module.scss";

type PrescriptionPadProps = {
  doctor: DoctorProfile;
  patient: ConsultationPatient;
  ageSex: string;
  padDate: string;
  draft: PrescriptionDraft;
  catalog: Catalog;
  minFollowUp: string;
  strengthOptions: (drugName: string) => readonly string[];
  onAddDiagnosis: (value: string) => void;
  onRemoveDiagnosis: (value: string) => void;
  onAddMedicine: () => void;
  onEditMedicine: (id: string, field: MedicineField, value: string) => void;
  onRemoveMedicine: (id: string) => void;
  onAddInvestigation: (value: string) => void;
  onRemoveInvestigation: (value: string) => void;
  onAdviceChange: (value: string) => void;
  onFollowUpChange: (value: string) => void;
};

/** The e-prescription: letterhead, patient line, diagnosis, medicines, tests, advice. */
export function PrescriptionPad(props: PrescriptionPadProps) {
  const { doctor, patient, draft, catalog } = props;
  const { labels } = CONSULTATION_CONFIG;
  const { separator, abhaMask } = DOCTOR_COMMON_CONFIG;

  return (
    <section className={styles.pad}>
      <div className={styles.letterhead}>
        <div>
          <div className={styles.doctor}>{doctor.name}</div>
          <div className={styles.doctorMeta}>
            {doctor.specialty}
            {separator}
            {fillTemplate(labels.registration, { number: doctor.registrationNo })}
          </div>
          <div className={styles.facility}>
            {fillTemplate(labels.padFooter, { facility: doctor.facility })}
          </div>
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
          <span className={styles.key}>{labels.ageSex}</span> <strong>{props.ageSex}</strong>
        </span>
        <span>
          <span className={styles.key}>{labels.abha}</span>{" "}
          <strong>
            {abhaMask} {patient.abhaLast4}
          </strong>
        </span>
        <span>
          <span className={styles.key}>{labels.vitals}</span> <strong>{patient.vitalsLine}</strong>
        </span>
      </div>

      <div className={styles.section}>
        <div className={styles.label}>{labels.diagnosis}</div>
        <ChipPicker
          values={draft.diagnoses}
          options={catalog.diagnoses}
          addLabel={labels.addDiagnosis}
          onAdd={props.onAddDiagnosis}
          onRemove={props.onRemoveDiagnosis}
        />
      </div>

      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.label}>
            <IconPill className={styles.labelIcon} /> {labels.medications}
          </h3>
          <button type="button" onClick={props.onAddMedicine} className={styles.add}>
            <IconPlus className={styles.addIcon} /> {labels.addMedicine}
          </button>
        </div>
        <MedicationList
          medicines={draft.medicines}
          drugNames={catalog.drugs.map((d) => d.name)}
          strengthOptions={props.strengthOptions}
          onEdit={props.onEditMedicine}
          onRemove={props.onRemoveMedicine}
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.label}>
          <IconFlask className={styles.labelIcon} /> {labels.investigations}
        </h3>
        <ChipPicker
          values={draft.investigations}
          options={catalog.investigations}
          addLabel={labels.addInvestigation}
          onAdd={props.onAddInvestigation}
          onRemove={props.onRemoveInvestigation}
        />
      </div>

      <div className={`${styles.section} ${styles.adviceRow}`}>
        <label className={styles.field}>
          <span className={styles.label}>{labels.advice}</span>
          <textarea
            className={styles.textarea}
            value={draft.advice}
            onChange={(e) => props.onAdviceChange(e.target.value)}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{labels.followUp}</span>
          <input
            type="date"
            className={styles.input}
            value={draft.followUp}
            min={props.minFollowUp}
            onChange={(e) => props.onFollowUpChange(e.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
