import { useId } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { IconPlus } from "@/components/icons";
import { Pill } from "@/components/Pill/Pill";
import { APPOINTMENTS_CONFIG } from "@/config/frontdesk/appointments.config";
import { fillTemplate } from "@/utils/string.utils";
import { DoctorsNotice } from "@/components/frontdesk/DoctorsNotice/DoctorsNotice";
import type { DoctorsView } from "@/features/frontdesk/doctors/doctors.types";
import styles from "./DoctorsToday.module.scss";

type DoctorsTodayProps = {
  view: DoctorsView;
  onRetry: () => void;
  onWalkIn: (doctorId: string) => void;
};

/** Side panel: today's doctors, their sittings and queues, and a walk-in token button for each. */
export function DoctorsToday({ view, onRetry, onWalkIn }: DoctorsTodayProps) {
  const labels = APPOINTMENTS_CONFIG.doctorsToday;
  const titleId = useId();

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {labels.title}
      </h2>
      <p className={styles.subtitle}>{labels.subtitle}</p>
      <DoctorsNotice isLoading={view.isLoading} error={view.error} onRetry={onRetry} />
      {!view.isLoading && !view.error && view.doctors.length === 0 && <p className={styles.note}>{labels.empty}</p>}

      <ul className={styles.doctors}>
        {view.doctors.map((doctor) => (
          <li key={doctor.staffId} className={styles.doctor}>
            <div className={styles.head}>
              <Avatar name={doctor.name} seed={doctor.staffId} size="sm" />
              <div className={styles.text}>
                <span className={styles.doctorName}>{doctor.name}</span>
                <span className={styles.meta}>{doctor.meta}</span>
              </div>
              <Pill tone={doctor.presenceTone}>{doctor.presenceLabel}</Pill>
            </div>
            {doctor.sittings.length === 0 ? (
              <p className={styles.note}>{labels.noSittings}</p>
            ) : (
              <ul className={styles.sittings}>
                {doctor.sittings.map((sitting) => (
                  <li key={sitting.start} className={`${styles.sitting} ${sitting.isOver ? styles.over : ""}`}>
                    <span className={styles.range}>{sitting.label}</span>
                    <span className={styles.meta}>{sitting.meta}</span>
                  </li>
                ))}
              </ul>
            )}
            {doctor.sittings.length > 0 && (
              <button
                type="button"
                className={styles.walkIn}
                aria-label={fillTemplate(labels.walkInFor, { name: doctor.name })}
                onClick={() => onWalkIn(doctor.staffId)}
              >
                <IconPlus className={styles.icon} aria-hidden />
                {labels.walkIn}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
