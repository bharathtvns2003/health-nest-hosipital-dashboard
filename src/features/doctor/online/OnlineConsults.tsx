import Link from "next/link";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { IconVideo } from "@/components/icons";
import { ONLINE_CONFIG } from "@/config/doctor/online.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import styles from "./OnlineConsults.module.scss";

/** Placeholder until the backend supports online consultations. */
export function OnlineConsults() {
  return (
    <>
      <DoctorHeader title={ONLINE_CONFIG.title} />
      <div className={styles.page}>
        <section className={styles.card}>
          <span className={styles.icon}>
            <IconVideo className={styles.iconSvg} aria-hidden />
          </span>
          <h2 className={styles.heading}>{ONLINE_CONFIG.heading}</h2>
          <p className={styles.body}>{ONLINE_CONFIG.body}</p>
          <Link href={DOCTOR_ROUTES.dashboard} className={styles.button}>
            {ONLINE_CONFIG.backToDashboard}
          </Link>
        </section>
      </div>
    </>
  );
}
