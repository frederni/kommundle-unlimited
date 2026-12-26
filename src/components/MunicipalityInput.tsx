import type React from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  findMunicipalityByName,
  searchMunicipalities,
} from "../domain/municipalities";

interface MunicipalityInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
  guessedCodes: ReadonlySet<string>;
  allowedCodes?: ReadonlySet<string>;
}

export function MunicipalityInput({
  inputRef,
  value,
  onChange,
  guessedCodes,
  allowedCodes,
}: MunicipalityInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const suggestions = useMemo(
    () => searchMunicipalities(value, guessedCodes, 40, allowedCodes),
    [value, guessedCodes, allowedCodes],
  );

  const safeActiveIndex =
    suggestions.length > 0 ? Math.min(activeIndex, suggestions.length - 1) : 0;
  const showList = isOpen && suggestions.length > 0;
  const activeSuggestion = showList ? suggestions[safeActiveIndex] : undefined;
  const activeOptionId =
    activeSuggestion !== undefined
      ? `${listboxId}-option-${activeSuggestion.code}`
      : undefined;

  useEffect(() => {
    if (value !== undefined) {
      setActiveIndex(0);
    }
  }, [value]);

  useEffect(() => {
    if (!showList) return;
    const activeOption = listRef.current?.children[safeActiveIndex];
    if (activeOption instanceof HTMLElement) {
      activeOption.scrollIntoView?.({ block: "nearest" });
    }
  }, [safeActiveIndex, showList]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSelect = (name: string) => {
    onChange(name);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showList) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + suggestions.length) % suggestions.length,
      );
    } else if (e.key === "Enter") {
      const exactMatch = findMunicipalityByName(value);
      const isAllowed =
        exactMatch !== undefined &&
        !guessedCodes.has(exactMatch.code) &&
        (allowedCodes === undefined || allowedCodes.has(exactMatch.code));
      if (isAllowed) {
        setIsOpen(false);
        return;
      }

      const selected = suggestions[safeActiveIndex];
      if (selected !== undefined) {
        e.preventDefault();
        handleSelect(selected.name);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative flex-auto">
      {showList && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          className="absolute bottom-full mb-1 w-full max-h-56 overflow-y-auto border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg z-30 divide-y divide-slate-200 dark:divide-slate-800"
        >
          {suggestions.map((municipality, index) => (
            <div
              key={municipality.code}
              id={`${listboxId}-option-${municipality.code}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === safeActiveIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(municipality.name);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              className={`px-3 py-2 text-sm cursor-pointer uppercase tracking-wide ${
                index === safeActiveIndex
                  ? "bg-green-600 text-white font-semibold"
                  : "text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {municipality.name}
            </div>
          ))}
        </div>
      )}
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        aria-autocomplete="list"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Skriv inn kommunenavn"
        placeholder="Skriv inn kommune..."
        value={value}
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className="w-full px-3 py-2 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-200"
      />
    </div>
  );
}
