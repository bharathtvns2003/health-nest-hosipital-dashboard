/** True when `pathname` is `base` itself or a page below it. */
export function isPathWithin(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/**
 * Returns the id of the entry owning `pathname`: the one with the longest
 * matching path, so "/doctor/schedule" beats "/doctor".
 */
export function findByLongestPath<Id extends string>(
  pathname: string,
  entries: readonly { id: Id; paths: readonly string[] }[],
): Id | undefined {
  let best: { id: Id; length: number } | undefined;
  for (const { id, paths } of entries) {
    for (const path of paths) {
      if (isPathWithin(pathname, path) && path.length > (best?.length ?? -1)) {
        best = { id, length: path.length };
      }
    }
  }
  return best?.id;
}

/** joinPath("/doctor/summary", "p-1") -> "/doctor/summary/p-1" (segments are URL-encoded). */
export function joinPath(base: string, ...segments: string[]): string {
  return [base, ...segments.map(encodeURIComponent)].join("/");
}
