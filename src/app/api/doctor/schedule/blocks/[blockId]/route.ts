import { db } from "@/app/api/doctor/_mocks/db";
import { fail } from "@/app/api/doctor/_mocks/http";

// Mock of DELETE /api/doctor/schedule/blocks/{blockId}.
export async function DELETE(_request: Request, { params }: RouteContext<"/api/doctor/schedule/blocks/[blockId]">) {
  const { blockId } = await params;
  const index = db().blocks.findIndex((b) => b.blockId === blockId);
  if (index === -1) return fail(404, "SLOT_BLOCK_NOT_FOUND", "Block not found");
  db().blocks.splice(index, 1);
  return Response.json({ status: "success", message: "Slot block removed" });
}
