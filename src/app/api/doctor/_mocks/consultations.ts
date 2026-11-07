import type { Consultation } from "@/features/doctor/consultation/consultation.types";
import { db } from "./db";
import { fail } from "./http";

/** The consultation, or the 404 the backend sends for an unknown id. */
export function findConsultation(consultationId: string): Consultation | Response {
  return db().consultations[consultationId] ?? fail(404, "CONSULTATION_NOT_FOUND", "Consultation not found");
}

/** Every change needs the consultation IN_PROGRESS (contract §9). */
export function writableConsultation(consultationId: string): Consultation | Response {
  const found = findConsultation(consultationId);
  if (found instanceof Response) return found;
  return found.status === "IN_PROGRESS"
    ? found
    : fail(400, "CONSULTATION_NOT_IN_PROGRESS", "This consultation is no longer in progress");
}

/** Section 8 gate: in progress, and the account holder shares their history. */
export function historyGate(consultationId: string): Consultation | Response {
  const found = findConsultation(consultationId);
  if (found instanceof Response) return found;
  if (found.status !== "IN_PROGRESS") return fail(403, "CONSULTATION_NOT_ACTIVE", "History closes when the consultation ends");
  return db().historyConsent.has(found.patientId)
    ? found
    : fail(403, "CONSENT_REQUIRED", "The patient has not agreed to share their full history");
}

/** Mirrors the duration rules: a medicine with reminders needs a positive duration in days, weeks or months. */
export function durationProblem(body: { frequencyCode?: string; isSos?: boolean; durationValue?: number | null; durationUnit?: string | null }): Response | null {
  const noReminders = body.isSos || body.frequencyCode === "SOS" || body.frequencyCode === "STAT";
  if (noReminders) return null;
  const unitOk = /^(day|week|month)s?$/i.test(body.durationUnit ?? "");
  return body.durationValue && body.durationValue > 0 && unitOk
    ? null
    : fail(400, "INVALID_DURATION", "A medicine with reminders needs a duration in days, weeks or months");
}
