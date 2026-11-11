"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/admin/Field/Field";
import { PhoneInput } from "@/components/admin/PhoneInput/PhoneInput";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Modal } from "@/components/Modal/Modal";
import { ADMIN_COMMON, ADMIN_STAFF_TYPES } from "@/config/admin/common.config";
import { FACILITY_STAFF_CONFIG } from "@/config/admin/facility-staff.config";
import { fillTemplate } from "@/utils/string.utils";
import type {
  AddStaffBody,
  Department,
  StaffDraft,
  StaffProfile,
  StaffType,
  UpdateStaffBody,
} from "../../facility-staff.types";
import { emptyStaffDraft, toAddBody, toDraftProblems, toStaffDraft, toUpdateBody } from "../../facility-staff.utils";
import styles from "./StaffForm.module.scss";

type StaffFormProps = {
  /** Null adds someone by their login phone (§15.9); otherwise edits the profile (§15.10). */
  profile: StaffProfile | null;
  departments: { options: Department[]; isLoading: boolean; error: string | null };
  state: { isSaving: boolean; error: string | null };
  /** Pass a stable callback (Modal). */
  onClose: () => void;
  onCreate: (body: AddStaffBody) => void;
  onSave: (profile: StaffProfile, body: UpdateStaffBody) => void;
};

export function StaffForm({ profile, departments, state, onClose, onCreate, onSave }: StaffFormProps) {
  const { form } = FACILITY_STAFF_CONFIG;
  const [draft, setDraft] = useState<StaffDraft>(profile ? toStaffDraft(profile) : emptyStaffDraft);
  const set = (key: keyof StaffDraft, value: string) => setDraft({ ...draft, [key]: value });

  const problems = toDraftProblems(draft);
  const addBody = profile ? null : toAddBody(draft);
  const updateBody = profile ? toUpdateBody(draft, profile) : null;
  const canSubmit = (profile ? updateBody !== null : addBody !== null) && !state.isSaving;
  const isDoctor = (profile?.staffType ?? draft.staffType) === "DOCTOR";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    if (profile && updateBody) onSave(profile, updateBody);
    else if (addBody) onCreate(addBody);
  };

  const title = profile ? fillTemplate(form.editTitle, { name: profile.fullName }) : form.addTitle;
  const submitLabel = profile ? (state.isSaving ? form.saving : form.save) : state.isSaving ? form.adding : form.add;

  return (
    <Modal open title={title} onClose={onClose} wide>
      <form className={styles.form} onSubmit={submit}>
        <div className={styles.grid}>
          {!profile && (
            <Field label={form.staffType.label}>
              <select value={draft.staffType} onChange={(e) => set("staffType", e.target.value as StaffType)}>
                {ADMIN_STAFF_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {ADMIN_COMMON.staffTypes[type]}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label={form.fullName.label}>
            <input
              required
              maxLength={form.fullName.max}
              placeholder={form.fullName.placeholder}
              value={draft.fullName}
              onChange={(e) => set("fullName", e.target.value)}
            />
          </Field>
          {profile ? (
            <Field label={form.contactPhone.label}>
              <input
                type="tel"
                maxLength={form.contactPhone.max}
                placeholder={form.contactPhone.placeholder}
                value={draft.contactPhone}
                onChange={(e) => set("contactPhone", e.target.value)}
              />
            </Field>
          ) : (
            <Field label={form.phone.label} hint={problems.phone} isInvalid={problems.phone !== null}>
              <PhoneInput required value={draft.phone} onChange={(digits) => set("phone", digits)} />
            </Field>
          )}
        </div>

        {isDoctor && (
          <>
            <h3 className={styles.section}>{form.doctorSection}</h3>
            <div className={styles.grid}>
              <Field label={form.department.label} hint={departments.error} isInvalid={departments.error !== null}>
                <select
                  value={draft.department}
                  onChange={(e) => set("department", e.target.value)}
                  disabled={departments.isLoading}
                >
                  <option value="">{departments.isLoading ? form.department.loading : form.department.placeholder}</option>
                  {departments.options.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={form.specialty.label}>
                <input
                  maxLength={form.specialty.max}
                  placeholder={form.specialty.placeholder}
                  value={draft.specialty}
                  onChange={(e) => set("specialty", e.target.value)}
                />
              </Field>
              <Field
                label={form.consultationFee.label}
                hint={problems.consultationFee}
                isInvalid={problems.consultationFee !== null}
              >
                <input
                  inputMode="decimal"
                  placeholder={form.consultationFee.placeholder}
                  value={draft.consultationFee}
                  onChange={(e) => set("consultationFee", e.target.value)}
                />
              </Field>
              <Field label={form.roomNumber.label}>
                <input
                  maxLength={form.roomNumber.max}
                  placeholder={form.roomNumber.placeholder}
                  value={draft.roomNumber}
                  onChange={(e) => set("roomNumber", e.target.value)}
                />
              </Field>
              <Field
                label={form.slotDurationMinutes.label}
                hint={problems.slotDurationMinutes}
                isInvalid={problems.slotDurationMinutes !== null}
              >
                <input
                  inputMode="numeric"
                  placeholder={form.slotDurationMinutes.placeholder}
                  value={draft.slotDurationMinutes}
                  onChange={(e) => set("slotDurationMinutes", e.target.value)}
                />
              </Field>
            </div>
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
