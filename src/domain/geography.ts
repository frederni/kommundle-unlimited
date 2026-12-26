import type { Direction } from "./types";

const EARTH_RADIUS_METERS = 6_378_137;
export const MAX_DISTANCE_NORWAY = 1_900_000;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export function getDistanceMeters(from: Coordinates, to: Coordinates): number {
  if (from.latitude === to.latitude && from.longitude === to.longitude) {
    return 0;
  }

  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  const deltaLat = toRadians(to.latitude - from.latitude);
  const deltaLon = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c);
}

const COMPASS_SECTORS: readonly Direction[] = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];

export function getCompassDirection(
  from: Coordinates,
  to: Coordinates,
): Direction {
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);
  let deltaLon = toRadians(to.longitude - from.longitude);
  if (Math.abs(deltaLon) > Math.PI) {
    deltaLon =
      deltaLon > 0 ? -(2 * Math.PI - deltaLon) : 2 * Math.PI + deltaLon;
  }

  // Rhumb-line bearing matches Mercator maps and geolib.getCompassDirection
  const deltaPsi = Math.log(
    Math.tan(Math.PI / 4 + lat2 / 2) / Math.tan(Math.PI / 4 + lat1 / 2),
  );
  const bearing = (toDegrees(Math.atan2(deltaLon, deltaPsi)) + 360) % 360;
  const index = Math.round(bearing / 22.5) % 16;
  return COMPASS_SECTORS[index] ?? "N";
}

export function computeProximityPercent(distanceMeters: number): number {
  if (distanceMeters === 0) return 100;
  const proximity = Math.max(MAX_DISTANCE_NORWAY - distanceMeters, 0);
  return Math.min(99, Math.floor((proximity / MAX_DISTANCE_NORWAY) * 100));
}

export function generateSquareCharacters(
  proximity: number,
  theme: "light" | "dark",
): string[] {
  const characters = new Array<string>(5);
  const greenSquareCount = Math.floor(proximity / 20);
  const yellowSquareCount = proximity - greenSquareCount * 20 >= 10 ? 1 : 0;

  characters.fill("🟩", 0, greenSquareCount);
  characters.fill("🟨", greenSquareCount, greenSquareCount + yellowSquareCount);
  characters.fill(
    theme === "light" ? "⬜" : "⬛",
    greenSquareCount + yellowSquareCount,
  );

  return characters;
}

export function formatDistance(
  distanceInMeters: number,
  distanceUnit: "km" | "miles",
): string {
  const distanceInKm = distanceInMeters / 1000;
  return distanceUnit === "km"
    ? `${Math.round(distanceInKm)} km`
    : `${Math.round(distanceInKm * 0.621371)} mi`;
}

export const DIRECTION_DEGREES: Record<Direction, number> = {
  N: 0,
  NNE: 22.5,
  NE: 45,
  ENE: 67.5,
  E: 90,
  ESE: 112.5,
  SE: 135,
  SSE: 157.5,
  S: 180,
  SSW: 202.5,
  SW: 225,
  WSW: 247.5,
  W: 270,
  WNW: 292.5,
  NW: 315,
  NNW: 337.5,
};
