import type { Block, BlockRequest } from "@/features/doctor/schedule/schedule.types";
import { db, newId, staffIdFor } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";
import { buildDay } from "@/app/api/doctor/_mocks/schedule";

// Mock of POST /api/doctor/schedule/blocks: blocks every slot starting in [startTime, endTime).
export async function POST(request: Request) {
  const body = await readJson<BlockRequest>(request);
  if (!body) return Response.json({ status: "error", error: "The request payload is malformed" }, { status: 400 });
  if (body.endTime <= body.startTime) return fail(400, "INVALID_TIME_RANGE", "End must be after start");
  if (body.date < db().today) return fail(400, "INVALID_DATE", "Cannot block a past date");
  const day = buildDay(staffIdFor(request), body.date);
  const starts = day.slots.some((s) => s.startTime === body.startTime);
  const ends = day.slots.some((s) => s.endTime === body.endTime);
  if (!starts || !ends) return fail(400, "INVALID_TIME_RANGE", "The range must start and end on slot boundaries");
  const inRange = day.slots.filter((s) => s.startTime >= body.startTime && s.startTime < body.endTime);
  if (inRange.some((s) => s.status === "BLOCKED")) return fail(409, "SLOT_ALREADY_BLOCKED", "Part of this range is already blocked");
  if (inRange.some((s) => s.status === "BOOKED")) return fail(409, "SLOT_HAS_BOOKING", "A patient is booked in this range");
  const block: Block = { blockId: newId("b"), date: body.date, startTime: body.startTime, endTime: body.endTime, reason: body.reason ?? null };
  db().blocks.push(block);
  return ok(block, 201);
}
