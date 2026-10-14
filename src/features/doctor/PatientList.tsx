"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { fetchPatients } from "@/store/actions";
import styles from "./PatientList.module.scss";

export function PatientList() {
  const dispatch = useAppDispatch();
  const { data: patients, status, error } = useAppSelector((state) => state.patients);

  useEffect(() => {
    dispatch(fetchPatients.request());
  }, [dispatch]);

  if (status === "loading" || status === "idle") return <p className={styles.message}>Loading patients…</p>;
  if (status === "failed") return <p className={styles.error}>{error}</p>;

  return (
    <ul className={styles.list}>
      {patients.map((patient) => (
        <li key={patient.id} className={styles.item}>
          <span>
            {patient.name} <span className={styles.ward}>· {patient.ward}</span>
          </span>
          <span>{patient.heartRate} bpm</span>
        </li>
      ))}
    </ul>
  );
}
