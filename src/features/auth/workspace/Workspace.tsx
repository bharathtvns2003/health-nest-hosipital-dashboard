"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo/BrandLogo";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconChevron } from "@/components/icons";
import { WORKSPACE_CONFIG } from "@/config/auth/workspace.config";
import { useWorkspacePicker } from "./workspace.hooks";
import styles from "./Workspace.module.scss";

/** Every role and facility the account holds (and the console for super admins); one opens it. */
export function Workspace() {
  const picker = useWorkspacePicker();
  const { labels } = WORKSPACE_CONFIG;

  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <BrandLogo tone="dark" />
        <h1 className={styles.title}>{labels.title}</h1>
        <p className={styles.subtitle}>{labels.subtitle}</p>

        <div className={styles.list}>
          <ErrorMessage message={picker.error} variant="banner" />
          {picker.isLoading && <p className={styles.message}>{labels.loading}</p>}
          {picker.isEmpty && <p className={styles.message}>{labels.empty}</p>}
          {picker.options.map((option) => (
            <button
              key={option.key}
              type="button"
              disabled={option.isSuspended || picker.openingKey !== null}
              onClick={() => picker.onChoose(option)}
              className={styles.option}
            >
              <span className={`${styles.initial} ${styles[option.workspace]}`} aria-hidden>
                {option.title.charAt(0)}
              </span>
              <span className={styles.text}>
                <span className={styles.name}>{option.detail}</span>
                <span className={styles.note}>{option.isCurrent ? labels.current : option.description}</span>
              </span>
              {picker.openingKey === option.key ? (
                <span className={styles.note}>{labels.opening}</span>
              ) : (
                <IconChevron className={styles.chevron} aria-hidden />
              )}
            </button>
          ))}
        </div>

        <p className={styles.back}>
          <Link href={picker.backHref}>{labels.backToSignIn}</Link>
        </p>
      </div>
    </main>
  );
}
