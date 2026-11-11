"use client";

import Link from "next/link";
import { AdminHeader } from "@/components/admin/AdminHeader/AdminHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog/ConfirmDialog";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconBack, IconPlus } from "@/components/icons";
import { Toast } from "@/components/Toast/Toast";
import { ADMIN_COMMON } from "@/config/admin/common.config";
import { FACILITY_STAFF_CONFIG } from "@/config/admin/facility-staff.config";
import { fillTemplate } from "@/utils/string.utils";
import { StaffForm } from "./components/StaffForm/StaffForm";
import { StaffTable } from "./components/StaffTable/StaffTable";
import { useFacilityStaff } from "./facility-staff.hooks";
import styles from "./FacilityStaff.module.scss";

/** One facility's staff, removed roles included (contract §15.8–15.11). */
export function FacilityStaff({ facilityId }: { facilityId: string }) {
  const page = useFacilityStaff(facilityId);
  const config = FACILITY_STAFF_CONFIG;
  const { dialog } = page;

  return (
    <>
      <AdminHeader
        title={page.title}
        actions={
          <button type="button" className={styles.primary} onClick={page.onAdd}>
            <IconPlus className={styles.icon} aria-hidden />
            {config.addStaff}
          </button>
        }
      >
        <Link href={page.backHref} className={styles.back}>
          <IconBack className={styles.icon} aria-hidden />
          {config.back}
        </Link>
      </AdminHeader>

      <ErrorMessage message={page.error} variant="banner" className={styles.error} />

      {page.isLoading ? (
        <p className={styles.message}>{config.loading}</p>
      ) : page.rows.length === 0 ? (
        !page.error && <p className={styles.message}>{config.empty}</p>
      ) : (
        <StaffTable rows={page.rows} isBusy={page.form.isSaving} onEdit={page.onEdit} onRemove={page.onRemove} />
      )}

      {(dialog?.kind === "add" || dialog?.kind === "edit") && (
        <StaffForm
          key={dialog.kind === "edit" ? dialog.profile.staffId : dialog.kind}
          profile={dialog.kind === "edit" ? dialog.profile : null}
          departments={page.departments}
          state={page.form}
          onClose={page.onClose}
          onCreate={page.onCreate}
          onSave={page.onSave}
        />
      )}
      {dialog?.kind === "remove" && (
        <ConfirmDialog
          title={fillTemplate(config.confirmRemove.title, { name: dialog.profile.fullName })}
          body={config.confirmRemove.body}
          confirmLabel={config.confirmRemove.confirm}
          busyLabel={config.confirmRemove.busy}
          cancelLabel={ADMIN_COMMON.cancel}
          isBusy={page.form.isSaving}
          error={page.form.error}
          onCancel={page.onClose}
          onConfirm={() => page.onConfirmRemove(dialog.profile)}
        />
      )}

      <Toast message={page.toast.message} show={page.toast.show} onClose={page.toast.onClose} duration={ADMIN_COMMON.toastMs} />
    </>
  );
}
