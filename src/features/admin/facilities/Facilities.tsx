"use client";

import { AdminHeader } from "@/components/admin/AdminHeader/AdminHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog/ConfirmDialog";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconPlus } from "@/components/icons";
import { Toast } from "@/components/Toast/Toast";
import { ADMIN_COMMON } from "@/config/admin/common.config";
import { FACILITIES_CONFIG } from "@/config/admin/facilities.config";
import { fillTemplate } from "@/utils/string.utils";
import { FacilityForm } from "./components/FacilityForm/FacilityForm";
import { FacilityTable } from "./components/FacilityTable/FacilityTable";
import { StatusFilter } from "./components/StatusFilter/StatusFilter";
import { useFacilities } from "./facilities.hooks";
import styles from "./Facilities.module.scss";

export function Facilities() {
  const page = useFacilities();
  const config = FACILITIES_CONFIG;
  const { dialog } = page;

  return (
    <>
      <AdminHeader
        title={config.title}
        actions={
          <button type="button" className={styles.primary} onClick={page.onNew}>
            <IconPlus className={styles.icon} aria-hidden />
            {config.newFacility}
          </button>
        }
      />

      <ErrorMessage message={page.error ?? page.restoreError} variant="banner" className={styles.error} />

      {page.isLoading ? (
        <p className={styles.message}>{config.loading}</p>
      ) : (
        <>
          <StatusFilter options={page.filters} onChange={page.onFilterChange} />
          {page.rows.length === 0 ? (
            <p className={styles.message}>{page.hasAny ? config.emptyFiltered : config.empty}</p>
          ) : (
            <FacilityTable
              rows={page.rows}
              isBusy={page.form.isSaving}
              onEdit={page.onEdit}
              onSuspend={page.onSuspend}
              onRestore={page.onRestore}
            />
          )}
        </>
      )}

      {(dialog?.kind === "create" || dialog?.kind === "edit") && (
        <FacilityForm
          key={dialog.kind === "edit" ? dialog.facility.facilityId : dialog.kind}
          facility={dialog.kind === "edit" ? dialog.facility : null}
          state={page.form}
          onClose={page.onClose}
          onCreate={page.onCreate}
          onSave={page.onSave}
        />
      )}
      {dialog?.kind === "suspend" && (
        <ConfirmDialog
          title={fillTemplate(config.confirmSuspend.title, { name: dialog.facility.name })}
          body={config.confirmSuspend.body}
          confirmLabel={config.confirmSuspend.confirm}
          busyLabel={config.confirmSuspend.busy}
          cancelLabel={ADMIN_COMMON.cancel}
          isBusy={page.form.isSaving}
          error={page.form.error}
          onCancel={page.onClose}
          onConfirm={() => page.onConfirmSuspend(dialog.facility)}
        />
      )}

      <Toast message={page.toast.message} show={page.toast.show} onClose={page.toast.onClose} duration={ADMIN_COMMON.toastMs} />
    </>
  );
}
