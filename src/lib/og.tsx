import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { site } from "@/data/site";

/**
 * Shared renderer for every OG card on the site.
 *
 * Constraints worth knowing before editing this, all enforced by Satori rather
 * than by types:
 *   - Fonts must be ttf/otf/woff. **woff2 is rejected** — which is why this
 *     reads purpose-built files from `assets/og/` rather than reusing the
 *     woff2s in `src/fonts/`. Regenerate them with `npm run fonts:og`.
 *   - The whole bundle (markup + styles + fonts) is capped at 500KB. The three
 *     faces below total ~104KB.
 *   - **Flexbox only.** `display: grid` silently renders nothing.
 *   - Inline styles only; Tailwind classes do nothing here.
 *   - Asset paths resolve from `process.cwd()`, i.e. the project root.
 *
 * Fonts are read at module scope on purpose: they do not depend on the request,
 * so reading them once keeps these routes statically prerenderable.
 */

const FONT_DIR = join(process.cwd(), "assets", "og");

const [serif, serifItalic, mono] = await Promise.all([
  readFile(join(FONT_DIR, "newsreader-400.ttf")),
  readFile(join(FONT_DIR, "newsreader-400-italic.ttf")),
  readFile(join(FONT_DIR, "commit-mono-400.ttf")),
]);

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/**
 * Light mode only. Social embeds sit on light chrome far more often than dark,
 * and light-first is this site's actual position. Values are the resolved sRGB
 * fallbacks of the `--paper` / `--ink` / `--accent` tokens.
 */
const C = {
  paper: "#fbfaf7",
  ink: "#14110e",
  inkMuted: "#56514e",
  inkFaint: "#75726f",
  rule: "#e0ddda",
  accent: "#c44f00",
};

export type OgCard = {
  /** Mono label above the title, e.g. "CASE STUDY" or "WRITING". */
  eyebrow: string;
  /**
   * The headline, pre-broken into lines.
   *
   * Explicit rather than auto-wrapped because Satori lays every child out as a
   * flex item — a trailing italic run can never share a line with auto-wrapped
   * text, so it always fell to a line of its own. Breaking by hand keeps the
   * italic word inline, which is the whole point of it.
   */
  lines: readonly string[];
  /** Serif italic, appended inline to the LAST line. The signature move. */
  italic?: string;
  /** Mono line along the bottom, e.g. a stack list or a date. */
  meta?: string;
};

/** Rough fit: Newsreader at this size averages ~0.46em per character. */
function fontSizeFor(lines: readonly string[], italic?: string) {
  const longest = Math.max(
    ...lines.map((line, i) =>
      i === lines.length - 1 && italic
        ? line.length + italic.length + 1
        : line.length,
    ),
  );
  if (longest > 40) return 56;
  if (longest > 32) return 68;
  return 84;
}

/**
 * Break an arbitrary title into balanced lines.
 *
 * Hand-authored `lines` are better where the copy is fixed (the home card), but
 * post titles come from data and vary, so they need splitting. Greedy-fills to
 * `perLine` characters, then evens the lines out so the last one is never a
 * lonely orphan word.
 */
export function splitTitle(title: string, perLine = 30): string[] {
  const words = title.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > perLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  // Pull a word back if the final line is a single short orphan.
  if (lines.length > 1) {
    const last = lines[lines.length - 1];
    const prev = lines[lines.length - 2];
    if (last.split(" ").length === 1 && last.length <= 6) {
      const prevWords = prev.split(" ");
      const moved = prevWords.pop();
      if (moved && prevWords.length) {
        lines[lines.length - 2] = prevWords.join(" ");
        lines[lines.length - 1] = `${moved} ${last}`;
      }
    }
  }

  return lines.slice(0, 4);
}

export function renderOgCard({ eyebrow, lines, italic, meta }: OgCard) {
  const fontSize = fontSizeFor(lines, italic);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: C.paper,
          padding: "64px 72px",
          fontFamily: "Newsreader",
        }}
      >
        {/* ── Eyebrow ───────────────────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: 9999,
              backgroundColor: C.accent,
            }}
          />
          <div
            style={{
              fontFamily: "CommitMono",
              fontSize: 20,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: C.inkMuted,
            }}
          >
            {eyebrow}
          </div>
        </div>

        {/* ── Title ─────────────────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: 1040,
            fontSize,
            lineHeight: 1.1,
            letterSpacing: -2,
            color: C.ink,
          }}
        >
          {lines.map((line, i) => {
            const isLast = i === lines.length - 1;
            return (
              <div
                key={line}
                style={{ display: "flex", alignItems: "baseline" }}
              >
                <span>{line}</span>
                {isLast && italic ? (
                  <span
                    style={{
                      fontStyle: "italic",
                      marginLeft: Math.round(fontSize * 0.26),
                    }}
                  >
                    {italic}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* ── Footer ────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", width: "100%", height: 1, backgroundColor: C.rule }} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "CommitMono",
              fontSize: 22,
            }}
          >
            <div
              style={{
                display: "flex",
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.ink,
              }}
            >
              {site.name}
            </div>
            <div style={{ display: "flex", color: C.inkFaint }}>
              {meta ?? site.url.replace("https://", "")}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Newsreader", data: serif, style: "normal", weight: 400 },
        {
          name: "Newsreader",
          data: serifItalic,
          style: "italic",
          weight: 400,
        },
        { name: "CommitMono", data: mono, style: "normal", weight: 400 },
      ],
    },
  );
}
