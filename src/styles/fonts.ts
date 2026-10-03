import { Newsreader } from "next/font/google";
import localFont from "next/font/local";
import { GeistSans } from "geist/font/sans";

/**
 * Three voices, in deliberate tension — that tension is the design.
 *
 *   display  Newsreader    editorial serif. Carries 76px without preciousness.
 *                          Its italic is the single accent of the whole system.
 *   sans     Geist         body + UI. A half-step off Inter.
 *   mono     Commit Mono   labels, tags, dates, numbers, code.
 *
 * Deliberately NOT Inter / Instrument Serif / JetBrains Mono — that trio is on
 * several thousand developer portfolios and reads as a template on sight.
 *
 * Note the variable names: these are the *raw font* vars. globals.css maps them
 * onto the semantic `--font-display / --font-sans / --font-mono` theme keys, so
 * they must not share names or the mapping becomes self-referential.
 */

export const fontDisplay = Newsreader({
  subsets: ["latin"],
  /**
   * Pinned to 400, normal + italic — NOT the variable font.
   *
   * The variable build (with the `opsz` axis) weighs 272KB across both styles
   * for a face this design only ever sets at one weight. Static instances are
   * ~55KB for the pair. Optical sizing is a genuine loss at 76px, but not a
   * 215KB one.
   */
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const fontSans = GeistSans; // → --font-geist-sans

/**
 * Subsetted to the 104 glyphs this design actually sets in mono — labels, tags,
 * dates, numbers, coordinates, inline code. 94KB of full latin became 20KB.
 * Regenerate with `npm run fonts:subset` after upgrading @fontsource/commit-mono.
 */
export const fontMono = localFont({
  src: [
    {
      path: "../fonts/commit-mono-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/commit-mono-500.woff2",
      weight: "500",
      style: "normal",
    },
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
