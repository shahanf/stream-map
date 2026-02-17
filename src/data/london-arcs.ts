/**
 * London hub arcs — separate cycle from US arcs.
 * 16 to Rosslyn VA, 4 to NYC. Lower arc heights, varied.
 */
import type { Position } from "./us-arcs";

export const londonArcs: Position[] = [
  { order: 1, startLat: 51.5074, startLng: -0.1278, endLat: 38.8977, endLng: -77.0716, arcAlt: 0.060, color: "#ef4444" },
  { order: 2, startLat: 51.5074, startLng: -0.1278, endLat: 40.7127, endLng: -74.0134, arcAlt: 0.102, color: "#ef4444" },
];
