"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Callout } from "@/components/Callout/Callout";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { ACCESS_CONFIG } from "@/config/admin/access.config";
import { useAdminAccess } from "./access.hooks";
import styles from "./AdminGuard.module.scss";

/** Renders the console's pages only for a signed-in super admin; explains why otherwise. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { phase, error, onRetry } = useAdminAccess();
  const { denied } = ACCESS_CONFIG;

  if (phase === "allowed") return children;

  if (phase === "checking") {
    return (
      <p className={styles.message} role="status">
        {ACCESS_CONFIG.checking}
      </p>
    );
  }

  if (phase === "failed") {
    return (
      <div className={styles.problem}>
        <ErrorMessage message={error} variant="banner" />
        <button type="button" className={styles.action} onClick={onRetry}>
          {ACCESS_CONFIG.retry}
        </button>
      </div>
    );
  }

  return (
    <div className={styles.problem} role="alert">
      <Callout tone="danger">
        <strong className={styles.title}>{denied.title}</strong>
        <span className={styles.body}>{denied.body}</span>
      </Callout>
      <Link href={denied.href} className={styles.action}>
        {denied.action}
      </Link>
    </div>
  );
}
