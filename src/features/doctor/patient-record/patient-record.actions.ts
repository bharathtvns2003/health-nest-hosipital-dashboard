import { createAction, createAsyncActions } from "@/utils/store.utils";
import type {
  Allergy,
  AllergyRequest,
  ForPatient,
  Investigation,
  PatientSummary,
  Prescription,
  Vital,
  VitalsRequest,
} from "./patient-record.types";

export const fetchRecordSummary = createAsyncActions<string, ForPatient<PatientSummary>>("doctor/patientRecord/fetchSummary");

export const fetchRecordPrescriptions = createAsyncActions<string, ForPatient<Prescription[]>>(
  "doctor/patientRecord/fetchPrescriptions",
);

export const fetchRecordInvestigations = createAsyncActions<string, ForPatient<Investigation[]>>(
  "doctor/patientRecord/fetchInvestigations",
);

export const fetchRecordVitals = createAsyncActions<{ patientId: string; limit: number }, ForPatient<Vital[]>>(
  "doctor/patientRecord/fetchVitals",
);

export const addAllergy = createAsyncActions<{ patientId: string; body: AllergyRequest }, ForPatient<Allergy>>(
  "doctor/patientRecord/addAllergy",
);

export const recordVitals = createAsyncActions<VitalsRequest, ForPatient<Vital>>("doctor/patientRecord/recordVitals");

export const uploadReport = createAsyncActions<{ investigationId: string; files: File[] }, Investigation>(
  "doctor/patientRecord/uploadReport",
);

export const openReport = createAsyncActions<string, { reportId: string; url: string }>("doctor/patientRecord/openReport");

/** Forget the last save's outcome before a dialog opens. */
export const resetRecordSaves = createAction("doctor/patientRecord/resetSaves");
