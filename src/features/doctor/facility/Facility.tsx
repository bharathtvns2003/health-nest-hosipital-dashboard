"use client";

import Link from "next/link";
import { ErrorMessage } from "@/components/doctor/ErrorMessage/ErrorMessage";
import { BrandLogo } from "@/components/doctor/BrandLogo/BrandLogo";
import { IconChevron } from "@/components/icons";
import { FACILITY_CONFIG } from "@/config/doctor/facility.config";
import { useFacilityPicker } from "./facility.hooks";
import styles from "./Facility.module.scss";

/** Lets a doctor at several facilities choose where they are acting. */
export function Facility() {
  const picker = useFacilityPicker();
  const { labels } = FACILITY_CONFIG;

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
          {picker.rows.map((row) => (
            <button
              key={row.staffId}
              type="button"
              disabled={row.isSuspended || picker.openingId !== null}
              onClick={() => picker.onChoose(row)}
              className={styles.option}
            >
              <span className={styles.initial} aria-hidden>
                {row.facilityName.charAt(0)}
              </span>
              <span className={styles.text}>
                <span className={styles.name}>{row.facilityName}</span>
                <span className={styles.note}>{row.note}</span>
              </span>
              {picker.openingId === row.facilityId ? (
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
