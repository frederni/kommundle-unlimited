export type { QuizMode } from "./quizzes";

export interface Municipality {
  code: string;
  name: string;
  latitude: number;
  longitude: number;
  countyCode: string;
  county: string;
}

export type Direction =
  | "N"
  | "NNE"
  | "NE"
  | "ENE"
  | "E"
  | "ESE"
  | "SE"
  | "SSE"
  | "S"
  | "SSW"
  | "SW"
  | "WSW"
  | "W"
  | "WNW"
  | "NW"
  | "NNW";

export interface Guess {
  name: string;
  code: string;
  distance: number;
  direction: Direction;
}

export interface SettingsData {
  noImageMode: boolean;
  rotationMode: boolean;
  distanceUnit: "km" | "miles";
  theme: "light" | "dark";
  selectedCounties: string[];
}

export interface StatsData {
  played: number;
  won: number;
  currentStreak: number;
  maxStreak: number;
  guessDistribution: Record<1 | 2 | 3 | 4 | 5 | 6, number>;
  bestDistanceSum: number;
}
