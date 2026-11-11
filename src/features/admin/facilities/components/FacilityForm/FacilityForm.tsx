"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/admin/Field/Field";
import { PhoneInput } from "@/components/admin/PhoneInput/PhoneInput";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/Modal/Modal";
import { ADMIN_COMMON, FACILITY_TYPES } from "@/config/admin/common.config";
import { FACILITIES_CONFIG } from "@/config/admin/facilities.config";
import { fillTemplate } from "@/utils/string.utils";
import type {
  CreateFacilityRequest,
  Facility,
  FacilityDraft,
  FacilityType,
  UpdateFacilityBody,
} from "../../facilities.types";
import {
  emptyFacilityDraft,
  toCreateRequest,
  toFacilityDraft,
  toUpdateBody,
} from "../../facilities.utils";
import { isValidPhone } from "@/utils/phone.utils";
import styles from "./FacilityForm.module.scss";

type FacilityFormProps = {
  /** Null creates a facility with its first admin (§15.6); otherwise edits its details (§15.7). */
  facility: Facility | null;
  state: { isSaving: boolean; error: string | null };
  /** Pass a stable callback (Modal). */
  onClose: () => void;
  onCreate: (request: CreateFacilityRequest) => void;
  onSave: (facility: Facility, body: UpdateFacilityBody) => void;
};

export function FacilityForm({ facility, state, onClose, onCreate, onSave }: FacilityFormProps) {
  const { form } = FACILITIES_CONFIG;
  const [draft, setDraft] = useState<FacilityDraft>(facility ? toFacilityDraft(facility) : emptyFacilityDraft);
  const set = <K extends keyof FacilityDraft>(key: K, value: FacilityDraft[K]) => setDraft({ ...draft, [key]: value });

  const createRequest = facility ? null : toCreateRequest(draft);
  const updateBody = facility ? toUpdateBody(draft, facility) : null;
  const canSubmit = (facility ? updateBody !== null : createRequest !== null) && !state.isSaving;
  const phoneHint = draft.adminPhone && !isValidPhone(draft.adminPhone) ? ADMIN_COMMON.phone.invalid : null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    if (facility && updateBody) onSave(facility, updateBody);
    else if (createRequest) onCreate(createRequest);
  };

  const title = facility ? fillTemplate(form.editTitle, { name: facility.name }) : form.createTitle;
  const submitLabel = facility ? (state.isSaving ? form.saving : form.save) : state.isSaving ? form.creating : form.create;

  return (
    <Modal open title={title} onClose={onClose} wide>
      <form className={styles.form} onSubmit={submit}>
        {!facility && <h3 className={styles.section}>{form.facilitySection}</h3>}
        <div className={styles.grid}>
          <Field label={form.name.label}>
            <input
              required
              maxLength={form.name.max}
              placeholder={form.name.placeholder}
              value={draft.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </Field>
          {!facility && (
            <Field label={form.type.label}>
              <select value={draft.type} onChange={(e) => set("type", e.target.value as FacilityType)}>
                {FACILITY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {ADMIN_COMMON.facilityTypes[type]}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label={form.address.label} wide={!facility}>
            <input
              maxLength={form.address.max}
              placeholder={form.address.placeholder}
              value={draft.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </Field>
          <Field label={form.phone.label}>
            <input
              type="tel"
              maxLength={form.phone.max}
              placeholder={form.phone.placeholder}
              value={draft.phone}
              onChange={(e) => set("phone", e.target.value)}
            />
          </Field>
        </div>

        {!facility && (
          <>
            <h3 className={styles.section}>{form.adminSection}</h3>
            <div className={styles.grid}>
              <Field label={form.adminName.label}>
                <input
                  required
                  maxLength={form.adminName.max}
                  placeholder={form.adminName.placeholder}
                  value={draft.adminName}
                  onChange={(e) => set("adminName", e.target.value)}
                />
              </Field>
              <Field label={form.adminPhone.label} hint={phoneHint} isInvalid={phoneHint !== null}>
                <PhoneInput required value={draft.adminPhone} onChange={(digits) => set("adminPhone", digits)} />
              </Field>
            </div>
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={draft.adminIsDoctor}
                onChange={(e) => set("adminIsDoctor", e.target.checked)}
              />
              <span>{form.adminIsDoctor}</span>
            </label>
          </>
        )}

        <ErrorMessage message={state.error} />
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onClose}>
            {ADMIN_COMMON.cancel}
          </button>
          <button type="submit" className={styles.submit} disabled={!canSubmit}>
            {submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
