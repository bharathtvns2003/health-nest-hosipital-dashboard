import type { ReactNode } from "react";
import styles from "./ChartCard.module.scss";

type ChartCardProps = { title: string; subtitle: string; children: ReactNode };

/** A titled panel around one chart. */
export function ChartCard({ title, subtitle, children }: ChartCardProps) {
  return (
    <section className={styles.card}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.subtitle}>{subtitle}</p>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
