// Front desk Appointments page: the queue, the counts and a visit's details (fee box, vitals,
// papers, history sharing). The token dialog is booking.config.ts; doctors are doctors.config.ts.
import type { PILL_TONES } from "@/config/ui.config";
import type { APPOINTMENT_STATUSES } from "@/constants/enums";
import { FRONTDESK_COMMON } from "./common.config";

type PillTone = (typeof PILL_TONES)[number];
type VisitStatus = (typeof APPOINTMENT_STATUSES)[number];

/** How a visit was booked (contract §18). */
export const BOOKING_KINDS = ["TOKEN_WALK_IN", "TOKEN_PHONE", "SLOT"] as const;

/** The fee box (contract §9). */
export const PAYMENT_STATUSES = ["UNPAID", "PAID", "FREE", "REFUNDED"] as const;
export const PAYMENT_MODES = ["CASH", "UPI"] as const;
export const FREE_REASONS = ["FOLLOW_UP", "STAFF", "OTHER"] as const;

/** The desk's moves on a visit, each a PATCH with no body (contract §8.3–8.6). */
export const VISIT_ACTIONS = ["checkIn", "noShow", "cancel", "complete"] as const;

/** The desk's uploads (contract §11–12). */
export const UPLOAD_KINDS = ["pastPrescriptions", "prescription", "replacePrescription", "labReport"] as const;

/** Which days the list and calendar show. */
export const TIME_RANGES = ["today", "tomorrow", "week", "month"] as const;

export const VIEW_MODES = ["list", "calendar"] as const;

export const STAT_IDS = ["totalBookings", "waiting", "completed", "noShow", "takings"] as const;

/** Stat card icons (StatCards maps each to an icon component). */
export const STAT_ICONS = ["calendar", "clock", "check", "cancel", "rupee"] as const;

/**
 * Vitals the desk records before the consultation; keys match the doctor's vitals template.
 * Placeholders read as examples so an empty field never looks recorded. min/max reject typos.
 */
export const VITAL_FIELDS = [
  { key: "bp", label: "BP", unit: "mmHg", placeholder: "e.g. 120/80", isNumber: false, min: 40, max: 300 },
  { key: "pulse", label: "Pulse", unit: "bpm", placeholder: "e.g. 72", isNumber: true, min: 20, max: 250 },
  { key: "temp", label: "Temp", unit: "°F", placeholder: "e.g. 98.6", isNumber: true, min: 90, max: 110 },
  { key: "spo2", label: "SpO₂", unit: "%", placeholder: "e.g. 98", isNumber: true, min: 50, max: 100 },
] as const;

export const APPOINTMENTS_CONFIG = {
  title: "Appointments",
  /** The queue, counts and today's doctors are polled while the page is open. */
  refreshEveryMs: 60_000,
  clockFormat: { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true },
  /** How many days "This week" covers, today included. */
  weekDays: 7,
  /** How many days "Next 31 days" covers: the most the queue returns at once (contract §8.2). */
  monthDays: 31,
  /** Hours (24h) shown as rows in the calendar view. */
  calendarHours: { from: 8, to: 17 },
    labels: {
    loading: "Loading appointments…",
    searchPlaceholder: "Search name / phone…",
    searchLabel: "Search appointments",
    empty: "No visits match your filters.",
    resultCount: "{count} visits",
    resultCountOne: "1 visit",
    clearFilters: "Clear filters",
    emptyFiltered: "No visits match these filters.",
  },
  /** Which statuses each desk move is offered for (contract §8.3–8.6; the backend refuses the rest). */
  actionStatuses: {
    move: ["SCHEDULED", "CHECKED_IN", "WAITING"],
    checkIn: ["SCHEDULED"],
    noShow: ["SCHEDULED", "CHECKED_IN", "WAITING"],
    cancel: ["SCHEDULED", "CHECKED_IN", "WAITING"],
    complete: ["CHECKED_IN", "WAITING"],
    vitals: ["SCHEDULED", "CHECKED_IN", "WAITING", "IN_PROGRESS"],
    pastPrescriptions: ["SCHEDULED", "CHECKED_IN", "WAITING", "IN_PROGRESS", "COMPLETED"],
    prescription: ["CHECKED_IN", "WAITING", "IN_PROGRESS", "COMPLETED"],
    orderedTests: ["IN_PROGRESS", "COMPLETED"],
  },
  stats: {
    totalBookings: { label: "Visits today", icon: "calendar", tone: "good" },
    waiting: { label: "Waiting", icon: "clock", tone: "warn" },
    completed: { label: "Completed", icon: "check", tone: "good" },
    noShow: { label: "No-shows", icon: "cancel", tone: "danger" },
    /** The fee box's PAID visits of the day (contract §9: "a day's takings are the feePaise of its PAID visits"). */
    takings: { label: "Collected today", icon: "rupee", tone: "good" },
  },
  statNotes: {
    totalBookings: "{walkIns} walk-in · {phone} phone · {app} app",
    waiting: "{count} with the doctor",
    completed: "",
    noShow: "{count} cancelled",
    takings: "{cash} cash · {upi} UPI",
  },
  statuses: {
    SCHEDULED: { label: "Booked", tone: "info" },
    CHECKED_IN: { label: "Checked in", tone: "warn" },
    WAITING: { label: "Waiting", tone: "warn" },
    IN_PROGRESS: { label: "With doctor", tone: "good" },
    COMPLETED: { label: "Completed", tone: "muted" },
    CANCELLED: { label: "Cancelled", tone: "muted" },
    NO_SHOW: { label: "No show", tone: "danger" },
  },
  bookingKinds: {
    TOKEN_WALK_IN: "Walk-in",
    TOKEN_PHONE: "Phone booking",
    SLOT: "App booking",
  },
  payments: {
    UNPAID: { label: "Unpaid", tone: "warn" },
    PAID: { label: "Paid", tone: "good" },
    FREE: { label: "Free", tone: "info" },
    REFUNDED: { label: "Refunded", tone: "muted" },
  },
  paymentModes: { CASH: "Cash", UPI: "UPI" },
  freeReasons: { FOLLOW_UP: "Follow-up", STAFF: "Staff", OTHER: "Other" },
  toolbar: {
    viewLabel: "View",
    views: { list: "List", calendar: "Calendar" },
    doctorLabel: "Doctor",
    allDoctors: "All doctors",
    rangeLabel: "Days",
    ranges: { today: "Today", tomorrow: "Tomorrow", week: "This week", month: "Next 31 days" },
    statusLabel: "Status",
    allStatuses: "All statuses",
    book: "Issue token",
  },
  table: {
    caption: "Visits",
    columns: { token: "Token", patient: "Patient", time: "Sitting", doctor: "Doctor", fee: "Fee", status: "Status" },
    select: "Show details for {name}",
  },
  calendar: {
    label: "Week of visits",
    event: "{name}, {token}, {time} with {doctor}, {status}",
    eventMeta: "{token} · {doctor}",
    now: "Now",
    dayTabs: "Day",
  },
  details: {
    title: "Visit details",
    backdrop: "Close details",
    close: "Close details",
    dateTime: "Date & sitting",
    booking: "Booked as",
    phone: "Phone",
    checkedInAt: "Checked in at {time}",
    vitalsTitle: "Vitals",
    vitalsRecorded: "Recorded for this visit",
    vitalsNone: "No vitals recorded for this visit yet.",
    /** One reading in the recorded list. */
    reading: "{label} {value} {unit}",
    saveVitals: "Save vitals",
    savingVitals: "Saving…",
    actions: {
      checkIn: "Check in",
      noShow: "No-show",
      cancel: "Cancel visit",
      complete: "Complete (paper only)",
    },
    /** Opens the token dialog for the same patient; the old visit is cancelled once the new token exists. */
    move: "Move to another sitting",
    busy: "Saving…",
    confirm: {
      noShow: "Mark {name} as a no-show?",
      cancel: "Cancel {name}'s visit? Their token is not given out again.",
      complete: "Complete this visit at the desk? Use this only when the doctor saw the patient on paper.",
      yes: "Yes, go ahead",
      no: "Keep it",
    },
    vitalsErrors: {
      range: "{label}: enter a number from {min} to {max}.",
      bp: "BP: enter it as systolic/diastolic, e.g. 120/80.",
    },
  },
  history: {
    title: "Share history with doctors",
    body: "Lets the doctor see this patient's records from other hospitals during the consultation. Only the patient's OTP can turn it on.",
    send: "Send code to {phone}",
    resend: "Send a new code to {phone}",
    sending: "Sending…",
    code: "Code the patient reads out",
    codePlaceholder: "6-digit code",
    turnOn: "Verify and turn on",
    turnOff: "Turn off",
    offReason: "Why it is turned off",
    offReasonDefault: "Asked at the desk",
    confirmOff: "Turn off sharing",
    saving: "Saving…",
  },
  payment: {
    title: "Fee",
    fee: "Fee",
    amount: "Amount (₹)",
    paidBy: "Paid by",
    paidVia: "Paid via {mode}",
    free: "Free",
    freeAs: "Free · {reason}",
    freeReason: "Reason",
    markFree: "Mark free",
    refund: "Refund",
    unpaid: "Mark unpaid",
    noFee: "No fee set",
    saving: "Saving…",
  },
  papers: {
    title: "Papers",
    past: "Old prescriptions",
    pastHint: "Papers the patient brought from earlier visits.",
    pastButton: "Attach files",
    prescription: "Today's paper prescription",
    prescriptionHint: "Uploading it completes a visit the doctor didn't open in CareContext.",
    upload: "Upload",
    replace: "Replace",
    tests: "Ordered tests",
    testsLoading: "Loading tests…",
    noTests: "The doctor hasn't ordered any tests.",
    reports: "{count} reports",
    reportsOne: "1 report",
    attachReport: "Attach report",
    uploading: "Uploading…",
    testStatuses: { ORDERED: "Awaiting report", RESULT_UPLOADED: "Report in" },
    testsErrors: { default: "Couldn't load the ordered tests." },
  },
  doctorsToday: {
    title: "Doctors today",
    subtitle: "Sittings, tokens and who is waiting",
    empty: "No doctors are listed for today.",
    noSittings: "No sittings today.",
    walkIn: "Walk-in token",
    walkInFor: "Issue a walk-in token for {name}",
  },
  toasts: {
    history: "History sharing updated for {name}.",
    checkIn: "{name} is checked in.",
    noShow: "{name} is marked as a no-show.",
    cancel: "{name}'s visit is cancelled.",
    complete: "{name}'s visit is completed.",
    payment: "Fee updated for {name}.",
    vitals: "Vitals saved for {name}.",
    upload: "Files uploaded for {name}.",
  },
  errors: {
    default: "Couldn't load the visits. Please try again.",
    NO_FACILITY: "No facility is chosen. Pick one from Switch workspace.",
    ACCESS_DENIED: "Your account can't use the front desk at this facility.",
    INVALID_RANGE: "Pick a shorter range of days.",
  },
  /** Messages for failed saves, by backend code (contract §17). */
  actionErrors: {
    ...FRONTDESK_COMMON.consentErrors,
    default: "That didn't go through. Please try again.",
    NO_FACILITY: "No facility to work at.",
    ACCESS_DENIED: "You can't do that for this visit.",
    VISIT_NOT_FOUND: "That visit no longer exists.",
    OWN_PHONE: "You can't act on records on your own phone number. Ask another staff member.",
    INVALID_APPOINTMENT_STATUS: "This visit can't be changed that way any more.",
    NOT_THE_VISIT_DAY: "A visit can be checked in only on its day.",
    NOT_YET_THE_VISIT_DAY: "A visit can be marked as a no-show only on or after its day.",
    CONSULTATION_IN_PROGRESS: "The doctor has this consultation open; they complete it in CareContext.",
    PAYMENT_LOCKED: "The desk can change a fee only on the day of the visit. Ask the admin.",
    VISIT_CLOSED: "This visit was cancelled or the patient didn't come.",
    MODE_REQUIRED: "Say whether it was paid in cash or by UPI.",
    FEE_REQUIRED: "Enter the amount paid.",
    FREE_REASON_REQUIRED: "Pick why the visit is free.",
    NOT_PAID: "Only a paid visit can be refunded.",
    INVALID_FILES: "Attach between 1 and 5 files.",
    INVALID_FILE_TYPE: "Only PDF, JPEG and PNG files can be uploaded.",
    UPLOAD_FAILED: "The file couldn't be stored. Please try again.",
    NOT_CHECKED_IN: "Check the patient in before uploading this visit's prescription.",
    PAPER_RX_EXISTS: "This visit already has its paper prescription. Use Replace if it's wrong.",
    PAPER_RX_NOT_FOUND: "This visit has no paper prescription to replace. Use Upload.",
    PRESCRIPTION_EXISTS: "The doctor already wrote this visit's prescription in CareContext.",
    PRESCRIPTION_CONFIRMED: "The patient already confirmed this prescription; it can't be replaced.",
    PRESCRIPTION_LOCKED: "After the day it was uploaded, only the admin can replace it.",
    INVESTIGATION_NOT_FOUND: "That test wasn't ordered in this visit.",
    INVESTIGATION_WITHDRAWN: "The doctor withdrew this test.",
    CONSULTATION_CANCELLED: "The consultation was cancelled, so reports can't be attached.",
    INVALID_READINGS: "Check the vitals: enter numbers, and BP as 120/80.",
  },
} as const satisfies {
  statuses: Record<VisitStatus, { label: string; tone: PillTone }>;
  payments: Record<(typeof PAYMENT_STATUSES)[number], { label: string; tone: PillTone }>;
  bookingKinds: Record<(typeof BOOKING_KINDS)[number], string>;
  paymentModes: Record<(typeof PAYMENT_MODES)[number], string>;
  freeReasons: Record<(typeof FREE_REASONS)[number], string>;
  stats: Record<(typeof STAT_IDS)[number], { label: string; icon: (typeof STAT_ICONS)[number]; tone: "good" | "warn" | "danger" }>;
  statNotes: Record<(typeof STAT_IDS)[number], string>;
  toolbar: { views: Record<(typeof VIEW_MODES)[number], string>; ranges: Record<(typeof TIME_RANGES)[number], string> } & Record<string, unknown>;
  details: { actions: Record<(typeof VISIT_ACTIONS)[number], string> } & Record<string, unknown>;
  actionStatuses: Record<string, readonly VisitStatus[]>;
  [key: string]: unknown;
};
