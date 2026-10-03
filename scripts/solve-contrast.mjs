#!/usr/bin/env node
/**
 * Solve OKLCH lightness values for WCAG contrast targets.
 *
 * The palette is authored in OKLCH so light and dark stay perceptually matched.
 * That makes "darken until it passes AA" a solve, not a guess — this script
 * finds the lightness that hits a target ratio at a fixed hue and chroma.
 *
 *   node scripts/solve-contrast.mjs
 */

/* ── OKLCH → sRGB ────────────────────────────────────────────────────────── */

function oklchToRgb(L, C, Hdeg) {
  const H = (Hdeg * Math.PI) / 180;
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);

  // OKLab → LMS'
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  // LMS → linear sRGB
  const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return [lr, lg, lb].map((v) => Math.min(1, Math.max(0, v)));
}

const encode = (v) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;

function oklchToHex(L, C, H) {
  const [r, g, b] = oklchToRgb(L, C, H).map((v) =>
    Math.round(encode(v) * 255),
  );
  return (
    "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")
  );
}

/* ── WCAG contrast ───────────────────────────────────────────────────────── */

function relLuminance(L, C, H) {
  const [r, g, b] = oklchToRgb(L, C, H); // already linear
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexLuminance(hex) {
  const c = hex
    .replace("#", "")
    .match(/../g)
    .map((h) => {
      const v = parseInt(h, 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

const ratio = (l1, l2) =>
  (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

/**
 * Binary-search lightness for a target contrast ratio against a fixed bg.
 * `dir` is "darken" (light mode: lower L) or "lighten" (dark mode: raise L).
 */
function solveL(targetRatio, bgHex, C, H, dir) {
  const bgLum = hexLuminance(bgHex);
  let lo = dir === "darken" ? 0 : 0.5;
  let hi = dir === "darken" ? 0.9 : 1;

  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const r = ratio(relLuminance(mid, C, H), bgLum);
    // Darkening raises contrast on a light bg; lightening raises it on dark.
    if (dir === "darken") {
      if (r > targetRatio) lo = mid;
      else hi = mid;
    } else {
      if (r > targetRatio) hi = mid;
      else lo = mid;
    }
  }
  const L = (lo + hi) / 2;
  return {
    L: Number(L.toFixed(4)),
    hex: oklchToHex(L, C, H),
    ratio: Number(ratio(relLuminance(L, C, H), bgLum).toFixed(2)),
  };
}

/* ── The actual solves ───────────────────────────────────────────────────── */

const LIGHT_BG = "#fbfaf7";
const DARK_BG = "#0b0a09";

const jobs = [
  // token,                target, bg,        C,     H,   direction
  ["light ink-faint",       4.5,  LIGHT_BG, 0.006, 60,  "darken"],
  ["dark  ink-faint",       4.5,  DARK_BG,  0.006, 70,  "lighten"],
  ["light accent (text)",   4.5,  LIGHT_BG, 0.17,  48,  "darken"],
  ["light rule-strong",     3.0,  LIGHT_BG, 0.006, 70,  "darken"],
  ["dark  rule-strong",     3.0,  DARK_BG,  0.007, 60,  "lighten"],
];

console.log("token                    target   ->  L        hex       actual");
console.log("-".repeat(66));
for (const [name, target, bg, C, H, dir] of jobs) {
  const { L, hex, ratio: r } = solveL(target, bg, C, H, dir);
  console.log(
    `${name.padEnd(24)} ${String(target).padEnd(8)} ${String(L).padEnd(8)} ${hex}  ${r}:1`,
  );
}
