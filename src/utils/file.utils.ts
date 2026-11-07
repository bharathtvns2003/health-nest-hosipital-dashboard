import { FILE_UPLOAD_CONFIG } from "@/config/doctor/common.config";
import { fillTemplate } from "@/utils/string.utils";

const ALLOWED_TYPES: readonly string[] = FILE_UPLOAD_CONFIG.types;

/**
 * Adds `incoming` to `current` within the backend's upload limits (contract §1).
 * Returns the new list, or the message explaining why nothing was added.
 */
export function addFiles(
  current: File[],
  incoming: File[],
  maxFiles: number,
): { files: File[]; error: null } | { files: null; error: string } {
  const { labels, maxFileBytes, maxTotalBytes } = FILE_UPLOAD_CONFIG;
  const badType = incoming.find((f) => !ALLOWED_TYPES.includes(f.type));
  if (badType) return { files: null, error: fillTemplate(labels.badType, { name: badType.name }) };
  const tooBig = incoming.find((f) => f.size > maxFileBytes);
  if (tooBig) return { files: null, error: fillTemplate(labels.tooBig, { name: tooBig.name }) };
  const next = [...current, ...incoming];
  if (next.length > maxFiles) return { files: null, error: fillTemplate(labels.tooMany, { max: maxFiles }) };
  if (next.reduce((sum, f) => sum + f.size, 0) > maxTotalBytes) return { files: null, error: labels.totalTooBig };
  return { files: next, error: null };
}

/** 2048 -> "2" (whole kilobytes, for file lists). */
export function toKilobytes(bytes: number): number {
  return Math.round(bytes / 1024);
}
