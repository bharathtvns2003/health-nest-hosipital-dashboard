import { connection } from "next/server";
import type { AvailabilitySlot } from "@/features/doctor/schedule/schedule.types";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

type Context = RouteContext<"/api/staff/profiles/[staffId]/availability">;

// Mock of GET / PUT /api/staff/profiles/{staffId}/availability (contract §4).
export async function GET(_request: Request, { params }: Context) {
  await connection();
  const { staffId } = await params;
  return ok(db().availability[staffId] ?? []);
}

export async function PUT(request: Request, { params }: Context) {
  const { staffId } = await params;
  const body = await readJson<{ slots: AvailabilitySlot[] }>(request);
  if (!body?.slots) return Response.json({ status: "error", error: "slots: must not be null" }, { status: 400 });
  for (const slot of body.slots) {
    if (slot.isWorkingDay && !(slot.startTime < slot.endTime)) {
      return fail(400, "INVALID_TIME_RANGE", "Each shift must start before it ends");
    }
  }
  for (let day = 0; day < 7; day++) {
    const entries = body.slots.filter((s) => s.dayOfWeek === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
    if (entries.some((s) => !s.isWorkingDay) && entries.length > 1) return fail(400, "OVERLAPPING_BLOCKS", "A day off cannot also have shifts");
    if (entries.some((s, i) => i > 0 && s.startTime < entries[i - 1].endTime)) {
      return fail(400, "OVERLAPPING_BLOCKS", "Shifts on the same day overlap");
    }
  }
  db().availability[staffId] = body.slots
    .map((s, i) => ({ ...s, availabilityId: `av${i}`, ...(s.isWorkingDay ? {} : { startTime: "00:00:00", endTime: "00:00:00" }) }))
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime));
  return ok(db().availability[staffId]);
}
