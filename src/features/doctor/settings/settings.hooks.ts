import { useCallback, useEffect, useState } from "react";
import { SETTINGS_CONFIG } from "@/config/doctor/settings.config";
import { useVitalFields } from "@/features/doctor/patient-record/patient-record.hooks";
import { useDoctorProfile, useProfileSave } from "@/features/doctor/profile/profile.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import type { SettingsField, SettingsForm, VitalRow } from "./settings.types";
import { toFieldViews, toProfileUpdate, toSettingsForm, toVitalKey, toVitalRows } from "./settings.utils";

const FIELD_VIEWS = toFieldViews();

/** My profile: the professional details, the vitals template and the signature, saved in one PATCH. */
export function useSettings() {
  const { profile, isLoading } = useDoctorProfile();
  const { status, error, save } = useProfileSave();
  const fields = useVitalFields();
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [vitals, setVitals] = useState<VitalRow[] | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Show the toast once the save lands, then forget the picked signature (it is never sent back).
  const saved = submitted && status === "succeeded";
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSignature(null), 0);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const currentForm = form ?? (profile ? toSettingsForm(profile) : null);
  const currentVitals = vitals ?? toVitalRows(fields);
  const onDismissSaved = useCallback(() => setSubmitted(false), []);

  return {
    isLoading,
    form: currentForm,
    fieldViews: FIELD_VIEWS,
    vitals: currentVitals,
    signature,
    isSaving: status === "loading",
    showSaved: saved,
    error: submitted ? toErrorMessage(error, SETTINGS_CONFIG.saveErrors) : null,
    onField: (field: SettingsField, value: string) => currentForm && setForm({ ...currentForm, [field]: value }),
    onVitalChange: (index: number, patch: Partial<VitalRow>) =>
      setVitals(
        currentVitals.map((v, i) =>
          i === index ? { ...v, ...patch, key: v.key || toVitalKey(patch.label ?? v.label) } : v,
        ),
      ),
    onAddVital: () => setVitals([...currentVitals, { key: "", label: "", unit: "" }]),
    onRemoveVital: (index: number) => setVitals(currentVitals.filter((_, i) => i !== index)),
    onSignature: setSignature,
    onDismissSaved,
    onSubmit: () => {
      if (!profile || !currentForm) return;
      setSubmitted(true);
      save(profile.staffId, toProfileUpdate(currentForm, currentVitals, signature, profile));
    },
  };
}
