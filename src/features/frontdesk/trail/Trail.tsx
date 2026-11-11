"use client";

import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { FrontdeskHeader } from "@/components/frontdesk/FrontdeskHeader/FrontdeskHeader";
import { Pill } from "@/components/Pill/Pill";
import { TRAIL_CONFIG } from "@/config/frontdesk/trail.config";
import { useTrail } from "./trail.hooks";
import styles from "./Trail.module.scss";

const COLUMNS = ["at", "kind", "staff", "patient", "detail"] as const;

/** What the facility admin should review: ticked consents and self-issued tokens, newest first. */
export function Trail() {
  const page = useTrail();
  const { labels, columns, title, description } = TRAIL_CONFIG;

  return (
    <>
      <FrontdeskHeader title={title} />
      <p className={styles.description}>{description}</p>

      <div className={styles.filters}>
        <label className={styles.field}>
          <span className={styles.label}>{labels.from}</span>
          <input type="date" className={styles.input} value={page.from} max={page.to} onChange={(e) => page.onFromChange(e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{labels.to}</span>
          <input type="date" className={styles.input} value={page.to} min={page.from} max={page.max} onChange={(e) => page.onToChange(e.target.value)} />
        </label>
        {!page.isLoading && <span className={styles.count} aria-live="polite">{page.countLabel}</span>}
      </div>

      <ErrorMessage message={page.error} variant="banner" />

      {page.isLoading ? (
        <p className={styles.message}>{labels.loading}</p>
      ) : page.rows.length === 0 ? (
        !page.error && <p className={styles.message}>{labels.empty}</p>
      ) : (
        <div className={styles.card}>
          <table className={styles.table}>
            <caption className={styles.caption}>{labels.caption}</caption>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c} scope="col">
                    {columns[c]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {page.rows.map((row) => (
                <tr key={row.auditId}>
                  <td className={styles.nowrap}>{row.at}</td>
                  <td>
                    <Pill tone={row.kindTone}>{row.kindLabel}</Pill>
                  </td>
                  <td>{row.staff}</td>
                  <td>{row.patient}</td>
                  <td className={styles.detail}>{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
