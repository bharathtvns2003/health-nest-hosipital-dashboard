import { db } from "./db";
import { svg } from "./http";

/** A page-shaped placeholder carrying the same tiled watermark the backend stamps (contract §8). */
export function watermarked(title: string, staffId: string): Response {
  const doctor = db().profiles[staffId]?.fullName ?? "";
  const stamp = `${doctor} · ${new Date().toISOString().slice(0, 16).replace("T", " ")} · CareContext · Confidential`;
  const marks = Array.from(
    { length: 8 },
    (_, i) =>
      `<text x="-200" y="${80 + i * 150}" transform="rotate(-30 300 400)" font-size="16" fill="#0f2a26" fill-opacity="0.12">${stamp}</text>`,
  ).join("");
  return svg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="#fff"/><rect x="40" y="40" width="520" height="720" fill="none" stroke="#d2e0db"/><text x="300" y="380" text-anchor="middle" font-size="22" font-family="sans-serif" fill="#5b716c">${title}</text><text x="300" y="412" text-anchor="middle" font-size="14" font-family="sans-serif" fill="#849993">Mock page. The real image comes from the backend.</text>${marks}</svg>`,
  );
}
