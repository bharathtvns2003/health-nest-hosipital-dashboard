import { useCallback, useEffect, useMemo, useState } from "react";
import { FACILITY_STAFF_CONFIG } from "@/config/admin/facility-staff.config";
import { ADMIN_ROUTES } from "@/config/admin/routes.config";
import { useFacilityOptions } from "@/features/admin/facilities/facilities.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import {
  addStaff,
  clearStaffNotice,
  fetchFacilityStaff,
  fetchStaffDepartments,
  removeStaff,
  resetStaffSave,
  updateStaff,
} from "./facility-staff.actions";
import type { AddStaffBody, StaffDialog, StaffProfile, UpdateStaffBody } from "./facility-staff.types";
import { toDepartmentNames, toStaffRow, toToastMessage } from "./facility-staff.utils";

const { errors, departmentErrors } = FACILITY_STAFF_CONFIG;

/** Everything one facility's staff page renders, plus its handlers. */
export function useFacilityStaff(facilityId: string) {
  const dispatch = useAppDispatch();
  const state = useAppSelector((s) => s.adminFacilityStaff);
  const facilities = useFacilityOptions();
  const [dialog, setDialog] = useState<StaffDialog | null>(null);

  useEffect(() => {
    dispatch(fetchFacilityStaff.request(facilityId));
  }, [dispatch, facilityId]);

  const departmentsStatus = state.departments.status;
  useEffect(() => {
    if (departmentsStatus === "idle") dispatch(fetchStaffDepartments.request());
  }, [dispatch, departmentsStatus]);

  // Close the dialog once its save went through.
  const [seenNotice, setSeenNotice] = useState(state.notice);
  if (seenNotice !== state.notice) {
    setSeenNotice(state.notice);
    if (state.notice) setDialog(null);
  }

  // Another facility's list, left from an earlier visit, is not shown while this one loads.
  const isHere = state.facilityId === facilityId;
  const list = isHere ? state.list : null;
  const departmentNames = useMemo(() => toDepartmentNames(state.departments.data), [state.departments.data]);
  const rows = useMemo(
    () => (list ? list.data.map((p) => toStaffRow(p, departmentNames)) : []),
    [list, departmentNames],
  );
  const facilityName = facilities.find((f) => f.id === facilityId)?.name ?? null;

  const open = (next: StaffDialog) => {
    dispatch(resetStaffSave());
    setDialog(next);
  };
  const onClose = useCallback(() => {
    dispatch(resetStaffSave());
    setDialog(null);
  }, [dispatch]);
  const onToastClose = useCallback(() => dispatch(clearStaffNotice()), [dispatch]);

  return {
    title: facilityName ? fillTemplate(FACILITY_STAFF_CONFIG.titleFor, { name: facilityName }) : FACILITY_STAFF_CONFIG.title,
    backHref: ADMIN_ROUTES.facilities,
    isLoading: !list || list.status === "idle" || (list.status === "loading" && list.data.length === 0),
    error: list ? toErrorMessage(list.error, errors) : null,
    rows,
    departments: {
      options: state.departments.data,
      isLoading: departmentsStatus === "loading",
      error: toErrorMessage(state.departments.error, departmentErrors),
    },
    dialog,
    form: { isSaving: state.save.status === "loading", error: toErrorMessage(state.save.error, errors) },
    onAdd: () => open({ kind: "add" }),
    onEdit: (profile: StaffProfile) => open({ kind: "edit", profile }),
    onRemove: (profile: StaffProfile) => open({ kind: "remove", profile }),
    onClose,
    onCreate: (body: AddStaffBody) => dispatch(addStaff.request({ facilityId, body })),
    onSave: (profile: StaffProfile, body: UpdateStaffBody) =>
      dispatch(updateStaff.request({ facilityId, staffId: profile.staffId, body })),
    onConfirmRemove: (profile: StaffProfile) => dispatch(removeStaff.request({ facilityId, staffId: profile.staffId })),
    toast: { message: toToastMessage(state.notice), show: state.notice !== null, onClose: onToastClose },
  };
}
