// Enumerations the backend sends, shared by every module (contract §18).
// Types derive from these: (typeof APPOINTMENT_STATUSES)[number].

/** Patient gender. */
export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;

/** Appointment status. */
export const APPOINTMENT_STATUSES = [
  "SCHEDULED",
  "CHECKED_IN",
  "WAITING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;
