import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { PATIENTS_CONFIG } from "@/config/doctor/patients.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { useToday } from "@/hooks/time.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import { searchPatients } from "./patients.actions";
import { toResultRow } from "./patients.utils";

/** The search box and results; the query lives in the URL (?q=), so the header search lands here. */
export function usePatientSearch() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const params = useSearchParams();
  const { data, status, error } = useAppSelector((state) => state.patientsSearch);
  const { minQueryLength, queryParam, labels, errors } = PATIENTS_CONFIG;
  const query = (params.get(queryParam) ?? "").trim();
  const [draft, setDraft] = useState(query);
  const today = useToday();

  useEffect(() => {
    if (query.length >= minQueryLength) dispatch(searchPatients.request(query));
  }, [dispatch, query, minQueryLength]);

  const rows = useMemo(() => data.map((p) => toResultRow(p, today)), [data, today]);
  const hasQuery = query.length >= minQueryLength;

  return {
    draft,
    canSearch: draft.trim().length >= minQueryLength,
    hasQuery,
    isLoading: hasQuery && status === "loading",
    error: hasQuery ? toErrorMessage(error, errors) : null,
    rows: hasQuery && status === "succeeded" ? rows : [],
    isEmpty: hasQuery && status === "succeeded" && rows.length === 0,
    emptyLabel: fillTemplate(labels.empty, { query }),
    resultsLabel: fillTemplate(labels.results, { count: rows.length }),
    onDraftChange: setDraft,
    onSubmit: () => {
      const next = draft.trim();
      router.replace(next ? `${DOCTOR_ROUTES.patients}?${queryParam}=${encodeURIComponent(next)}` : DOCTOR_ROUTES.patients);
    },
  };
}
