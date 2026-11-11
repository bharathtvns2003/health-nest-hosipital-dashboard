"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/admin/Field/Field";
import { PhoneInput } from "@/components/admin/PhoneInput/PhoneInput";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/Modal/Modal";
import { ADMIN_COMMON } from "@/config/admin/common.config";
import { ADMINS_CONFIG } from "@/config/admin/admins.config";
import type { AddAdminRequest, AdminDraft } from "../../admins.types";
import { emptyAdminDraft, phoneProblem, toAddAdminRequest } from "../../admins.utils";
import styles from "./AddAdminForm.module.scss";

type AddAdminFormProps = {
  state: { isSaving: boolean; error: string | null };
  /** Pass a stable callback (Modal). */
  onClose: () => void;
  onCreate: (request: AddAdminRequest) => void;
};

/** Adds a super admin by the phone they sign in with (§15.3). */
export function AddAdminForm({ state, onClose, onCreate }: AddAdminFormProps) {
  const { form } = ADMINS_CONFIG;
  const [draft, setDraft] = useState<AdminDraft>(emptyAdminDraft);
  const request = toAddAdminRequest(draft);
  const problem = phoneProblem(draft);
  const canSubmit = request !== null && !state.isSaving;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (request && !state.isSaving) onCreate(request);
  };

  return (
    <Modal open title={form.title} onClose={onClose}>
      <form className={styles.form} onSubmit={submit}>
        <p className={styles.note}>{form.note}</p>
        <Field label={form.phone.label} hint={problem} isInvalid={problem !== null}>
          <PhoneInput required value={draft.phone} onChange={(phone) => setDraft({ ...draft, phone })} />
        </Field>
        <Field label={form.fullName.label}>
          <input
            maxLength={form.fullName.max}
            placeholder={form.fullName.placeholder}
            value={draft.fullName}
            onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
          />
        </Field>
        <ErrorMessage message={state.error} />
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onClose}>
            {ADMIN_COMMON.cancel}
          </button>
          <button type="submit" className={styles.submit} disabled={!canSubmit}>
            {state.isSaving ? form.adding : form.add}
          </button>
        </div>
      </form>
    </Modal>
  );
}
