"use client";

import { DateChanges } from "@/components/DateChanges/DateChanges";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { FrontdeskHeader } from "@/components/frontdesk/FrontdeskHeader/FrontdeskHeader";
import { Select } from "@/components/frontdesk/Select/Select";
import { Toast } from "@/components/Toast/Toast";
import { WeeklyHours } from "@/components/WeeklyHours/WeeklyHours";
import { DOCTOR_HOURS_CONFIG } from "@/config/frontdesk/doctor-hours.config";
import { useDoctorHours } from "./doctor-hours.hooks";
import styles from "./DoctorHours.module.scss";

/** A doctor's usual week and date changes, as the desk of their facility may set them. */
export function DoctorHours() {
  const page = useDoctorHours();
  const labels = DOCTOR_HOURS_CONFIG;

  return (
    <>
      <FrontdeskHeader title={labels.title} />
      <p className={styles.description}>{labels.description}</p>
      <ErrorMessage message={page.doctorsError} variant="banner" />

      {page.isLoading ? (
        <p className={styles.message}>{labels.loading}</p>
      ) : page.doctors.length === 0 ? (
        !page.doctorsError && <p className={styles.message}>{labels.noDoctors}</p>
      ) : (
        <>
          <label className={styles.picker}>
            <span className={styles.label}>{labels.doctor}</span>
            <Select value={page.staffId ?? ""} onChange={(e) => page.onDoctorChange(e.target.value)}>
              {page.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </label>
          <ErrorMessage message={page.loadError ?? page.saveError} variant="banner" />
          <div className={styles.sections}>
            <WeeklyHours {...page.week} />
            <DateChanges {...page.dateChanges} />
          </div>
        </>
      )}

      <Toast message={page.toast.message} show={page.toast.show} onClose={page.toast.onClose} duration={labels.toastMs} />
    </>
  );
}
