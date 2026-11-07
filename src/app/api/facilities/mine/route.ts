import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/facilities/mine: the doctor works at two facilities, so sign-in shows the picker.
export async function GET() {
  await connection();
  return ok(db().facilities);
}
