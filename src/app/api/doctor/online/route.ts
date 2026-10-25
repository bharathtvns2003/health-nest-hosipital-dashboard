import { connection } from "next/server";
import type { OnlineData } from "@/features/doctor/online/online.logic";
import { getOnlineQueue } from "../_mocks/patients";

// Mock online consultation room for local development. The queue is the
// online patients from ../_mocks/patients, so completing a consultation
// removes them here too. Replace with the real backend by setting
// NEXT_PUBLIC_API_BASE_URL.
export async function GET() {
  // Per request: the queue changes as consultations are completed.
  await connection();
  const data: OnlineData = {
    patients: getOnlineQueue(),
    completedToday: 4,
    avgCallMinutes: 9,
  };
  return Response.json(data);
}
