import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { MunicipalityInput } from "./MunicipalityInput";

interface HarnessProps {
  guessedCodes?: ReadonlySet<string>;
  onSubmit?: (value: string) => void;
}

function InputHarness({
  guessedCodes = new Set<string>(),
  onSubmit = () => {},
}: HarnessProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value);
      }}
    >
      <MunicipalityInput
        inputRef={inputRef}
        value={value}
        onChange={setValue}
        guessedCodes={guessedCodes}
      />
      <button type="submit">Gjett</button>
    </form>
  );
}

describe("MunicipalityInput", () => {
  it("ranks multilingual alias match Guovdageaidnu-Kautokeino first when typing Kautokeino", async () => {
    const user = userEvent.setup();
    render(<InputHarness />);

    const input = screen.getByRole("combobox", {
      name: "Skriv inn kommunenavn",
    });
    await user.type(input, "Kautokeino");

    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("Guovdageaidnu-Kautokeino");
  });

  it("submits the surrounding form immediately when pressing Enter on an exact alias like Oslo", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();
    render(<InputHarness onSubmit={handleSubmit} />);

    const input = screen.getByRole("combobox", {
      name: "Skriv inn kommunenavn",
    });
    await user.type(input, "Oslo{Enter}");

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith("Oslo");
  });

  it("updates aria-activedescendant with ArrowDown/ArrowUp and fills highlighted partial match on Enter", async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();
    render(<InputHarness onSubmit={handleSubmit} />);

    const input = screen.getByRole("combobox", {
      name: "Skriv inn kommunenavn",
    });
    await user.type(input, "Berg");

    const options = screen.getAllByRole("option");
    expect(options.length).toBeGreaterThanOrEqual(2);
    const firstOption = options[0];
    const secondOption = options[1];
    if (firstOption === undefined || secondOption === undefined) {
      throw new Error("Expected at least two suggestion options.");
    }

    expect(input).toHaveAttribute("aria-activedescendant", firstOption.id);
    expect(firstOption).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-activedescendant", secondOption.id);
    expect(secondOption).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowUp}");
    expect(input).toHaveAttribute("aria-activedescendant", firstOption.id);
    expect(firstOption).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{ArrowDown}{Enter}");
    expect(handleSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue(secondOption.textContent ?? "");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("filters out already-guessed municipality codes from suggestions", async () => {
    const user = userEvent.setup();
    render(<InputHarness guessedCodes={new Set(["municip4601"])} />);

    const input = screen.getByRole("combobox", {
      name: "Skriv inn kommunenavn",
    });
    await user.type(input, "Berg");

    const optionTexts = screen
      .getAllByRole("option")
      .map((option) => option.textContent);
    expect(optionTexts).not.toContain("Bergen");
    expect(optionTexts).toContain("Kongsberg");
  });
});
