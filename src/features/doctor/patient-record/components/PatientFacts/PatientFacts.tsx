import type { PatientFact } from "../../patient-record.types";
import styles from "./PatientFacts.module.scss";

export function PatientFacts({ facts }: { facts: PatientFact[] }) {
  return (
    <dl className={styles.facts}>
      {facts.map((fact) => (
        <div key={fact.key} className={styles.fact}>
          <dt className={styles.label}>{fact.label}</dt>
          <dd className={styles.value}>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
