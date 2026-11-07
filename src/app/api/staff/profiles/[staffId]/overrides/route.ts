import { connection } from "next/server";
import type { Override, OverrideRequest } from "@/features/doctor/schedule/schedule.types";
import { db, newId } from "@/app/api/doctor/_mocks/db";
import { fail, ok, readJson } from "@/app/api/doctor/_mocks/http";

type Context = RouteContext<"/api/staff/profiles/[staffId]/overrides">;

// Mock of GET ?from=&to= / POST /api/staff/profiles/{staffId}/overrides (contract §4).
export async function GET(request: Request, { params }: Context) {
  await connection();
  const { staffId } = await params;
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  const list = (db().overrides[staffId] ?? [])
    .filter((o) => o.overrideDate >= from && o.overrideDate <= to)
    .sort((a, b) => a.overrideDate.localeCompare(b.overrideDate));
  return ok(list);
}

export async function POST(request: Request, { params }: Context) {
  const { staffId } = await params;
  const body = await readJson<OverrideRequest>(request);
  if (!body) return Response.json({ status: "error", error: "The request payload is malformed" }, { status: 400 });
  const timed = body.overrideType !== "DAY_OFF";
  if (timed ? !(body.startTime && body.endTime && body.startTime < body.endTime) : body.startTime || body.endTime) {
    return fail(400, "INVALID_TIME_RANGE", "Times don't fit this kind of change");
  }
  if (body.overrideDate < db().today) return fail(400, "INVALID_OVERRIDE_DATE", "Pick today or a later date");
  const sameDay = (db().overrides[staffId] ?? []).filter((o) => o.overrideDate === body.overrideDate);
  if (sameDay.length && (body.overrideType === "DAY_OFF" || sameDay.some((o) => o.overrideType === "DAY_OFF"))) {
    return fail(409, "OVERRIDE_CONFLICT", "That date already has an override");
  }
  const created: Override = {
    overrideId: newId("o"),
    overrideDate: body.overrideDate,
    overrideType: body.overrideType,
    startTime: timed ? (body.startTime ?? null) : null,
    endTime: timed ? (body.endTime ?? null) : null,
    reason: body.reason ?? null,
    notified: false,
  };
  db().overrides[staffId] = [...(db().overrides[staffId] ?? []), created];
  return ok(created, 201);
}
