import { SUMMARY_CONFIG } from "@/config/doctor/summary.config";
import { hasMitraWindow } from "@/utils/appointment.utils";
import { formatInstantTime, toHourMinute } from "@/utils/date.utils";
import type { AsyncState } from "@/utils/store.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { AiSummary, Appointment, MitraView, ReasonView } from "./summary.types";

/** The narrative, and the "Needs review:" items the model appends when something is ambiguous. */
export function splitSummary(text: string): { body: string; review: string[] } {
  const index = text.toLowerCase().indexOf(SUMMARY_CONFIG.needsReviewMarker.toLowerCase());
  if (index === -1) return { body: text.trim(), review: [] };
  const review = text
    .slice(index + SUMMARY_CONFIG.needsReviewMarker.length)
    .split(/\n|(?:^|\s)[-•]\s/)
    .map((item) => item.trim())
    .filter(Boolean);
  return { body: text.slice(0, index).trim(), review };
}

/** True when the newest vitals reading is later than the summary (Mitra regenerates it in the background). */
export function isMitraOutdated(mitra: AiSummary | null, latestVitalsAt: string | null): boolean {
  return Boolean(mitra && latestVitalsAt && Date.parse(latestVitalsAt) > Date.parse(mitra.generatedAt));
}

export function toMitraView(
  appointment: Appointment | null,
  mitra: AsyncState<AiSummary | null>,
  latestVitalsAt: string | null,
): MitraView {
  const empty = { body: null, review: [], meta: null, outdated: null };
  if (!appointment) return { state: "loading", ...empty };
  if (!hasMitraWindow(appointment.status) || mitra.error === "SUMMARY_NOT_AVAILABLE") return { state: "closed", ...empty };
  if (mitra.data) {
    const { body, review } = splitSummary(mitra.data.summaryText);
    return {
      state: "ready",
      body,
      review,
      meta: fillTemplate(SUMMARY_CONFIG.labels.aiMeta, {
        time: formatInstantTime(mitra.data.generatedAt, SUMMARY_CONFIG.locale),
        model: mitra.data.modelVersion,
      }),
      outdated:
        latestVitalsAt && isMitraOutdated(mitra.data, latestVitalsAt)
          ? fillTemplate(SUMMARY_CONFIG.labels.mitraOutdated, {
              time: formatInstantTime(latestVitalsAt, SUMMARY_CONFIG.locale),
            })
          : null,
    };
  }
  if (mitra.error === "SUMMARY_NOT_GENERATED") return { state: "preparing", ...empty };
  if (mitra.error) return { state: "unavailable", ...empty };
  return { state: "loading", ...empty };
}

export function toReasonView(appointment: Appointment): ReasonView {
  const { labels, locale } = SUMMARY_CONFIG;
  const time = toHourMinute(appointment.scheduledTime);
  return {
    complaint: appointment.chiefComplaint ?? labels.noComplaint,
    meta: appointment.checkedInAt
      ? fillTemplate(labels.reasonCheckedIn, { time, checkedIn: formatInstantTime(appointment.checkedInAt, locale) })
      : fillTemplate(labels.reasonSlot, { time }),
  };
}
