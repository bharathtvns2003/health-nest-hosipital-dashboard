import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { fail, ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/doctor/patients/search?q=: patients who checked in with this doctor, at most 20.
export async function GET(request: Request) {
  await connection();
  const q = new URL(request.url).searchParams.get("q");
  if (q === null) return Response.json({ status: "error", error: "Required parameter 'q' is not present" }, { status: 400 });
  const term = q.trim().toLowerCase();
  if (term.length < 2) return fail(400, "QUERY_TOO_SHORT", "Type at least 2 characters");
  const hits = db().searchable.filter((p) => `${p.firstName} ${p.lastName} ${p.phone ?? ""}`.toLowerCase().includes(term));
  return ok(hits.slice(0, 20));
}
