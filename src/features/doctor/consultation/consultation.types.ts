import type { DURATION_UNITS, FREQUENCY_CODES, HISTORY_TABS } from "@/config/doctor/consultation.config";
import type { Investigation, Prescription } from "@/features/doctor/patient-record/patient-record.types";
import type { AsyncState, AsyncStatus } from "@/utils/store.utils";

export type FrequencyCode = (typeof FREQUENCY_CODES)[number];
export type DurationUnit = (typeof DURATION_UNITS)[number];
export type HistoryTab = (typeof HISTORY_TABS)[number];

/** { diagnosisName, icdCode } as POST .../diagnoses returns it. */
export type Diagnosis = { diagnosisId: string; diagnosisName: string; icdCode: string | null };

/** A medicine on the pad. `consultMedicineId` is the id to PUT / DELETE, not the catalogue id. */
export type ConsultMedicine = {
  consultMedicineId: string;
  medicineName: string;
  genericName: string | null;
  strength: string | null;
  form: string | null;
  route: string | null;
  frequencyCode: string;
  frequencyLabel: string | null;
  durationValue: number | null;
  durationUnit: string | null;
  timing: string | null;
  isSos: boolean;
  instructions: string | null;
  sortOrder: number;
};

/** POST / PUT .../medicines body; `medicineId` links the catalogue entry and is not echoed back. */
export type MedicineInput = Omit<ConsultMedicine, "consultMedicineId"> & { medicineId?: string | null };

/** The medicine being written, before "Add to prescription". */
export type MedicineDraft = Omit<MedicineInput, "sortOrder">;

export type OrderedInvestigation = {
  investigationId: string;
  investigationName: string;
  status: "ORDERED" | "RESULT_UPLOADED";
  orderedAt: string;
};

/** GET /api/doctor/consultations/{consultationId} (and the response to starting one). */
export type Consultation = {
  consultationId: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  consultationType: "IN_PERSON";
  status: "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  chiefComplaint: string | null;
  complaintDuration: string | null;
  advice: string | null;
  followUpDate: string | null;
  startedAt: string;
  endedAt: string | null;
  durationSeconds: number | null;
  diagnoses: Diagnosis[];
  medicines: ConsultMedicine[];
  investigations: OrderedInvestigation[];
};

/** The four free-text fields PATCH .../{consultationId} accepts. */
export type ConsultationNotes = Pick<Consultation, "chiefComplaint" | "complaintDuration" | "advice" | "followUpDate">;
export type NoteField = keyof ConsultationNotes;

/** POST .../complete. `message` is display text only; never switch on it. */
export type CompleteResult = {
  consultationId: string;
  status: "COMPLETED";
  durationSeconds: number;
  prescriptionId: string | null;
  medicinesCount: number;
  message: string;
};

/** POST .../offline-rx */
export type OfflineRxResult = { consultationId: string; prescriptionId: string; status: "PENDING_CONFIRMATION" };

/** One result of GET /api/medicines/search. */
export type MedicineMaster = {
  medicineMasterId: string;
  brandName: string;
  genericName: string;
  manufacturer: string | null;
  form: string | null;
  commonStrengths: string[];
  commonRoutes: string[];
  category: string | null;
};

/** A loaded consultation plus what GET doesn't say: whether a handwritten Rx was uploaded here. */
export type LoadedConsultation = { consultation: Consultation; handwritten: boolean };

/** A watermarked page or report from the full history (§8). */
export type HistoryImageRequest =
  | { consultationId: string; kind: "page"; prescriptionId: string; page: number }
  | { consultationId: string; kind: "report"; reportId: string };
export type HistoryImage = { key: string; url: string };

/* ---- View types ---- */

export type ChipItem = { key: string; label: string; meta: string | null };
export type MedicineOption = { key: string; name: string; label: string; meta: string; master: MedicineMaster | null };
/** The prescription as it will be issued, shown before completing. */
export type CompleteSummary = { sections: { title: string; items: string[] }[]; followUp: string; warning: string };
export type CompletedView = { title: string; duration: string; lines: string[] };
/** A row on the pad: saved, or still being added. */
export type MedicineRowView = ConsultMedicine &
  Partial<MedicineDraft> & { isPending: boolean; allergyWarning: string | null };

export type ConsultationState = {
  consultationId: string | null;
  consultation: AsyncState<Consultation | null>;
  handwritten: boolean;
  /** The last pad change (add, edit, remove, notes, upload) and its outcome. */
  save: { status: AsyncStatus; error: string | null };
  /** Catalogue matches and the text they were searched for, so stale results are never shown. */
  medicineSearch: { query: string | null; results: MedicineMaster[]; status: AsyncStatus };
  /** Medicines shown at once while their POST is in flight (ids are temporary). */
  pendingMedicines: ConsultMedicine[];
  complete: { status: AsyncStatus; error: string | null; result: CompleteResult | null };
  history: { prescriptions: AsyncState<Prescription[]>; investigations: AsyncState<Investigation[]> };
  image: { key: string | null; status: AsyncStatus; url: string | null; error: string | null };
};
