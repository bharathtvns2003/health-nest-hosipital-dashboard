"use client";

import { useState } from "react";
import { IconSpark } from "@/components/icons";
import { QUEUE } from "./dashboard.data";
import { Avatar, Pill } from "./Pill";
import styles from "./DoctorDashboard.module.scss";

const FILTERS = ["All", "In-person", "Online"] as const;

export function LiveQueue() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const rows = QUEUE.filter((r) => filter === "All" || r.type === filter);

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <h2 className={styles.cardTitle}>Live queue</h2>
        <div className={styles.segmented}>
          {FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`${styles.segment} ${filter === t ? styles.segmentActive : ""}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Type</th>
              <th>Time</th>
              <th>Context</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.abha}>
                <td>
                  <div className={styles.patient}>
                    <Avatar init={r.init} color={r.av} />
                    <div>
                      <div className={styles.patientName}>
                        {r.name} · {r.age}
                      </div>
                      <div className={styles.patientMeta}>ABHA ••• {r.abha}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <Pill tone={r.type === "In-person" ? "good" : "teal"}>{r.type}</Pill>
                </td>
                <td className={styles.time}>{r.time}</td>
                <td>
                  {r.context === "Mitra ready" ? (
                    <Pill tone="good">
                      <IconSpark className={styles.pillIcon} /> Mitra ready
                    </Pill>
                  ) : (
                    <Pill tone="warn">Intake pending</Pill>
                  )}
                </td>
                <td>
                  <Pill tone={r.statusTone}>{r.status}</Pill>
                </td>
                <td className={styles.actionCell}>
                  {r.action === "Start" ? (
                    <button type="button" className={styles.buttonPrimary}>
                      Start
                    </button>
                  ) : (
                    <button type="button" className={styles.buttonOutline}>
                      {r.type === "Online" ? "Join" : "Open"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
