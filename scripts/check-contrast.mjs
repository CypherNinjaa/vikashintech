#!/usr/bin/env node
/**
 * Verify every text/background pair in the compiled stylesheet meets WCAG AA.
 *
 * Reads the ACTUAL build output rather than the source tokens, so it catches
 * cases where Lightning CSS resolves an oklch() differently than intended.
 *
 *   node scripts/check-contrast.mjs .verify/site.css
 */

import { readFileSync } from "node:fs";

const cssPath = process.argv[2] ?? ".verify/site.css";
const css = readFileSync(cssPath, "utf8");

function tokensIn(selector) {
  // Grab the first rule block for this selector and pull its hex custom props.
  const start = css.indexOf(selector + " {");
  if (start === -1) return {};
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  const body = css.slice(open + 1, close);

  const out = {};
  for (const m of body.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/g)) {
    out[m[1]] = m[2];
  }
  return out;
}

const relLum = (hex) => {
  const c = hex
    .replace("#", "")
    .match(/../g)
    .map((x) => {
      const v = parseInt(x, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const ratio = (a, b) => {
  const x = relLum(a);
  const y = relLum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

/** [token, minimum ratio, what it is used for] */
const CHECKS = [
  ["ink", 4.5, "body text"],
  ["ink-muted", 4.5, "secondary prose"],
  ["ink-faint", 4.5, "meta, tags, dates"],
  ["accent", 4.5, "links, status, text"],
  ["rule-strong", 3.0, "underlines, UI edges"],
];

let failures = 0;

console.log(`WCAG AA — compiled palette (${cssPath})\n`);

for (const [mode, selector] of [
  ["light", ":root"],
  ["dark", ".dark"],
]) {
  const t = tokensIn(selector);
  const bg = t["paper"];

  if (!bg) {
    console.log(`  ${mode}: could not read --paper from ${selector}`);
    failures++;
    continue;
  }

  for (const [token, need, usage] of CHECKS) {
    const fg = t[token];
    if (!fg) {
      console.log(`  MISS  ${mode.padEnd(6)} ${token} not found`);
      failures++;
      continue;
    }
    const r = ratio(fg, bg);
    const ok = r >= need;
    if (!ok) failures++;
    console.log(
      `  ${ok ? "PASS" : "FAIL"}  ${mode.padEnd(6)} ${token.padEnd(13)}` +
        ` ${r.toFixed(2).padStart(6)}:1  need ${need.toFixed(1)}   ${usage}`,
    );
  }
  console.log("");
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
