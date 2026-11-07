import type { ReactNode } from "react";
import Form from "next/form";
import Link from "next/link";
import { IconBack, IconSearch } from "@/components/icons";
import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { DOCTOR_SHELL_CONFIG } from "@/config/doctor/shell.config";
import styles from "./DoctorHeader.module.scss";

type DoctorHeaderProps = {
  title: string;
  /** Shows a back button linking here. */
  backHref?: string;
  /** Page-specific content shown right after the title (badges, chips). */
  children?: ReactNode;
  /** Replaces the default patient search on the right; pass null for none. */
  actions?: ReactNode;
};

/** Top bar of a doctor workspace page. Every page renders one first. */
export function DoctorHeader({ title, backHref, children, actions }: DoctorHeaderProps) {
  const config = DOCTOR_SHELL_CONFIG;

  return (
    <header className={styles.header}>
      {backHref && (
        <Link href={backHref} className={styles.back} aria-label={DOCTOR_COMMON_CONFIG.backLabel}>
          <IconBack className={styles.backIcon} />
        </Link>
      )}
      <h1 className={styles.title}>{title}</h1>
      {children}
      <div className={styles.actions}>
        {actions !== undefined ? actions : (
          <Form action={config.search.action} className={styles.search} role="search">
            <IconSearch className={styles.searchIcon} aria-hidden />
            <input
              name={config.search.param}
              className={styles.searchInput}
              placeholder={config.search.placeholder}
              aria-label={config.search.label}
              minLength={2}
            />
          </Form>
        )}
      </div>
    </header>
  );
}
