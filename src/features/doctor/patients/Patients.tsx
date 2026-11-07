"use client";

import Link from "next/link";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { Avatar } from "@/components/doctor/Avatar/Avatar";
import { DoctorHeader } from "@/components/doctor/DoctorHeader/DoctorHeader";
import { IconChevron, IconSearch } from "@/components/icons";
import { PATIENTS_CONFIG } from "@/config/doctor/patients.config";
import { usePatientSearch } from "./patients.hooks";
import styles from "./Patients.module.scss";

/** Search over patients who have checked in with this doctor at least once. */
export function Patients() {
  const search = usePatientSearch();
  const { labels } = PATIENTS_CONFIG;

  return (
    <>
      <DoctorHeader title={labels.title} actions={null} />
      <div className={styles.page}>
        <form
          className={styles.form}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            search.onSubmit();
          }}
        >
          <div className={styles.box}>
            <IconSearch className={styles.boxIcon} aria-hidden />
            <input
              autoFocus
              value={search.draft}
              onChange={(e) => search.onDraftChange(e.target.value)}
              placeholder={labels.placeholder}
              aria-label={labels.placeholder}
              className={styles.input}
            />
          </div>
          <button type="submit" disabled={!search.canSearch} className={styles.submit}>
            {labels.search}
          </button>
        </form>
        <p className={styles.note}>{labels.note}</p>

        <div className={styles.results}>
          <ErrorMessage message={search.error} className={styles.error} />
          {!search.hasQuery && <p className={styles.empty}>{labels.prompt}</p>}
          {search.isLoading && <p className={styles.message}>{labels.loading}</p>}
          {search.isEmpty && <p className={styles.empty}>{search.emptyLabel}</p>}
          {search.rows.length > 0 && (
            <section className={styles.panel}>
              <h2 className={styles.count}>{search.resultsLabel}</h2>
              <ul>
                {search.rows.map((row) => (
                  <li key={row.patientId} className={styles.row}>
                    <Link href={row.href} className={styles.link}>
                      <Avatar name={row.name} seed={row.patientId} />
                      <span className={styles.who}>
                        <span className={styles.name}>
                          {row.name} <span className={styles.meta}>{row.meta}</span>
                        </span>
                        <span className={styles.phone}>{row.phone}</span>
                      </span>
                      <span className={styles.visits}>
                        <span>{row.visits}</span>
                        <span className={styles.last}>{row.lastVisit}</span>
                      </span>
                      <IconChevron className={styles.chevron} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
