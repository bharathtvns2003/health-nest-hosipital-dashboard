import { connection } from "next/server";
import { db } from "@/app/api/doctor/_mocks/db";
import { ok } from "@/app/api/doctor/_mocks/http";

// Mock of GET /api/medicines/search?q=&limit=: brands starting with the query first (contract §14).
export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit") ?? 10) || 10));
  if (q.length < 2) return ok([]);
  const hits = db()
    .medicines.filter((m) => m.brandName.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q))
    .sort((a, b) => Number(b.brandName.toLowerCase().startsWith(q)) - Number(a.brandName.toLowerCase().startsWith(q)));
  return ok(hits.slice(0, limit));
}
