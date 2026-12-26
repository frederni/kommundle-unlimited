import { useEffect, useMemo, useState } from "react";
import { getCoatOfArmsPath } from "../domain/municipalities";
import type { Municipality, SettingsData } from "../domain/types";

interface CoatOfArmsPromptProps {
  municipality: Municipality;
  rotationAngle: number;
  gameEnded: boolean;
  settingsData: SettingsData;
}

export function CoatOfArmsPrompt({
  municipality,
  rotationAngle,
  gameEnded,
  settingsData,
}: CoatOfArmsPromptProps) {
  const [hideImage, setHideImage] = useState(settingsData.noImageMode);
  const [rotateImage, setRotateImage] = useState(settingsData.rotationMode);

  // Reset per-round modifier overrides when moving to a new municipality or settings change
  useEffect(() => {
    if (municipality.code) {
      setHideImage(settingsData.noImageMode);
      setRotateImage(settingsData.rotationMode);
    }
  }, [municipality.code, settingsData.noImageMode, settingsData.rotationMode]);

  const imageScale = useMemo(() => {
    const normalizedAngle = 45 - (rotationAngle % 90);
    const radianAngle = (normalizedAngle * Math.PI) / 180;
    return 1 / (Math.cos(radianAngle) * Math.sqrt(2));
  }, [rotationAngle]);

  const isHidden = hideImage && !gameEnded;
  const isRotated = rotateImage && !gameEnded;

  return (
    <div className="flex flex-col items-center justify-center min-h-[14rem] py-2">
      {isHidden ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Kommunevåpenet er skjult (uten bilder-modus)
          </div>
          <button
            type="button"
            onClick={() => setHideImage(false)}
            className="px-4 py-2 border-2 border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 text-sm font-semibold uppercase transition-colors cursor-pointer"
          >
            Vis kommunevåpen
          </button>
        </div>
      ) : (
        <>
          <div className="h-48 flex items-center justify-center overflow-hidden p-2">
            <img
              key={municipality.code}
              src={getCoatOfArmsPath(municipality.code)}
              alt="Kommunevåpen som skal gjettes"
              className="max-h-44 w-auto object-contain drop-shadow-sm transition-transform duration-500 ease-out"
              style={
                isRotated
                  ? {
                      transform: `rotate(${rotationAngle}deg) scale(${imageScale})`,
                    }
                  : undefined
              }
            />
          </div>
          {isRotated && (
            <button
              type="button"
              onClick={() => setRotateImage(false)}
              className="mt-1 px-3 py-1 border border-slate-300 dark:border-slate-700 hover:border-slate-900 dark:hover:border-slate-200 text-xs font-semibold uppercase transition-colors cursor-pointer"
            >
              Rett opp bildet
            </button>
          )}
        </>
      )}
    </div>
  );
}
