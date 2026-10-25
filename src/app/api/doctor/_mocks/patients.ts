import type {
  Catalog,
  CompleteConsultationRequest,
  ConsultationSetup,
  PrescriptionDraft,
} from "@/features/doctor/consultation/consultation.logic";
import type { QueueEntry } from "@/features/doctor/dashboard/dashboard.logic";
import type { OnlinePatient } from "@/features/doctor/online/online.logic";
import type { PatientSummary } from "@/features/doctor/summary/summary.logic";
import { addDays, toISODate } from "@/utils/date.utils";

// Mock patients for local development, ported from carecontext-doctor-web.
// Akash M. carries the full record from the old app; the others are shorter
// records of the same shape. Used by every /api/doctor/* mock route.
// Replace with the real backend by setting NEXT_PUBLIC_API_BASE_URL.

type MockPatient = {
  queue: QueueEntry;
  upNext: { complaint: string; duration: string };
  summary: Omit<PatientSummary, "patient" | "bpTrend"> & {
    sex: PatientSummary["patient"]["sex"];
    /** [systolic, diastolic] readings, oldest first; the last one is today's
     *  front-desk reading and fills the BP vital and the consultation vitals line. */
    bpReadings: [number, number][];
  };
  draft: Omit<PrescriptionDraft, "followUp"> & { followUpInDays: number };
};

const CATALOG: Catalog = {
  drugs: [
    { name: "Telmisartan", strengths: ["20 mg", "40 mg", "80 mg"] },
    { name: "Atorvastatin", strengths: ["10 mg", "20 mg", "40 mg"] },
    { name: "Rosuvastatin", strengths: ["10 mg", "20 mg"] },
    { name: "Amlodipine", strengths: ["2.5 mg", "5 mg", "10 mg"] },
    { name: "Metoprolol", strengths: ["25 mg", "50 mg", "100 mg"] },
    { name: "Ramipril", strengths: ["2.5 mg", "5 mg", "10 mg"] },
    { name: "Losartan", strengths: ["25 mg", "50 mg"] },
    { name: "Aspirin", strengths: ["75 mg", "150 mg"] },
    { name: "Clopidogrel", strengths: ["75 mg"] },
    { name: "Nitroglycerin", strengths: ["0.5 mg"] },
    { name: "Metformin", strengths: ["500 mg", "850 mg", "1000 mg"] },
    { name: "Pantoprazole", strengths: ["20 mg", "40 mg"] },
    { name: "Paracetamol", strengths: ["500 mg", "650 mg"] },
    { name: "Amoxicillin", strengths: ["250 mg", "500 mg"] },
    { name: "Azithromycin", strengths: ["250 mg", "500 mg"] },
    { name: "Cetirizine", strengths: ["5 mg", "10 mg"] },
    { name: "Levothyroxine", strengths: ["25 mcg", "50 mcg", "75 mcg", "100 mcg"] },
  ],
  diagnoses: [
    "Essential hypertension",
    "Stable angina",
    "Coronary artery disease",
    "Type 2 diabetes mellitus",
    "Dyslipidemia",
    "Acute pharyngitis",
    "Gastroesophageal reflux disease (GERD)",
    "Migraine",
    "Hypothyroidism",
    "Anemia",
    "Bronchial asthma",
    "Anxiety disorder",
  ],
  investigations: [
    "ECG (resting)",
    "2D Echocardiogram",
    "TMT (stress test)",
    "Lipid profile",
    "Complete blood count (CBC)",
    "Fasting blood sugar",
    "HbA1c",
    "Troponin I",
    "Chest X-ray",
    "Thyroid profile (TSH)",
    "Liver function test (LFT)",
    "Kidney function test (KFT)",
    "Serum electrolytes",
    "Urine routine",
    "Vitamin D",
    "Vitamin B12",
  ],
};

const PATIENTS: MockPatient[] = [
  {
    queue: { id: "p-4821", name: "Akash M.", age: 28, abhaLast4: "4821", type: "inPerson", time: "10:30", context: "mitraReady", status: "waiting", action: "start" },
    upNext: { complaint: "Chest tightness", duration: "3 days" },
    summary: {
      sex: "male",
      aiSummary:
        "28-year-old male, known hypertensive on Telmisartan for ~1 year. Presents with exertional chest tightness for 3 days, relieved by rest, with mild breathlessness on exertion. Home BP has trended upward this week despite good reported adherence. No prior cardiac events or hospitalisations. Intake mental-health screen flags mild work-related stress and poor sleep.",
      allergies: [
        { substance: "Penicillin", reaction: "severe rash & angioedema (2019)" },
        { substance: "Sulfonamides", reaction: "hives" },
      ],
      otherAllergies: "No known food allergies.",
      intake: {
        mode: "voice",
        language: "Hindi",
        languageNative: "हिंदी",
        text: "For the last 3 days I've had a tight, heavy feeling in the middle of my chest. It comes on when I climb stairs or walk fast and settles when I sit down for a few minutes. I feel a little short of breath at those times. I take my blood-pressure tablet every morning without missing. I've also been sleeping badly because of stress at work.",
      },
      vitals: [
        { id: "bp", value: "", flagged: true },
        { id: "pulse", value: "72" },
        { id: "spo2", value: "98" },
        { id: "temp", value: "98.4" },
        { id: "weight", value: "74" },
      ],
      bpReadings: [[118, 76], [122, 78], [121, 77], [128, 82], [132, 84], [138, 88]],
      pastVisits: [
        { date: "2026-06-08", source: "Dr. S. Rao · General Medicine", note: "Started Telmisartan 40mg for newly-staged hypertension. Advised low-salt diet." },
        { date: "2026-05-02", source: "Radiology · Manipal", note: "Chest X-ray (PA view): normal cardiac silhouette, clear lung fields." },
        { date: "2026-01-15", source: "Annual health check", note: "BP borderline (134/86). Lipids mildly elevated. Lifestyle counselling." },
        { date: "2025-11-20", source: "Dr. A. Mehta", note: "Viral fever, treated symptomatically. Full recovery." },
      ],
      medicines: [
        { name: "Telmisartan 40mg", detail: "1-0-0 · after breakfast · 86% adherence" },
        { name: "Atorvastatin 10mg", detail: "0-0-1 · at night · started 2 weeks ago" },
      ],
      labs: [
        { name: "Lipid profile", detail: "LDL 142 mg/dL · 12 Jun", status: "high" },
        { name: "HbA1c", detail: "6.8% · 12 Jun", status: "ok" },
        { name: "ECG (resting)", detail: "Pending · ordered today", status: "pending" },
      ],
      conditions: ["Hypertension · since 2023", "Prediabetes · HbA1c 6.8", "Dyslipidemia"],
      history: "Family history: father — CAD at 58. Non-smoker · occasional alcohol.",
      flags: [{ name: "Mental health: mild stress", detail: "From intake screen · consider counselling" }],
    },
    draft: {
      diagnoses: ["Stable angina", "Essential hypertension"],
      medicines: [
        { id: "m-1", name: "Telmisartan", strength: "40 mg", frequency: "1-0-0 (Morning)", duration: "30 days", timing: "After food" },
        { id: "m-2", name: "Atorvastatin", strength: "20 mg", frequency: "0-0-1 (Night)", duration: "30 days", timing: "At bedtime" },
        { id: "m-3", name: "Nitroglycerin", strength: "0.5 mg", frequency: "SOS (As needed)", duration: "PRN", timing: "Sublingual" },
      ],
      investigations: ["ECG (resting)", "2D Echocardiogram", "Lipid profile"],
      advice:
        "Avoid heavy exertion until cardiac workup is complete. Low-salt, low-fat diet. Report immediately if chest pain occurs at rest or lasts > 10 minutes.",
      followUpInDays: 14,
    },
  },
  {
    queue: { id: "p-1190", name: "Sunita P.", age: 54, abhaLast4: "1190", type: "online", time: "10:45", context: "mitraReady", status: "intakeDone", action: "open" },
    upNext: { complaint: "Palpitations", duration: "1 week" },
    summary: {
      sex: "female",
      aiSummary:
        "54-year-old female with type 2 diabetes and hypertension. Reports intermittent palpitations for a week, worse in the evenings, no syncope. Home BP readings consistently above target.",
      allergies: [{ substance: "Aspirin", reaction: "gastric irritation" }],
      otherAllergies: "No known food allergies.",
      intake: {
        mode: "text",
        language: "English",
        languageNative: "English",
        text: "My heart races in the evenings for a few minutes at a time. It started about a week ago. My sugar has been okay but my BP readings at home are high.",
      },
      vitals: [
        { id: "bp", value: "", flagged: true },
        { id: "pulse", value: "96" },
        { id: "spo2", value: "97" },
        { id: "temp", value: "98.2" },
        { id: "weight", value: "68" },
      ],
      bpReadings: [[134, 86], [138, 88], [136, 87], [140, 89], [141, 90], [142, 90]],
      pastVisits: [
        { date: "2026-04-18", source: "Dr. K. Iyer · Endocrinology", note: "Metformin increased to 1000mg. HbA1c 7.4%." },
        { date: "2025-12-03", source: "Annual health check", note: "Started Amlodipine 5mg for hypertension." },
      ],
      medicines: [
        { name: "Metformin 1000mg", detail: "1-0-1 · with food · 92% adherence" },
        { name: "Amlodipine 5mg", detail: "1-0-0 · morning · 80% adherence" },
      ],
      labs: [
        { name: "HbA1c", detail: "7.4% · 18 Apr", status: "high" },
        { name: "Thyroid profile (TSH)", detail: "Pending · ordered today", status: "pending" },
      ],
      conditions: ["Type 2 diabetes · since 2019", "Hypertension · since 2025"],
      history: "Family history: mother — type 2 diabetes. Non-smoker.",
      flags: [{ name: "Online consult", detail: "Video link sent · patient joined waiting room" }],
    },
    draft: {
      diagnoses: ["Essential hypertension"],
      medicines: [
        { id: "m-1", name: "Amlodipine", strength: "10 mg", frequency: "1-0-0 (Morning)", duration: "30 days", timing: "After food" },
        { id: "m-2", name: "Metformin", strength: "1000 mg", frequency: "1-0-1 (Morning & Night)", duration: "30 days", timing: "With food" },
      ],
      investigations: ["ECG (resting)", "Thyroid profile (TSH)"],
      advice: "Log BP twice daily for two weeks. Limit caffeine. Report fainting or chest pain immediately.",
      followUpInDays: 14,
    },
  },
  {
    queue: { id: "p-7732", name: "Ravi K.", age: 41, abhaLast4: "7732", type: "inPerson", time: "11:00", context: "intakePending", status: "vitals", action: "open" },
    upNext: { complaint: "Recurring headaches", duration: "2 weeks" },
    summary: {
      sex: "male",
      aiSummary:
        "41-year-old male with recurring frontal headaches for two weeks, worse with screen time. No neurological deficits reported. Intake not yet completed; vitals being recorded.",
      allergies: [],
      otherAllergies: "No known drug or food allergies.",
      intake: {
        mode: "voice",
        language: "Kannada",
        languageNative: "ಕನ್ನಡ",
        text: "I've had headaches most afternoons for two weeks. Painkillers help for a while. I work long hours on the computer.",
      },
      vitals: [
        { id: "bp", value: "" },
        { id: "pulse", value: "78" },
        { id: "spo2", value: "99" },
        { id: "temp", value: "98.6" },
        { id: "weight", value: "81" },
      ],
      bpReadings: [[120, 76], [122, 78], [119, 75], [123, 77], [121, 76], [124, 78]],
      pastVisits: [{ date: "2025-09-14", source: "Annual health check", note: "All parameters within normal limits." }],
      medicines: [{ name: "Paracetamol 500mg", detail: "SOS · self-medicated · 4–5 doses this week" }],
      labs: [{ name: "Complete blood count (CBC)", detail: "Normal · 14 Sep 2025", status: "ok" }],
      conditions: ["No chronic conditions"],
      history: "Non-smoker · no alcohol.",
      flags: [{ name: "Intake pending", detail: "Patient is completing the intake questionnaire" }],
    },
    draft: {
      diagnoses: ["Migraine"],
      medicines: [
        { id: "m-1", name: "Paracetamol", strength: "650 mg", frequency: "SOS (As needed)", duration: "5 days", timing: "After food" },
      ],
      investigations: [],
      advice: "Regular screen breaks every 30 minutes. Hydrate well. Return if headaches worsen or vision changes.",
      followUpInDays: 7,
    },
  },
  {
    queue: { id: "p-5503", name: "Meera N.", age: 33, abhaLast4: "5503", type: "online", time: "11:15", context: "mitraReady", status: "scheduled", action: "open" },
    upNext: { complaint: "Thyroid follow-up", duration: "routine" },
    summary: {
      sex: "female",
      aiSummary:
        "33-year-old female on Levothyroxine for hypothyroidism, here for routine follow-up. Reports improved energy. Latest TSH within range.",
      allergies: [],
      otherAllergies: "No known drug or food allergies.",
      intake: {
        mode: "text",
        language: "English",
        languageNative: "English",
        text: "Routine thyroid check. Feeling much better than last time, less tired.",
      },
      vitals: [
        { id: "bp", value: "" },
        { id: "pulse", value: "70" },
        { id: "spo2", value: "99" },
        { id: "temp", value: "98.1" },
        { id: "weight", value: "58" },
      ],
      bpReadings: [[118, 76], [115, 74], [117, 75], [114, 73], [116, 74], [116, 74]],
      pastVisits: [{ date: "2026-03-10", source: "Dr. R. Nair", note: "Levothyroxine adjusted to 75mcg. Recheck TSH in 6 weeks." }],
      medicines: [{ name: "Levothyroxine 75mcg", detail: "1-0-0 · empty stomach · 95% adherence" }],
      labs: [{ name: "Thyroid profile (TSH)", detail: "2.1 mIU/L · 2 weeks ago", status: "ok" }],
      conditions: ["Hypothyroidism · since 2024"],
      history: "Non-smoker · no alcohol.",
      flags: [],
    },
    draft: {
      diagnoses: ["Hypothyroidism"],
      medicines: [
        { id: "m-1", name: "Levothyroxine", strength: "75 mcg", frequency: "1-0-0 (Morning)", duration: "90 days", timing: "Empty stomach" },
      ],
      investigations: ["Thyroid profile (TSH)"],
      advice: "Continue current dose. Take tablet 30 minutes before breakfast.",
      followUpInDays: 90,
    },
  },
];

// Completed consultations live on globalThis so every route module shares
// them; they reset when the dev server restarts.
const store = globalThis as typeof globalThis & {
  __doctorMockCompleted?: Map<string, CompleteConsultationRequest>;
};
const completed = (store.__doctorMockCompleted ??= new Map());

function find(patientId: string): MockPatient | undefined {
  return PATIENTS.find((p) => p.queue.id === patientId);
}

/** Today's front-desk BP, e.g. "138/88". */
function latestBp(p: MockPatient): string {
  const [systolic, diastolic] = p.summary.bpReadings[p.summary.bpReadings.length - 1];
  return `${systolic}/${diastolic}`;
}

/** Vitals with the BP value filled from today's reading. */
function vitalsOf(p: MockPatient): PatientSummary["vitals"] {
  return p.summary.vitals.map((v) => (v.id === "bp" ? { ...v, value: latestBp(p) } : v));
}

/** "BP 138/88 · P 72 · SpO₂ 98%" */
function vitalsLineOf(p: MockPatient): string {
  const value = (id: string) => p.summary.vitals.find((v) => v.id === id)?.value;
  return `BP ${latestBp(p)} · P ${value("pulse")} · SpO₂ ${value("spo2")}%`;
}

/** Today's online consultations still to be seen, in slot order. */
export function getOnlineQueue(): OnlinePatient[] {
  return getQueue()
    .filter((p) => p.queue.type === "online")
    .map(({ queue, upNext }) => ({
      id: queue.id,
      name: queue.name,
      age: queue.age,
      abhaLast4: queue.abhaLast4,
      time: queue.time,
      complaint: upNext.complaint,
      duration: upNext.duration,
      // Scheduled patients haven't opened the call link yet.
      status: queue.status === "scheduled" ? "scheduled" : "waiting",
      mitraReady: queue.context === "mitraReady",
    }));
}

/** Patients still waiting to be seen, in queue order. */
export function getQueue(): MockPatient[] {
  return PATIENTS.filter((p) => !completed.has(p.queue.id));
}

export function getSummary(patientId: string, today = new Date()): PatientSummary | null {
  const p = find(patientId);
  if (!p) return null;
  const { sex, bpReadings, ...rest } = p.summary;
  const { id, name, age, abhaLast4 } = p.queue;
  // Readings every 3 days, ending today.
  const bpTrend = bpReadings.map(([systolic, diastolic], i) => ({
    date: toISODate(addDays(today, (i - bpReadings.length + 1) * 3)),
    systolic,
    diastolic,
  }));
  return { ...rest, vitals: vitalsOf(p), patient: { id, name, age, sex, abhaLast4 }, bpTrend };
}

export function getConsultationSetup(patientId: string, today = new Date()): ConsultationSetup | null {
  const p = find(patientId);
  if (!p) return null;
  const { id, name, age, abhaLast4 } = p.queue;
  const { followUpInDays, ...draft } = p.draft;
  return {
    patient: { id, name, age, sex: p.summary.sex, abhaLast4, vitalsLine: vitalsLineOf(p) },
    draft: { ...draft, followUp: toISODate(addDays(today, followUpInDays)) },
    catalog: CATALOG,
  };
}

export function completeConsultation(request: CompleteConsultationRequest): boolean {
  if (!find(request.patientId)) return false;
  completed.set(request.patientId, request);
  return true;
}
