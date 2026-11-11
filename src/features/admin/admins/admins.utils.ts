import { ADMIN_COMMON } from "@/config/admin/common.config";
import { isValidPhone, toE164 } from "@/utils/phone.utils";
import { ADMINS_CONFIG } from "@/config/admin/admins.config";
import { formatDayMonthYear } from "@/utils/date.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { AddAdminRequest, AdminDraft, AdminNotice, AdminRow, PlatformAdmin } from "./admins.types";

export function toAdminRow(admin: PlatformAdmin, currentUserId: string | null): AdminRow {
  return {
    userId: admin.userId,
    name: admin.fullName ?? ADMINS_CONFIG.unnamed,
    hasName: admin.fullName !== null,
    phone: admin.phone,
    addedLabel: fillTemplate(ADMINS_CONFIG.addedOn, { date: formatDayMonthYear(admin.addedAt, ADMIN_COMMON.locale) }),
    isYou: admin.userId === currentUserId,
  };
}

export const emptyAdminDraft: AdminDraft = { phone: "", fullName: "" };

export const phoneProblem = (draft: AdminDraft) =>
  draft.phone && !isValidPhone(draft.phone) ? ADMIN_COMMON.phone.invalid : null;

/** The add body (§15.3), or null while the phone is incomplete or the name too long. */
export function toAddAdminRequest(draft: AdminDraft): AddAdminRequest | null {
  const fullName = draft.fullName.trim();
  if (!isValidPhone(draft.phone) || fullName.length > ADMINS_CONFIG.form.fullName.max) return null;
  return { phone: toE164(draft.phone), ...(fullName && { fullName }) };
}

export function toToastMessage(notice: AdminNotice | null): string {
  return notice ? fillTemplate(ADMINS_CONFIG.toasts[notice.change], { name: notice.name }) : "";
}
