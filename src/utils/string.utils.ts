/** "Dr. Riya Nair" -> "RN" */
export function initials(name: string): string {
  const parts = name.replace(/^dr\.?\s+/i, "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Dr";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Stable, non-negative hash of a string (djb2). Same input, same number. */
export function hashString(value: string): number {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) hash = (hash * 33) ^ value.charCodeAt(i);
  return hash >>> 0;
}

/** Picks the same item from `items` every time for the same `key`. */
export function pickByKey<T>(items: readonly T[], key: string): T {
  return items[hashString(key) % items.length];
}
