import type { ReactNode } from "react";
import { IconShield, IconSpark } from "@/components/icons";
import styles from "./Callout.module.scss";

type CalloutProps = {
  /** info: AI summary; danger: safety-critical (allergies); neutral: nothing to flag, or still loading. */
  tone: "info" | "danger" | "neutral";
  children: ReactNode;
};

const ICONS = { info: IconSpark, danger: IconShield, neutral: IconShield };

/** Full-width highlighted strip at the top of the summary. */
export function Callout({ tone, children }: CalloutProps) {
  const Icon = ICONS[tone];
  return (
    <div className={`${styles.callout} ${styles[tone]}`}>
      <Icon className={styles.icon} aria-hidden />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
