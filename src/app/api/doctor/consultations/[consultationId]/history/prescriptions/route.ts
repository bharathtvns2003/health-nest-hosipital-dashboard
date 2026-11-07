import { connection } from "next/server";
import { historyGate } from "@/app/api/doctor/_mocks/consultations";
import { db } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET .../history/prescriptions: every prescription of the patient, any doctor (contract §8).
export async function GET(_request: Request, { params }: RouteContext<"/api/doctor/consultations/[consultationId]/history/prescriptions">) {
  await connection();
  const found = historyGate((await params).consultationId);
  if (found instanceof Response) return found;
  const data = db();
  return ok([...(data.ownPrescriptions[found.patientId] ?? []), ...(data.otherPrescriptions[found.patientId] ?? [])]);
}
