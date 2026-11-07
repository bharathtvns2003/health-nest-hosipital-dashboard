import { Callout } from "@/components/doctor/Callout/Callout";
import { IconPlus } from "@/components/icons";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import type { AllergyView } from "../../patient-record.types";
import styles from "./AllergyCallout.module.scss";

/** Safety strip: every active allergy, and the doctor's way to add one found during the visit. */
export function AllergyCallout({ allergies, onAdd }: { allergies: AllergyView[]; onAdd: () => void }) {
  const { labels } = PATIENT_RECORD_CONFIG;
  return (
    <Callout tone={allergies.length ? "danger" : "neutral"}>
      <span className={styles.body}>
        <span>
          <strong>{labels.allergies}</strong>{" "}
          {allergies.length === 0
            ? labels.noAllergies
            : allergies.map((a) => (
                <span key={a.key} className={styles.item}>
                  {a.text}
                  {a.severity && <em> {a.severity}</em>}
                  {a.addedBy && <span className={styles.addedBy}> {a.addedBy}</span>}
                </span>
              ))}
        </span>
        <button type="button" onClick={onAdd} className={styles.add}>
          <IconPlus className={styles.addIcon} aria-hidden /> {labels.recordAllergy}
        </button>
      </span>
    </Callout>
  );
}
