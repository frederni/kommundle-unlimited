# Kommundle Unlimited

An unlimited-play Norwegian municipality quiz inspired by [Kommundle](https://kommundle.no) (and [Worldle](https://worldle.teuteuf.fr)), featuring three separate quiz routes with no daily wait:

- **Kommundle** (`#/kommunevapen`) — Guess the municipality from its coat of arms (_kommunevåpen_, all 357 municipalities from the 2024 reform).
- **Slagordle** (`#/slagord`) — Guess the municipality from its slogan (_kommuneslagord_, 241 municipalities). Explicit mentions of the municipality's own name are automatically redacted with a fixed-width block (`██████`) so word length doesn't leak the answer, and revealed once the round ends.
- **Valgle** (`#/valg`) — Guess the municipality from its top 6 party results in the **2025 Norwegian parliamentary election** (_Stortingsvalget 2025_, all 357 municipalities).

## Features

- **Unlimited mode with no-repeat deck**: Shuffles all municipalities per quiz mode and persists progress & per-game statistics in `localStorage`.
- **Fixed-width slogan redaction**: Handles Norwegian characters (`æ`, `ø`, `å`), genitive `-s`, county disambiguations (`Våler (Innlandet)`), and multilingual aliases (`Oslo-Oslove`).
- **Keyboard-friendly autocomplete**: Supports searching all 357 municipalities including official Sámi/Kven/Norwegian aliases (e.g. typing `Oslo` matches `Oslo-Oslove`).
- **Dark mode & distance units**: Configurable light/dark theme, km/miles, and optional coat-of-arms modifiers (hide image / random rotation).
- **GitHub Pages ready**: Uses relative asset paths (`base: "./"`), hash routing (`#/...`), and includes `.github/workflows/deploy.yml`.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
npm run preview
```

## Deploying to GitHub Pages

1. Push this repository to GitHub (on branch `main`).
2. In your GitHub repo settings, go to **Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) will automatically run tests, build the static site, and publish `dist/` to GitHub Pages.

## Credits

Data, coat-of-arms SVGs, municipality coordinates, slogans, and 2025 election results are adapted from [Kommundle](https://kommundle.no) by Øyvind Solheim & Sandra Bruce (originally forked from Worldle by `@teuteuf`).
