import { formatDistance } from "../../domain/geography";
import { municipalities } from "../../domain/municipalities";
import { municipalitiesWithSlogan } from "../../domain/slogans";
import type { QuizMode, SettingsData } from "../../domain/types";
import { Guesses } from "../Guesses";
import { Modal } from "./Modal";

interface InfoPanelProps {
  mode: QuizMode;
  isOpen: boolean;
  onClose: () => void;
  settingsData: SettingsData;
}

export function InfoPanel({
  mode,
  isOpen,
  onClose,
  settingsData,
}: InfoPanelProps) {
  return (
    <Modal title="Spillemåte" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-3 border-b border-slate-200 dark:border-slate-700 pb-4 mb-4">
        <p>
          {mode === "kommunevapen" && (
            <>
              Gjett riktig norsk kommune ut fra <strong>kommunevåpenet</strong>{" "}
              på seks forsøk. Alle {municipalities.length} norske kommuner
              (2024-inndelingen) er med!
            </>
          )}
          {mode === "slagord" && (
            <>
              Gjett riktig norsk kommune ut fra{" "}
              <strong>kommuneslagordet</strong> på seks forsøk. Du kan gjette på
              alle {municipalities.length} kommuner, men fasiten er alltid en av
              de {municipalitiesWithSlogan.length} kommunene med registrert
              slagord.
            </>
          )}
          {mode === "valg" && (
            <>
              Gjett riktig norsk kommune ut fra{" "}
              <strong>valgresultatene fra stortingsvalget 2025</strong> (de seks
              største partiene i kommunen) på seks forsøk. Alle{" "}
              {municipalities.length} kommuner er med.
            </>
          )}
        </p>

        {mode === "slagord" && (
          <p>
            Dersom slagordet nevner kommunenavnet direkte, blir det sladdet til
            runden er over.
          </p>
        )}

        <p>
          Etter hver gjetning får du vite avstanden og himmelretningen til
          riktig kommune, samt en prosentandel som viser hvor nærme du er
          relativt til Norges lengde. Avstandene måles mellom kommunenes
          midtpunkt, så selv nabokommuner har avstand over 0 km.
        </p>

        <p className="font-semibold text-green-700 dark:text-green-400">
          Ubegrenset modus: Spill så mange runder du vil uten å vente til neste
          dag! Kommunene stokkes tilfeldig uten gjentakelser til hele bunken er
          spilt gjennom.
        </p>

        <p>
          I innstillinger kan du filtrere til utvalgte fylker. Når fylkesfilter
          er aktivt får du 3 forsøk i stedet for 6.
        </p>
      </div>

      <div className="space-y-3 border-b border-slate-200 dark:border-slate-700 pb-4 mb-4">
        <div className="font-bold">Eksempel</div>
        <div>
          <Guesses
            rowCount={1}
            guesses={[
              {
                name: "Vadsø",
                code: "municip5607",
                direction: "SW",
                distance: 1_195_000,
              },
            ]}
            settingsData={settingsData}
            staticDisplay
          />
          <p className="mt-1.5 text-slate-600 dark:text-slate-300">
            Din første gjetning <strong className="uppercase">Vadsø</strong> er{" "}
            {formatDistance(1_195_000, settingsData.distanceUnit)} unna riktig
            kommune, som ligger sørvestover.
          </p>
        </div>
        <div>
          <Guesses
            rowCount={1}
            guesses={[
              {
                name: "Rindal",
                code: "municip5061",
                direction: "N",
                distance: 0,
              },
            ]}
            settingsData={settingsData}
            staticDisplay
          />
          <p className="mt-1.5 text-slate-600 dark:text-slate-300">
            Neste gjetning, <strong className="uppercase">Rindal</strong>, er
            riktig!
          </p>
        </div>
      </div>

      <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
        <p>
          Basert på data og idé fra{" "}
          <a
            className="underline hover:text-slate-800 dark:hover:text-slate-200"
            href="https://kommundle.no"
            target="_blank"
            rel="noopener noreferrer"
          >
            Kommundle
          </a>{" "}
          (Øyvind Solheim &amp; Sandra Bruce), inspirert av{" "}
          <a
            className="underline hover:text-slate-800 dark:hover:text-slate-200"
            href="https://worldle.teuteuf.fr"
            target="_blank"
            rel="noopener noreferrer"
          >
            Worldle
          </a>
          .
        </p>
        <p>
          Geografiske midtpunkt fra R-pakken csmaps, slagord fra Wikipedia, og
          valgresultater fra stortingsvalget 2025.
        </p>
      </div>
    </Modal>
  );
}
