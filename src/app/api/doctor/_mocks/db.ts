// In-memory data behind the mock route handlers, shaped exactly like the
// backend's responses. Kept on globalThis so every route sees the same data;
// lost when the dev server restarts.
import type { QueueItem } from "@/features/doctor/dashboard/dashboard.types";
import type { FacilityMembership } from "@/features/auth/workspace/workspace.types";
import type { Investigation, PatientSummary, Prescription } from "@/features/doctor/patient-record/patient-record.types";
import type { PatientSearchResult } from "@/features/doctor/patients/patients.types";
import type { StaffProfile } from "@/features/doctor/profile/profile.types";
import type { Block } from "@/features/doctor/schedule/schedule.types";
import type { AvailabilitySlot, Override } from "@/utils/hours.utils";
import type { Consultation, MedicineMaster } from "@/features/doctor/consultation/consultation.types";
import type { AiSummary } from "@/features/doctor/summary/summary.types";
import { addDaysISO, todayInIndia } from "@/utils/date.utils";

export type MockDb = {
  today: string;
  facilities: FacilityMembership[];
  profiles: Record<string, StaffProfile>;
  queue: QueueItem[];
  summaries: Record<string, PatientSummary>;
  ownPrescriptions: Record<string, Prescription[]>;
  otherPrescriptions: Record<string, Prescription[]>;
  investigations: Record<string, Investigation[]>;
  otherInvestigations: Record<string, Investigation[]>;
  aiSummaries: Record<string, AiSummary>;
  /** appointmentId -> when Mitra finishes rewriting the summary after new vitals (epoch ms). */
  mitraRefreshAt: Record<string, number>;
  /** Account holders who granted SHARE_HISTORY_WITH_DOCTORS (contract §8). */
  historyConsent: Set<string>;
  consultations: Record<string, Consultation>;
  handwritten: Set<string>;
  searchable: PatientSearchResult[];
  medicines: MedicineMaster[];
  availability: Record<string, AvailabilitySlot[]>;
  overrides: Record<string, Override[]>;
  blocks: Block[];
  futureBookings: { date: string; time: string; appointmentId: string; patientName: string }[];
  nextId: number;
};

const minutesAgo = (now: number, minutes: number) => new Date(now - minutes * 60_000).toISOString();

function seed(): MockDb {
  const now = Date.now();
  const at = (minutes: number) => minutesAgo(now, minutes);
  const days = (n: number) => n * 24 * 60;
  const today = todayInIndia(new Date(now));
  const profile: StaffProfile = {
    staffId: "s1",
    userId: "u1",
    facilityId: "f1",
    staffType: "DOCTOR",
    fullName: "Dr. Riya Nair",
    specialty: "Cardiology",
    registrationNo: "KA-12345",
    qualification: "MBBS, MD",
    experienceYears: 9,
    consultationFee: 600,
    roomNumber: "2B",
    phone: "+918001234567",
    email: "riya@example.com",
    languages: "English, Hindi, Kannada",
    slotDurationMinutes: 30,
    vitalsTemplate: JSON.stringify([
      { key: "bp", label: "BP", unit: "mmHg" },
      { key: "pulse", label: "Pulse", unit: "bpm" },
      { key: "spo2", label: "SpO₂", unit: "%" },
      { key: "temp", label: "Temp", unit: "°F" },
      { key: "weight", label: "Weight", unit: "kg" },
    ]),
    status: "ACTIVE",
    currentStatus: "AVAILABLE",
  };
  const week: AvailabilitySlot[] = [
    { dayOfWeek: 0, isWorkingDay: false, startTime: "00:00:00", endTime: "00:00:00" },
    ...[1, 2, 3, 4, 5].flatMap((d) => [
      { dayOfWeek: d, isWorkingDay: true, startTime: "09:00:00", endTime: "13:00:00" },
      { dayOfWeek: d, isWorkingDay: true, startTime: "14:00:00", endTime: "17:00:00" },
    ]),
    { dayOfWeek: 6, isWorkingDay: true, startTime: "09:00:00", endTime: "13:00:00" },
  ];
  const ownRx: Prescription = {
    prescriptionId: "rx1",
    consultationId: "old1",
    issuedDate: addDaysISO(today, -40),
    source: "DOCTOR_WRITTEN",
    status: "ACTIVE",
    doctorName: "Dr. Riya Nair",
    clinicName: "CareContext Hospital",
    pageCount: 0,
    createdAt: at(days(40)),
    medicines: [
      { medicineName: "Telmisartan", dosage: "40 mg", frequencyType: "DAILY", frequency: 1, mealTiming: "POST_MEAL", durationDays: 90, instructions: "After breakfast" },
      { medicineName: "Atorvastatin", dosage: "10 mg", frequencyType: "DAILY", frequency: 1, mealTiming: "ANYTIME", durationDays: 90, instructions: "At night" },
    ],
  };

  return {
    today,
    facilities: [
      { facilityId: "f1", facilityName: "CareContext Hospital", facilityStatus: "ACTIVE", staffId: "s1", staffType: "DOCTOR" },
      { facilityId: "f2", facilityName: "Nair Heart Clinic", facilityStatus: "ACTIVE", staffId: "s2", staffType: "DOCTOR" },
    ],
    profiles: { s1: profile, s2: { ...profile, staffId: "s2", facilityId: "f2", roomNumber: "1", consultationFee: 800 } },
    queue: [
      { appointmentId: "a4", patientId: "p4", patientName: "Meera Nambiar", appointmentType: "IN_PERSON", scheduledTime: "09:00:00", status: "IN_PROGRESS", checkedInAt: at(55), queueNumber: 1, chiefComplaint: "Follow-up after Holter monitoring", consultationId: "c4" },
      { appointmentId: "a1", patientId: "p1", patientName: "Akash M.", appointmentType: "IN_PERSON", scheduledTime: "09:30:00", status: "CHECKED_IN", checkedInAt: at(18), queueNumber: 2, chiefComplaint: "Chest tightness for 3 days" },
      { appointmentId: "a2", patientId: "p2", patientName: "Sunita Patil", appointmentType: "IN_PERSON", scheduledTime: "10:00:00", status: "WAITING", checkedInAt: at(6), queueNumber: 3, chiefComplaint: "Palpitations, 2 days" },
      { appointmentId: "a3", patientId: "p3", patientName: "Ravi Kumar", appointmentType: "IN_PERSON", scheduledTime: "10:30:00", status: "SCHEDULED", checkedInAt: null, queueNumber: 4, chiefComplaint: null },
      { appointmentId: "a5", patientId: "p5", patientName: "Lakshmi Prasad", appointmentType: "IN_PERSON", scheduledTime: "11:30:00", status: "SCHEDULED", checkedInAt: null, queueNumber: 5, chiefComplaint: "Diabetes review" },
    ],
    summaries: {
      p1: {
        profile: { patientId: "p1", firstName: "Akash", lastName: "M.", dateOfBirth: "1998-04-12", gender: "MALE", bloodGroup: "O+", emergencyContactName: "Priya M.", emergencyContactPhone: "+919812345678" },
        allergies: [
          { allergyId: "al1", allergenName: "Penicillin", allergenType: "DRUG", severity: "SEVERE", reaction: "Rash, angioedema", reportedDate: "2019-06-01", isActive: true, recordedByStaffId: null, recordedByName: null },
          { allergyId: "al2", allergenName: "Sulfonamides", allergenType: "DRUG", severity: "MODERATE", reaction: "Hives", reportedDate: null, isActive: true, recordedByStaffId: null, recordedByName: null },
        ],
        conditions: [
          { conditionId: "c1", conditionName: "Hypertension", diagnosedDate: "2023-02-10", status: "ACTIVE", notes: null },
          { conditionId: "c2", conditionName: "Dyslipidemia", diagnosedDate: "2025-01-15", status: "MANAGED", notes: "Diet controlled" },
        ],
        recentVitals: [
          { vitalId: "v1", patientId: "p1", appointmentId: "a1", readings: '{"bp":"138/88","pulse":78,"spo2":98,"temp":98.4,"weight":74}', recordedAt: at(12) },
          { vitalId: "v2", patientId: "p1", appointmentId: null, readings: '{"bp":"132/84","pulse":74}', recordedAt: at(days(4)) },
          { vitalId: "v3", patientId: "p1", appointmentId: null, readings: '{"bp":"128/82","pulse":72}', recordedAt: at(days(9)) },
          { vitalId: "v4", patientId: "p1", appointmentId: null, readings: '{"bp":"121/80","pulse":70}', recordedAt: at(days(20)) },
          { vitalId: "v5", patientId: "p1", appointmentId: null, readings: '{"bp":"122/80","pulse":71}', recordedAt: at(days(35)) },
          { vitalId: "v6", patientId: "p1", appointmentId: null, readings: '{"bp":"118/78","pulse":69}', recordedAt: at(days(60)) },
        ],
      },
      p2: {
        profile: { patientId: "p2", firstName: "Sunita", lastName: "Patil", dateOfBirth: "1972-08-03", gender: "FEMALE", bloodGroup: "B+", emergencyContactName: null, emergencyContactPhone: null },
        allergies: [],
        conditions: [{ conditionId: "c3", conditionName: "Hypothyroidism", diagnosedDate: "2018-05-01", status: "MANAGED", notes: null }],
        recentVitals: [],
      },
      p4: {
        profile: { patientId: "p4", firstName: "Meera", lastName: "Nambiar", dateOfBirth: "1993-11-21", gender: "FEMALE", bloodGroup: "A+", emergencyContactName: "Anil N.", emergencyContactPhone: "+919845011122" },
        allergies: [],
        conditions: [],
        recentVitals: [{ vitalId: "v7", patientId: "p4", appointmentId: "a4", readings: '{"bp":"116/76","pulse":92,"spo2":99}', recordedAt: at(50) }],
      },
    },
    ownPrescriptions: { p1: [ownRx] },
    otherPrescriptions: {
      p1: [
        { prescriptionId: "rx2", consultationId: null, issuedDate: addDaysISO(today, -140), source: "DOCTOR_UPLOADED", status: "PENDING_CONFIRMATION", doctorName: null, clinicName: null, pageCount: 2, createdAt: at(days(140)), medicines: [] },
        {
          prescriptionId: "rx3", consultationId: null, issuedDate: addDaysISO(today, -300), source: null, status: "ACTIVE", doctorName: "Dr. A. Mehta", clinicName: "City Clinic", pageCount: 1, createdAt: at(days(300)),
          medicines: [{ medicineName: "Paracetamol", dosage: "650 mg", frequencyType: "DAILY", frequency: 3, mealTiming: "POST_MEAL", durationDays: 5, instructions: null }],
        },
      ],
    },
    investigations: {
      p1: [
        {
          investigationId: "i1", consultationId: "old1", investigationName: "Lipid profile", status: "RESULT_UPLOADED", orderedAt: at(days(40)), completedAt: at(days(38)),
          reports: [{ reportId: "r1", fileName: "lipid-profile.jpg", contentType: "image/jpeg", uploaderRole: "PATIENT", uploadedAt: at(days(38)) }],
        },
        { investigationId: "i2", consultationId: "old1", investigationName: "ECG (resting)", status: "ORDERED", orderedAt: at(days(40)), completedAt: null, reports: [] },
      ],
    },
    otherInvestigations: {
      p1: [
        {
          investigationId: "i9", consultationId: "ext", investigationName: "Chest X-ray (PA)", status: "RESULT_UPLOADED", orderedAt: at(days(170)), completedAt: at(days(169)),
          reports: [{ reportId: "r9", fileName: "cxr.pdf", contentType: "application/pdf", uploaderRole: "PATIENT", uploadedAt: at(days(169)) }],
        },
      ],
    },
    // a2 is left out on purpose so the "Mitra is preparing" state shows.
    aiSummaries: {
      a1: {
        summaryId: "ai1",
        summaryText: `28-year-old male, known hypertensive on Telmisartan 40 mg and Atorvastatin 10 mg. Presents with chest tightness for 3 days. Today BP 138/88, pulse 78, SpO₂ 98%; BP has trended up from 118/78 over two months. Severe penicillin allergy (angioedema), sulfonamide allergy (hives). Lipid profile uploaded 38 days ago; resting ECG ordered but not yet uploaded.\n\nNeeds review: 2 handwritten pages from ${addDaysISO(today, -140)}, OCR not yet confirmed by the patient; the dose may be illegible.`,
        summaryType: "PRE_CONSULT",
        modelVersion: "mitra-v1",
        generatedAt: at(11),
      },
      a4: {
        summaryId: "ai4",
        summaryText: "32-year-old female presenting for follow-up after Holter monitoring. Pulse 92 at the desk, BP 116/76. No known allergies or chronic conditions on record.",
        summaryType: "PRE_CONSULT",
        modelVersion: "mitra-v1",
        generatedAt: at(48),
      },
    },
    mitraRefreshAt: {},
    historyConsent: new Set(["p1", "p4"]),
    consultations: {
      c4: {
        consultationId: "c4", appointmentId: "a4", doctorId: "s1", patientId: "p4", consultationType: "IN_PERSON", status: "IN_PROGRESS",
        chiefComplaint: "Follow-up after Holter monitoring", complaintDuration: "2 weeks", advice: null, followUpDate: null,
        startedAt: at(14), endedAt: null, durationSeconds: null,
        diagnoses: [{ diagnosisId: "d1", diagnosisName: "Sinus tachycardia", icdCode: "R00.0" }],
        medicines: [],
        investigations: [],
      },
    },
    handwritten: new Set(),
    searchable: [
      { patientId: "p1", firstName: "Akash", lastName: "M.", gender: "MALE", dateOfBirth: "1998-04-12", phone: "+919001234567", visitCount: 3, lastVisitDate: today },
      { patientId: "p2", firstName: "Sunita", lastName: "Patil", gender: "FEMALE", dateOfBirth: "1972-08-03", phone: "+919845001234", visitCount: 1, lastVisitDate: today },
      { patientId: "p4", firstName: "Meera", lastName: "Nambiar", gender: "FEMALE", dateOfBirth: "1993-11-21", phone: "+919845011122", visitCount: 4, lastVisitDate: today },
    ],
    medicines: [
      { medicineMasterId: "m1", brandName: "Telma", genericName: "Telmisartan", manufacturer: "Glenmark", form: "Tablet", commonStrengths: ["20 mg", "40 mg", "80 mg"], commonRoutes: ["Oral"], category: "Antihypertensive" },
      { medicineMasterId: "m2", brandName: "Atorva", genericName: "Atorvastatin", manufacturer: "Zydus", form: "Tablet", commonStrengths: ["10 mg", "20 mg", "40 mg"], commonRoutes: ["Oral"], category: "Statin" },
      { medicineMasterId: "m3", brandName: "Amlong", genericName: "Amlodipine", manufacturer: "Micro Labs", form: "Tablet", commonStrengths: ["2.5 mg", "5 mg", "10 mg"], commonRoutes: ["Oral"], category: "Antihypertensive" },
      { medicineMasterId: "m4", brandName: "Metolar", genericName: "Metoprolol", manufacturer: "Cipla", form: "Tablet", commonStrengths: ["25 mg", "50 mg"], commonRoutes: ["Oral"], category: "Beta blocker" },
      { medicineMasterId: "m5", brandName: "Ecosprin", genericName: "Aspirin", manufacturer: "USV", form: "Tablet", commonStrengths: ["75 mg", "150 mg"], commonRoutes: ["Oral"], category: "Antiplatelet" },
      { medicineMasterId: "m6", brandName: "Angised", genericName: "Nitroglycerin", manufacturer: "GSK", form: "Tablet", commonStrengths: ["0.5 mg"], commonRoutes: ["Sublingual"], category: "Nitrate" },
      { medicineMasterId: "m7", brandName: "Glycomet", genericName: "Metformin", manufacturer: "USV", form: "Tablet", commonStrengths: ["500 mg", "850 mg", "1000 mg"], commonRoutes: ["Oral"], category: "Antidiabetic" },
      { medicineMasterId: "m8", brandName: "Pan", genericName: "Pantoprazole", manufacturer: "Alkem", form: "Tablet", commonStrengths: ["20 mg", "40 mg"], commonRoutes: ["Oral"], category: "PPI" },
      { medicineMasterId: "m9", brandName: "Dolo", genericName: "Paracetamol", manufacturer: "Micro Labs", form: "Tablet", commonStrengths: ["500 mg", "650 mg"], commonRoutes: ["Oral"], category: "Analgesic" },
    ],
    availability: { s1: week, s2: week },
    overrides: {
      s1: [
        { overrideId: "o1", overrideDate: addDaysISO(today, 6), overrideType: "DAY_OFF", startTime: null, endTime: null, reason: "Cardiology conference", notified: false },
        { overrideId: "o2", overrideDate: addDaysISO(today, 10), overrideType: "EXTRA_HOURS", startTime: "17:00:00", endTime: "19:00:00", reason: "Evening clinic", notified: false },
      ],
      s2: [],
    },
    blocks: [{ blockId: "b1", date: today, startTime: "12:00:00", endTime: "13:00:00", reason: "Ward round" }],
    futureBookings: [
      { date: addDaysISO(today, 1), time: "09:30:00", appointmentId: "f1", patientName: "Arun Kumar" },
      { date: addDaysISO(today, 1), time: "11:00:00", appointmentId: "f2", patientName: "Divya R." },
    ],
    nextId: 100,
  };
}

const store = globalThis as typeof globalThis & { __careContextMockDb?: MockDb };

/** The shared mock data; reseeded on a new day so "today" in the data stays today. */
// The queue entries carry `consultationId`, the field requested from the backend
// (see QueueItem); the mock sends it already so Resume works from any browser.
export function db(): MockDb {
  const today = todayInIndia(new Date());
  if (!store.__careContextMockDb || store.__careContextMockDb.today !== today) store.__careContextMockDb = seed();
  return store.__careContextMockDb;
}

export function newId(prefix: string): string {
  return `${prefix}${++db().nextId}`;
}

/** The acting doctor: the facility named in X-Facility-Id, else the first one. */
export function staffIdFor(request: Request): string {
  const facilityId = request.headers.get("x-facility-id");
  return db().facilities.find((f) => f.facilityId === facilityId)?.staffId ?? db().facilities[0].staffId;
}
