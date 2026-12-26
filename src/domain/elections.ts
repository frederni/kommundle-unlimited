export interface ElectionPartyResult {
  party: string;
  percent: string;
  percentValue: number;
}

type ElectionsDataset = Record<string, ElectionPartyResult[]>;

let cachedElectionsPromise: Promise<ElectionsDataset> | null = null;

export function loadAllElections(): Promise<ElectionsDataset> {
  if (cachedElectionsPromise === null) {
    cachedElectionsPromise = import("../data/elections2025.json")
      .then((module) => module.default as ElectionsDataset)
      .catch((error: unknown) => {
        cachedElectionsPromise = null;
        throw error;
      });
  }
  return cachedElectionsPromise;
}

export async function loadElectionResults(
  code: string,
): Promise<ElectionPartyResult[]> {
  const allElections = await loadAllElections();
  return allElections[code] ?? [];
}

const PARTY_COLORS: Record<string, string> = {
  Arbeiderpartiet: "#D70926",
  Fremskrittspartiet: "#004F80",
  Generasjonspartiet: "#6B7280",
  Høyre: "#0065F1",
  "Industri- og Næringspartiet": "#1E3A5F",
  Konservativt: "#2E5A88",
  "Kristelig Folkeparti": "#E5A500",
  "Miljøpartiet De Grønne": "#429544",
  Norgesdemokratene: "#1B365D",
  Pasientfokus: "#D63384",
  Pensjonistpartiet: "#3B82A6",
  Rødt: "#E73445",
  "SV - Sosialistisk Venstreparti": "#EB4040",
  Senterpartiet: "#00843D",
  Venstre: "#006666",
};

export function getPartyColor(party: string): string {
  return PARTY_COLORS[party] ?? "#64748B";
}
