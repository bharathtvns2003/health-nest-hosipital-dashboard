import type { ReactNode } from "react";
import styles from "./AdminHeader.module.scss";

type AdminHeaderProps = {
  title: string;
  /** Page-specific content shown right after the title (a back link, a status pill). */
  children?: ReactNode;
  /** Shown on the right (buttons). */
  actions?: ReactNode;
};

/** Top bar of a console page. Every page renders one first. */
export function AdminHeader({ title, children, actions }: AdminHeaderProps) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
