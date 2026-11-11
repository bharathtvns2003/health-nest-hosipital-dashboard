import { useId, type FormEvent } from "react";
import { Avatar } from "@/components/Avatar/Avatar";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconCheck, IconPhone } from "@/components/icons";
import { Pill } from "@/components/Pill/Pill";
import { BOOKING_CONFIG } from "@/config/frontdesk/booking.config";
import type { FormState, PatientOption, PhoneLookupView, RegisterPatientRequest } from "../../booking.types";
import { isWholePhone } from "../../booking.utils";
import { RegisterForm } from "../RegisterForm/RegisterForm";
import styles from "./PatientStep.module.scss";

type PatientStepProps = {
  phone: string;
  onPhoneChange: (phone: string) => void;
  lookup: PhoneLookupView;
  onFind: (phone: string) => void;
  selected: PatientOption | null;
  onSelect: (patient: PatientOption) => void;
  isRegistering: boolean;
  onRegisteringChange: (isRegistering: boolean) => void;
  register: FormState;
  onRegister: (request: RegisterPatientRequest) => void;
};

/** Step 1: find the records on the patient's phone, pick one, or register someone new on it. */
export function PatientStep({
  phone,
  onPhoneChange,
  lookup,
  onFind,
  selected,
  onSelect,
  isRegistering,
  onRegisteringChange,
  register,
  onRegister,
}: PatientStepProps) {
  const { booking } = BOOKING_CONFIG;
  const phoneId = useId();
  const canFind = isWholePhone(phone) && !lookup.isLoading;
  const find = (event: FormEvent) => {
    event.preventDefault();
    if (canFind) onFind(phone);
  };
  const showRegister = lookup.phone !== null && (isRegistering || lookup.records.length === 0);

  return (
    <div className={styles.step}>
      <form className={styles.field} onSubmit={find}>
        <label className={styles.label} htmlFor={phoneId}>
          {booking.phone}
        </label>
        <div className={styles.findRow}>
          <span className={styles.searchBox}>
            <IconPhone className={styles.searchIcon} aria-hidden />
            <input
              id={phoneId}
              className={styles.searchInput}
              type="tel"
              inputMode="tel"
              autoComplete="off"
              autoFocus
              placeholder={booking.phonePlaceholder}
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
            />
          </span>
          <button type="submit" className={styles.find} disabled={!canFind}>
            {lookup.isLoading ? booking.finding : booking.find}
          </button>
        </div>
        {!lookup.phone && !lookup.error && <p className={styles.note}>{booking.phoneHint}</p>}
      </form>

      <ErrorMessage message={lookup.error} />
      {lookup.emptyNote && (
        <p className={styles.note} aria-live="polite">
          {lookup.emptyNote}
        </p>
      )}

      {lookup.records.length > 0 && !isRegistering && (
        <div className={styles.field}>
          <span className={styles.label}>{booking.records}</span>
          <ul className={styles.list}>
            {lookup.records.map((patient) => {
              const isSelected = patient.patientId === selected?.patientId;
              return (
                <li key={patient.patientId}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    className={`${styles.patient} ${isSelected ? styles.selected : ""}`}
                    onClick={() => onSelect(patient)}
                  >
                    <Avatar name={patient.name} seed={patient.patientId} size="sm" />
                    <span className={styles.patientText}>
                      <span className={styles.patientName}>{patient.name}</span>
                      <span className={styles.patientMeta}>{patient.meta}</span>
                    </span>
                    {patient.isOwner && <Pill tone="teal">{booking.owner}</Pill>}
                    {isSelected && <IconCheck className={styles.check} aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
          <button type="button" className={styles.link} onClick={() => onRegisteringChange(true)}>
            {booking.addPerson}
          </button>
        </div>
      )}

      {showRegister && lookup.phone && (
        <>
          <RegisterForm phone={lookup.phone} hasOwner={lookup.hasOwner} state={register} onRegister={onRegister} />
          {lookup.records.length > 0 && (
            <button type="button" className={styles.link} onClick={() => onRegisteringChange(false)}>
              {booking.cancelAdd}
            </button>
          )}
        </>
      )}
    </div>
  );
}
