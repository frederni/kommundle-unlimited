import { municipalities } from "./municipalities";
import { municipalitiesWithSlogan } from "./slogans";
import type { Municipality } from "./types";

export const QUIZ_MODES = ["kommunevapen", "slagord", "valg"] as const;

export type QuizMode = (typeof QUIZ_MODES)[number];

export type AppRoute = "home" | QuizMode;

export interface QuizConfig {
  mode: QuizMode;
  title: string;
  homeTitle: string;
  pageTitle: string;
  shareTag: string;
  prevRoute: QuizMode;
  nextRoute: QuizMode;
  routeAliases: readonly string[];
  getPool: () => Municipality[];
}

export const QUIZ_REGISTRY: Record<QuizMode, QuizConfig> = {
  kommunevapen: {
    mode: "kommunevapen",
    title: "Kommundle",
    homeTitle: "Kommunevåpen",
    pageTitle: "Kommundle Unlimited – Kommunevåpen",
    shareTag: "KommundleUnlimited",
    prevRoute: "valg",
    nextRoute: "slagord",
    routeAliases: ["kommunevapen", "kommundle"],
    getPool: () => municipalities,
  },
  slagord: {
    mode: "slagord",
    title: "Slagordle",
    homeTitle: "Slagord",
    pageTitle: "Slagordle Unlimited – Kommuneslagord",
    shareTag: "SlagordleUnlimited",
    prevRoute: "kommunevapen",
    nextRoute: "valg",
    routeAliases: ["slagord", "slagordle"],
    getPool: () => municipalitiesWithSlogan,
  },
  valg: {
    mode: "valg",
    title: "Valgle",
    homeTitle: "Valgresultater",
    pageTitle: "Valgle Unlimited – Stortingsvalget 2025",
    shareTag: "ValgleUnlimited",
    prevRoute: "slagord",
    nextRoute: "kommunevapen",
    routeAliases: ["valg", "valgle", "valgresultater"],
    getPool: () => municipalities,
  },
};

export function getQuizConfig(mode: QuizMode): QuizConfig {
  return QUIZ_REGISTRY[mode];
}

export function parseHashRoute(hash: string): AppRoute {
  const normalized = hash.replace(/^#\/?/, "").trim().toLowerCase();
  for (const mode of QUIZ_MODES) {
    if (QUIZ_REGISTRY[mode].routeAliases.includes(normalized)) {
      return mode;
    }
  }
  return "home";
}

export function getRouteHash(route: AppRoute): string {
  return route === "home" ? "#/" : `#/${route}`;
}
