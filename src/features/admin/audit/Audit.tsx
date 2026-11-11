"use client";

import { AdminHeader } from "@/components/admin/AdminHeader/AdminHeader";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { AUDIT_CONFIG } from "@/config/admin/audit.config";
import { AuditFilterBar } from "./components/AuditFilterBar/AuditFilterBar";
import { AuditList } from "./components/AuditList/AuditList";
import { useAudit } from "./audit.hooks";
import styles from "./Audit.module.scss";

/** The audit log, newest first (contract §15.12). */
export function Audit() {
  const page = useAudit();
  const { pager } = AUDIT_CONFIG;

  return (
    <>
      <AdminHeader title={AUDIT_CONFIG.title} />

      <AuditFilterBar
        filters={page.filters}
        facilities={page.facilities}
        actions={page.actions}
        isFiltered={page.isFiltered}
        onChange={page.onFiltersChange}
        onClear={page.onClearFilters}
      />

      <ErrorMessage message={page.error} variant="banner" className={styles.error} />

      {page.isLoading ? (
        <p className={styles.message}>{AUDIT_CONFIG.loading}</p>
      ) : page.rows.length === 0 ? (
        !page.error && <p className={styles.message}>{AUDIT_CONFIG.empty}</p>
      ) : (
        <>
          <AuditList rows={page.rows} isRefreshing={page.isRefreshing} />
          <nav className={styles.pager} aria-label={pager.label}>
            <button
              type="button"
              className={styles.pageButton}
              disabled={!page.pager.canPrevious || page.isRefreshing}
              onClick={() => page.onPageChange(page.pager.page - 1)}
            >
              {pager.previous}
            </button>
            <span className={styles.pageLabel} aria-live="polite">
              {page.pager.label}
            </span>
            <button
              type="button"
              className={styles.pageButton}
              disabled={!page.pager.canNext || page.isRefreshing}
              onClick={() => page.onPageChange(page.pager.page + 1)}
            >
              {pager.next}
            </button>
          </nav>
        </>
      )}
    </>
  );
}
