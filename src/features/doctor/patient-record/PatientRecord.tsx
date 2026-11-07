"use client";

import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Callout } from "@/components/doctor/Callout/Callout";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { PATIENT_RECORD_CONFIG } from "@/config/doctor/patient-record.config";
import { usePatientRecord } from "./patient-record.hooks";
import { RecordPanels } from "./RecordPanels";
import styles from "./PatientRecord.module.scss";

/** A patient's record outside a visit (contract §7): only this doctor's own prescriptions and tests. */
export function PatientRecord({ patientId }: { patientId: string }) {
  const record = usePatientRecord(patientId, { vitalsLimit: PATIENT_RECORD_CONFIG.vitalsLimit.record });
  const { labels } = PATIENT_RECORD_CONFIG;

  return (
    <>
      <DoctorHeader title={record.view.title ?? ""} backHref={DOCTOR_ROUTES.patients} />
      <div className={styles.page}>
        {record.error ? (
          <ErrorMessage message={record.error} className={styles.error} />
        ) : record.isLoading ? (
          <p className={styles.message}>{labels.loading}</p>
        ) : (
          <>
            <div className={styles.notice}>
              <Callout tone="neutral">{labels.restrictedNote}</Callout>
            </div>
            <RecordPanels record={record} />
          </>
        )}
      </div>
    </>
  );
}
