import { connection } from "next/server";
import { staffIdFor } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";
import { buildDay } from "@/app/api/doctor/_mocks/schedule";

// Mock of GET /api/doctor/schedule?date=: the grid built from hours, overrides, bookings and blocks.
export async function GET(request: Request) {
  await connection();
  const date = new URL(request.url).searchParams.get("date");
  if (!date) return Response.json({ status: "error", error: "Required parameter 'date' is not present" }, { status: 400 });
  return ok(buildDay(staffIdFor(request), date));
}
