import { DOCTOR_COMMON_CONFIG } from "@/config/doctor/common.config";
import { PATIENTS_CONFIG } from "@/config/doctor/patients.config";
import { DOCTOR_ROUTES } from "@/config/doctor/routes.config";
import { ageOn, formatDayMonthYear } from "@/utils/date.utils";
import { joinPath } from "@/utils/path.utils";
import { fillTemplate } from "@/utils/string.utils";
import type { PatientResultRow, PatientSearchResult } from "./patients.types";

export function toResultRow(p: PatientSearchResult, today: string | null): PatientResultRow {
  const { labels, locale } = PATIENTS_CONFIG;
  const { genderShort, unknownGender } = DOCTOR_COMMON_CONFIG;
  const age = today ? ageOn(p.dateOfBirth, today) : null;
  return {
    patientId: p.patientId,
    name: [p.firstName, p.lastName].filter(Boolean).join(" "),
    meta: fillTemplate(labels.ageGender, {
      age: age ?? unknownGender,
      gender: p.gender ? genderShort[p.gender] : unknownGender,
    }),
    phone: p.phone ?? labels.noPhone,
    visits: fillTemplate(labels.visits, { count: p.visitCount }),
    lastVisit: fillTemplate(labels.lastVisit, { date: formatDayMonthYear(p.lastVisitDate, locale) }),
    href: joinPath(DOCTOR_ROUTES.patients, p.patientId),
  };
}
