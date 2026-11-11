import { useCallback, useEffect, useMemo, useState } from "react";
import { FACILITIES_CONFIG } from "@/config/admin/facilities.config";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import {
  clearFacilityNotice,
  createFacility,
  fetchFacilities,
  resetFacilitySave,
  updateFacility,
} from "./facilities.actions";
import type {
  CreateFacilityRequest,
  Facility,
  FacilityDialog,
  FacilityFilter,
  UpdateFacilityBody,
} from "./facilities.types";
import { filterFacilities, toFacilityOptions, toFacilityRow, toFilterOptions, toToastMessage } from "./facilities.utils";

const { errors } = FACILITIES_CONFIG;

/** Everything the Facilities page renders, plus its handlers. */
export function useFacilities() {
  const dispatch = useAppDispatch();
  const { list, save, notice } = useAppSelector((state) => state.adminFacilities);
  const [filter, setFilter] = useState<FacilityFilter>("ALL");
  const [dialog, setDialog] = useState<FacilityDialog | null>(null);

  useEffect(() => {
    dispatch(fetchFacilities.request());
  }, [dispatch]);

  // Close the dialog once its save went through.
  const [seenNotice, setSeenNotice] = useState(notice);
  if (seenNotice !== notice) {
    setSeenNotice(notice);
    if (notice) setDialog(null);
  }

  const rows = useMemo(() => filterFacilities(list.data, filter).map(toFacilityRow), [list.data, filter]);
  const filters = useMemo(() => toFilterOptions(list.data, filter), [list.data, filter]);

  const open = (next: FacilityDialog | null) => {
    dispatch(resetFacilitySave());
    setDialog(next);
  };
  const onClose = useCallback(() => {
    dispatch(resetFacilitySave());
    setDialog(null);
  }, [dispatch]);
  const onToastClose = useCallback(() => dispatch(clearFacilityNotice()), [dispatch]);

  return {
    isLoading: list.status === "idle" || (list.status === "loading" && list.data.length === 0),
    error: toErrorMessage(list.error, errors),
    hasAny: list.data.length > 0,
    rows,
    filters,
    onFilterChange: setFilter,
    dialog,
    form: {
      isSaving: save.status === "loading",
      error: toErrorMessage(save.error, errors),
    },
    onNew: () => open({ kind: "create" }),
    onEdit: (facility: Facility) => open({ kind: "edit", facility }),
    onSuspend: (facility: Facility) => open({ kind: "suspend", facility }),
    onClose,
    onCreate: (request: CreateFacilityRequest) => dispatch(createFacility.request(request)),
    onSave: (facility: Facility, body: UpdateFacilityBody) =>
      dispatch(updateFacility.request({ facilityId: facility.facilityId, change: "update", body })),
    onConfirmSuspend: (facility: Facility) =>
      dispatch(updateFacility.request({ facilityId: facility.facilityId, change: "suspend", body: { status: "INACTIVE" } })),
    onRestore: (facility: Facility) =>
      dispatch(updateFacility.request({ facilityId: facility.facilityId, change: "restore", body: { status: "ACTIVE" } })),
    restoreError: save.change === "restore" ? toErrorMessage(save.error, errors) : null,
    toast: {
      message: toToastMessage(notice),
      show: notice !== null,
      onClose: onToastClose,
    },
  };
}

/**
 * Every facility as a name and id, for other console pages (the audit filter, the staff page's
 * title). Loads the list once if no page has yet.
 */
export function useFacilityOptions() {
  const dispatch = useAppDispatch();
  const { data, status } = useAppSelector((state) => state.adminFacilities.list);

  useEffect(() => {
    if (status === "idle") dispatch(fetchFacilities.request());
  }, [dispatch, status]);

  return useMemo(() => toFacilityOptions(data), [data]);
}
