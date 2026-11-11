import { useEffect, useMemo, useState } from "react";
import { AUDIT_CONFIG } from "@/config/admin/audit.config";
import { useFacilityOptions } from "@/features/admin/facilities/facilities.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { fetchAudit } from "./audit.actions";
import type { AuditFilters } from "./audit.types";
import { emptyAuditFilters, isFiltered, toActionOptions, toAuditQuery, toAuditRow, toPager } from "./audit.utils";

const ACTION_OPTIONS = toActionOptions();

/** Everything the Audit log page renders, plus its handlers. */
export function useAudit() {
  const dispatch = useAppDispatch();
  const { data, status, error } = useAppSelector((state) => state.adminAudit);
  const facilities = useFacilityOptions();
  const [filters, setFilters] = useState<AuditFilters>(emptyAuditFilters);
  const [page, setPage] = useState(0);

  const query = useMemo(() => toAuditQuery(filters, page), [filters, page]);
  useEffect(() => {
    dispatch(fetchAudit.request(query));
  }, [dispatch, query]);

  const facilityNames = useMemo(() => Object.fromEntries(facilities.map((f) => [f.id, f.name])), [facilities]);
  const rows = useMemo(() => (data ? data.entries.map((e) => toAuditRow(e, facilityNames)) : []), [data, facilityNames]);

  return {
    // A page from earlier filters stays on screen while the next one loads.
    isLoading: data === null && status !== "failed",
    isRefreshing: status === "loading",
    error: toErrorMessage(error, AUDIT_CONFIG.errors),
    rows,
    filters,
    facilities,
    actions: ACTION_OPTIONS,
    isFiltered: isFiltered(filters),
    // Any new filter starts again from the first page.
    onFiltersChange: (change: Partial<AuditFilters>) => {
      setFilters((current) => ({ ...current, ...change }));
      setPage(0);
    },
    onClearFilters: () => {
      setFilters(emptyAuditFilters);
      setPage(0);
    },
    pager: toPager(data, page),
    onPageChange: setPage,
  };
}
