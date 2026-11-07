import { connection } from "next/server";
import { db, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/staff/profiles/me: the profile at the facility in X-Facility-Id.
export async function GET(request: Request) {
  await connection();
  return ok(db().profiles[staffIdFor(request)]);
}
