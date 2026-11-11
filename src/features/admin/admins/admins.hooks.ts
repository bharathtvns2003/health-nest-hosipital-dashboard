import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ADMINS_CONFIG } from "@/config/admin/admins.config";
import { AUTH_ROUTES } from "@/config/auth/routes.config";
import { useCurrentAdminId } from "@/features/admin/access/access.hooks";
import { useAppDispatch, useAppSelector } from "@/hooks/store.hooks";
import { toErrorMessage } from "@/utils/store.utils";
import { addAdmin, clearAdminNotice, fetchAdmins, removeAdmin, resetAdminSave } from "./admins.actions";
import type { AddAdminRequest, AdminDialog, AdminRow } from "./admins.types";
import { toAdminRow, toToastMessage } from "./admins.utils";

const { errors } = ADMINS_CONFIG;

/** Everything the Super admins page renders, plus its handlers. */
export function useAdmins() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { list, save, notice } = useAppSelector((state) => state.adminAdmins);
  const currentUserId = useCurrentAdminId();
  const [dialog, setDialog] = useState<AdminDialog | null>(null);

  useEffect(() => {
    dispatch(fetchAdmins.request());
  }, [dispatch]);

  // Close the dialog once its save went through.
  const [seenNotice, setSeenNotice] = useState(notice);
  if (seenNotice !== notice) {
    setSeenNotice(notice);
    if (notice) setDialog(null);
  }

  // Removing yourself ends your console access: back to the workspace chooser.
  const removedSelf = notice?.change === "remove" && notice.userId === currentUserId;
  useEffect(() => {
    if (removedSelf) router.replace(AUTH_ROUTES.workspace);
  }, [removedSelf, router]);

  const rows = useMemo(() => list.data.map((a) => toAdminRow(a, currentUserId)), [list.data, currentUserId]);

  const open = (next: AdminDialog) => {
    dispatch(resetAdminSave());
    setDialog(next);
  };
  const onClose = useCallback(() => {
    dispatch(resetAdminSave());
    setDialog(null);
  }, [dispatch]);
  const onToastClose = useCallback(() => dispatch(clearAdminNotice()), [dispatch]);

  return {
    isLoading: list.status === "idle" || (list.status === "loading" && list.data.length === 0),
    error: toErrorMessage(list.error, errors),
    rows,
    dialog,
    form: { isSaving: save.status === "loading", error: toErrorMessage(save.error, errors) },
    onAdd: () => open({ kind: "add" }),
    onRemove: (admin: AdminRow) => open({ kind: "remove", admin }),
    onClose,
    onCreate: (request: AddAdminRequest) => dispatch(addAdmin.request(request)),
    onConfirmRemove: (admin: AdminRow) =>
      dispatch(removeAdmin.request({ userId: admin.userId, name: admin.hasName ? admin.name : admin.phone })),
    toast: { message: toToastMessage(notice), show: notice !== null, onClose: onToastClose },
  };
}
