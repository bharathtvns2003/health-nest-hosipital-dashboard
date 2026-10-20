import type { ReactNode } from "react";
import type { PILL_TONES } from "@/config/doctor/dashboard.config";
import styles from "./Pill.module.scss";

type PillProps = { tone: (typeof PILL_TONES)[number]; children: ReactNode };

export function Pill({ tone, children }: PillProps) {
  return <span className={`${styles.pill} ${styles[tone]}`}>{children}</span>;
}
