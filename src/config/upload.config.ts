// Uploads every module sends (doctor reports, the front desk's papers): the backend's limits.

/** Upload limits the backend enforces (contract §1): 10 MB per file, 50 MB per request, 1–5 files. */
export const FILE_UPLOAD_CONFIG = {
  accept: ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png",
  types: ["application/pdf", "image/jpeg", "image/png"],
  maxFiles: 5,
  maxFileBytes: 10 * 1024 * 1024,
  maxTotalBytes: 50 * 1024 * 1024,
  labels: {
    drop: "Drag & drop or click to browse",
    hint: "PDF / JPG / PNG · up to {max} files · 10 MB each",
    remove: "Remove {name}",
    size: "{kb} KB",
    badType: "{name}: only PDF, JPG or PNG",
    tooBig: "{name} is over 10 MB",
    tooMany: "At most {max} files",
    totalTooBig: "Together the files must be under 50 MB",
  },
} as const;
