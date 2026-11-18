import { Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";

/**
 * Matches the reference site's typographic roles:
 *
 *   display  Instrument Serif   section headings (24px) and the name (38px).
 *                               Small and dense — not editorial display type.
 *   sans     Geist              body, UI, card titles.
 *   mono     Commit Mono        chips, badges, labels, meta, the clock.
 *
 * The reference pairs Instrument Serif with a custom sans (Amiamie) and
 * JetBrains Mono. Geist stands in for Amiamie, which is not publicly
 * available; Commit Mono stands in for JetBrains Mono and is subset to 20KB.
 */

export const fontDisplay = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const fontSans = GeistSans; // → --font-geist-sans

export const fontMono = localFont({
  src: [
    { path: "../fonts/commit-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/commit-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-commit",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

export const fontVariables = [
  fontDisplay.variable,
  fontSans.variable,
  fontMono.variable,
].join(" ");
