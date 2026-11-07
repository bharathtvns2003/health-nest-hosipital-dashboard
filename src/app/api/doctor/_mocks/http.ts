// Responses in the backend's own shapes (contract §1), so the app can't tell
// the mocks from the real server.

/** { status: "success", data } — the envelope omits `data` when there is none. */
export function ok<T>(data?: T, status = 200): Response {
  return Response.json(data === undefined ? { status: "success" } : { status: "success", data }, { status });
}

/** { status: "error", message: CODE, error: prose } */
export function fail(status: number, code: string, error: string): Response {
  return Response.json({ status: "error", message: code, error }, { status });
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

/** A mock image the browser can render, standing in for the watermarked JPEGs of §8. */
export function svg(body: string): Response {
  return new Response(body, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" } });
}
