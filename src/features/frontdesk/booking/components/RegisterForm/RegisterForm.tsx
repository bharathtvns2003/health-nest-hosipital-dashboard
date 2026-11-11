"use client";

import { useState, type FormEvent } from "react";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Select } from "@/components/frontdesk/Select/Select";
import { AGE_INPUTS, BLOOD_GROUPS, BOOKING_CONFIG, RELATIONSHIPS } from "@/config/frontdesk/booking.config";
import { FRONTDESK_COMMON } from "@/config/frontdesk/common.config";
import { GENDERS } from "@/constants/enums";
import { fillTemplate } from "@/utils/string.utils";
import { toDisplayPhone } from "@/utils/phone.utils";
import type { FormState, NewPatientDraft, RegisterPatientRequest } from "../../booking.types";
import { emptyPatientDraft, toRegisterRequest } from "../../booking.utils";
import styles from "./RegisterForm.module.scss";

type RegisterFormProps = {
  /** E.164, as the search answered it. */
  phone: string;
  /** The phone already has its owner's record, so this person is a relative. */
  hasOwner: boolean;
  state: FormState;
  onRegister: (request: RegisterPatientRequest) => void;
};

/** A new record on a phone (contract §6.2): name, gender, relationship, and an age or a date of birth. */
export function RegisterForm({ phone, hasOwner, state, onRegister }: RegisterFormProps) {
  const { booking, relationships } = BOOKING_CONFIG;
  const { genders } = FRONTDESK_COMMON;
  const fields = booking.newPatient;
  const [draft, setDraft] = useState<NewPatientDraft>({ ...emptyPatientDraft, relationship: hasOwner ? "" : "SELF" });
  const set = (key: keyof NewPatientDraft, value: string) => setDraft({ ...draft, [key]: value });
  const request = toRegisterRequest(draft, phone);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (request && !state.isSaving) onRegister(request);
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <h3 className={styles.title}>{fillTemplate(fields.title, { phone: toDisplayPhone(phone) })}</h3>
      <div className={styles.grid}>
        <label className={styles.field}>
          <span className={styles.label}>{fields.fullName.label}</span>
          <input className={styles.input} placeholder={fields.fullName.placeholder} value={draft.fullName} onChange={(e) => set("fullName", e.target.value)} />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{fields.gender.label}</span>
          <Select value={draft.gender} onChange={(e) => set("gender", e.target.value)}>
            <option value="">{fields.gender.placeholder}</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {genders[g]}
              </option>
            ))}
          </Select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{fields.relationship.label}</span>
          <Select value={draft.relationship} onChange={(e) => set("relationship", e.target.value)}>
            <option value="">{fields.relationship.placeholder}</option>
            {RELATIONSHIPS.map((r) => (
              <option key={r} value={r} disabled={r === "SELF" && hasOwner}>
                {relationships[r]}
              </option>
            ))}
          </Select>
          {hasOwner && <span className={styles.hint}>{fields.ownerTaken}</span>}
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{fields.bloodGroup.label}</span>
          <Select value={draft.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
            <option value="">{fields.bloodGroup.placeholder}</option>
            {BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{fields.emergencyContactName.label}</span>
          <input
            className={styles.input}
            placeholder={fields.emergencyContactName.placeholder}
            value={draft.emergencyContactName}
            onChange={(e) => set("emergencyContactName", e.target.value)}
          />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{fields.emergencyContactPhone.label}</span>
          <input
            className={styles.input}
            type="tel"
            inputMode="tel"
            placeholder={fields.emergencyContactPhone.placeholder}
            value={draft.emergencyContactPhone}
            onChange={(e) => set("emergencyContactPhone", e.target.value)}
          />
        </label>
      </div>

      <div className={styles.toggle} role="group">
        {AGE_INPUTS.map((input) => (
          <button
            key={input}
            type="button"
            aria-pressed={draft.ageInput === input}
            className={`${styles.toggleButton} ${draft.ageInput === input ? styles.toggleActive : ""}`}
            onClick={() => set("ageInput", input)}
          >
            {fields.ageInput[input]}
          </button>
        ))}
      </div>
      {draft.ageInput === "age" ? (
        <label className={styles.field}>
          <span className={styles.label}>{fields.ageYears.label}</span>
          <input
            className={styles.input}
            inputMode="numeric"
            placeholder={fields.ageYears.placeholder}
            value={draft.ageYears}
            onChange={(e) => set("ageYears", e.target.value)}
          />
        </label>
      ) : (
        <label className={styles.field}>
          <span className={styles.label}>{fields.dateOfBirth.label}</span>
          <input className={styles.input} type="date" value={draft.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} />
        </label>
      )}

      <ErrorMessage message={state.error} />
      <button type="submit" className={styles.submit} disabled={!request || state.isSaving}>
        {state.isSaving ? fields.registering : fields.register}
      </button>
    </form>
  );
}
