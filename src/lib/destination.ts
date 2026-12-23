import type { Destination } from "../types";

/**
 * Whether a destination should be included in flight price monitoring and
 * active departure recommendations.
 * - wishlist / planned: monitored
 * - visited + revisit=true ("再去一次"): monitored
 * - visited + revisit=false ("暂不再去"): excluded from flight monitoring
 */
export function isFlightMonitored(
  destination: Pick<Destination, "status" | "revisit">,
): boolean {
  return destination.status !== "visited" || Boolean(destination.revisit);
}

/**
 * Returns the auxiliary English name only when it meaningfully complements the
 * primary Chinese display name (avoiding duplicate "Lijiang / Lijiang" labels).
 */
export function secondaryEnglishName(
  destination: Pick<Destination, "name" | "englishName">,
): string {
  const primary = destination.name.trim();
  const secondary = destination.englishName.trim();
  if (!secondary) return "";
  if (secondary.toLowerCase() === primary.toLowerCase()) return "";
  return secondary;
}

export function destinationStatusLabel(
  destination: Pick<Destination, "status" | "revisit">,
): string {
  if (destination.status === "visited") {
    return destination.revisit ? "去过 · 想再去" : "已走过 · 已停测";
  }
  if (destination.status === "planned") return "已安排";
  return "想去";
}
