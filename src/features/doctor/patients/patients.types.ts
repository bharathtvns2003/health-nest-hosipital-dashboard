import type { Gender } from "@/features/doctor/patient-record/patient-record.types";

/** One result of GET /api/doctor/patients/search?q= (at most 20, most recent visit first). */
export type PatientSearchResult = {
  patientId: string;
  firstName: string;
  lastName: string;
  gender: Gender | null;
  dateOfBirth: string | null;
  /** The login phone of the account owning the record; a family member shows the owner's. */
  phone: string | null;
  visitCount: number;
  lastVisitDate: string;
};

export type PatientResultRow = {
  patientId: string;
  name: string;
  meta: string;
  phone: string;
  visits: string;
  lastVisit: string;
  href: string;
};
