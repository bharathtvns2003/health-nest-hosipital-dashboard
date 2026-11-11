"use client";

import { AdminHeader } from "@/components/admin/AdminHeader/AdminHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog/ConfirmDialog";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { IconPlus } from "@/components/icons";
import { Toast } from "@/components/Toast/Toast";
import { ADMIN_COMMON } from "@/config/admin/common.config";
import { ADMINS_CONFIG } from "@/config/admin/admins.config";
import { fillTemplate } from "@/utils/string.utils";
import { AddAdminForm } from "./components/AddAdminForm/AddAdminForm";
import { AdminTable } from "./components/AdminTable/AdminTable";
import { useAdmins } from "./admins.hooks";
import styles from "./Admins.module.scss";

/** The CareContext team's super admins (contract §15.2–15.4). */
export function Admins() {
  const page = useAdmins();
  const config = ADMINS_CONFIG;
  const { dialog } = page;

  return (
    <>
      <AdminHeader
        title={config.title}
        actions={
          <button type="button" className={styles.primary} onClick={page.onAdd}>
            <IconPlus className={styles.icon} aria-hidden />
            {config.addAdmin}
          </button>
        }
      />

      <ErrorMessage message={page.error} variant="banner" className={styles.error} />

      {page.isLoading ? (
        <p className={styles.message}>{config.loading}</p>
      ) : page.rows.length === 0 ? (
        !page.error && <p className={styles.message}>{config.empty}</p>
      ) : (
        <AdminTable rows={page.rows} isBusy={page.form.isSaving} onRemove={page.onRemove} />
      )}

      {dialog?.kind === "add" && <AddAdminForm state={page.form} onClose={page.onClose} onCreate={page.onCreate} />}
      {dialog?.kind === "remove" && (
        <ConfirmDialog
          title={fillTemplate(config.confirmRemove.title, { name: dialog.admin.hasName ? dialog.admin.name : dialog.admin.phone })}
          body={dialog.admin.isYou ? config.confirmRemove.bodySelf : config.confirmRemove.body}
          confirmLabel={config.confirmRemove.confirm}
          busyLabel={config.confirmRemove.busy}
          cancelLabel={ADMIN_COMMON.cancel}
          isBusy={page.form.isSaving}
          error={page.form.error}
          onCancel={page.onClose}
          onConfirm={() => page.onConfirmRemove(dialog.admin)}
        />
      )}

      <Toast message={page.toast.message} show={page.toast.show} onClose={page.toast.onClose} duration={ADMIN_COMMON.toastMs} />
    </>
  );
}
