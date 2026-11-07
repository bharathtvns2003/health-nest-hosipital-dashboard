import { connection } from "next/server";
import type { ConsultationNotes } from "@/features/doctor/consultation/consultation.types";
import { findConsultation, writableConsultation } from "@/app/api/doctor/_mocks/consultations";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

type Context = RouteContext<"/api/doctor/consultations/[consultationId]">;

// Mock of GET / PATCH /api/doctor/consultations/{consultationId}.
export async function GET(_request: Request, { params }: Context) {
  await connection();
  const found = findConsultation((await params).consultationId);
  return found instanceof Response ? found : ok(found);
}

export async function PATCH(request: Request, { params }: Context) {
  const found = writableConsultation((await params).consultationId);
  if (found instanceof Response) return found;
  const body = (await readJson<Partial<ConsultationNotes>>(request)) ?? {};
  if (body.followUpDate && body.followUpDate < db().today) return fail(400, "INVALID_FOLLOW_UP_DATE", "Follow-up date cannot be in the past");
  Object.assign(found, body);
  return ok(found);
}
