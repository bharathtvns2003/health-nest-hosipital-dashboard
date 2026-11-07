import { db } from "@/app/api/doctor/_mocks/db";
import { fail } from "@/app/api/doctor/_mocks/http";

// Mock of DELETE /api/staff/overrides/{overrideId}.
export async function DELETE(_request: Request, { params }: RouteContext<"/api/staff/overrides/[overrideId]">) {
  const { overrideId } = await params;
  const owner = Object.keys(db().overrides).find((id) => db().overrides[id].some((o) => o.overrideId === overrideId));
  if (!owner) return fail(404, "OVERRIDE_NOT_FOUND", "Override not found");
  db().overrides[owner] = db().overrides[owner].filter((o) => o.overrideId !== overrideId);
  return Response.json({ status: "success", message: "Override deleted" });
}
