# DESIGN.md — vikashintech (Design Engineer Edition)

Synthesized from **Emil Kowalski's Design Engineering & Apple Fluid Interfaces skills**, **Nexvyn (`nexvyn.dev`)**, and top minimalist developer portfolios.

## Layout & Proportion
- Single human-scale editorial column (`max-w-[680px]`, centered with generous vertical rhythm), zero heavy top navigation bar.
- Floating top-right 3-control utility cluster: Layout density toggle, synthesized Web Audio click sound toggle, and 3-theme orb switcher (`Light Paper`, `Carbon Dark`, `Blueprint Ink`).

## Typography
- **Primary UI & Prose:** `Switzer Variable` (self-hosted `.woff2`), optical tight tracking on headings (`-0.025em`), comfortable `16px / 1.62` conversational body (`max-w-[65ch]`).
- **Margin Whispers & Section Accents:** `Caveat` (`next/font/google`) used sparingly for handwritten margin annotations and understated lowercase section headings (`projects`, `artifacts`, `notes`).
- **Tabular Telemetry & Code:** `IBM Plex Mono` (`font-variant-numeric: tabular-nums`) for commit odometers, timestamps, and `/md`.

## Motion & Craft Rules (Emil Kowalski + Apple WWDC)
- **Press feedback:** `transform: scale(0.97)` on `:active` (`160ms cubic-bezier(0.23, 1, 0.32, 1)`).
- **Zero animation on keyboard-initiated UI:** `⌘K` opens and closes instantaneously (`0ms`).
- **Never `scale(0)`:** Enter from `scale(0.95–0.97)` + `opacity: 0` (and `filter: blur(2px)` on inline text state swaps).
- **Strong custom curves:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
- **Touch-safe hover:** Hover lifts strictly gated inside `@media (hover: hover) and (pointer: fine)`.
- **Explicit transitions only:** Never `transition: all`.
- **Choreographed wave entrance:** Non-uniform shrinking stagger (`0ms`, `60ms`, `110ms`, `145ms`), never blocks interaction, collapsed cleanly under `prefers-reduced-motion: reduce`.
