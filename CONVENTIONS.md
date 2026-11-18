# Conventions

Read this before writing any component. The design system is built — compose
it, don't invent new tokens.

> **This replaced an earlier editorial design system.** If you find code using
> `text-ink`, `bg-paper`, `border-rule`, `text-display-*`, `text-lede`,
> `text-tag` or `text-label`, it is stale — those tokens no longer exist and
> Tailwind silently drops unknown utilities, so it will fail *visually* without
> failing the build.

## The design

A single-page portfolio following the structure of harshitr.me: a **760px
centre column with dashed side rules**, textured margins, and small, dense
typography. Dark by default; light is a supported alternative.

## Hard rules

1. **Never hardcode a colour.** Semantic utilities only:
   `bg-bg` `bg-card` `bg-chip` `bg-raised`
   `text-text` `text-muted` `text-faint`
   `border-line` `border-line-strong` `border-soft`
   `text-accent` `bg-accent-soft` · `text-live` `text-featured`
   No `#hex`, no `oklch()` in components, no `text-gray-500`.

2. **Type is small and dense.** Section headings are **24px** (`text-section`),
   not display type. The name is 38px (`text-name`). Chips are 10.5px
   (`text-chip`). Sizes: `text-name text-section text-card text-chip text-meta
   text-badge`.

3. **Three faces by role.**
   - `font-serif` (Instrument Serif) — the name and section headings only.
     Applied automatically to `h1`/`h2`.
   - default (Geist) — body, UI, card titles.
   - `font-mono` (Commit Mono) — chips, badges, labels, dates, the clock.
     **Only 400 and 500 exist** — never `font-bold` on mono.

4. **Cards are rounded and have shadows.** `rounded-xl border border-line
   bg-card shadow-sm`, lifting on hover. This is the opposite of the previous
   system; it matches the reference.

5. **Motion:** `animate-rise` (reveal), `animate-pulse-dot` (status dots),
   `animate-float` (margin decorations), the theme wipe, and the `stagger`
   utility. Nothing else.

6. **Framing — this one matters.** Bikash is a **Full Stack Developer**. He is
   not "an AIIMS intern", and no employer is named anywhere except as one entry
   among several in the Experience section. Page titles, headings, OG cards and
   JSON-LD say the role and nothing else.

## Primitives — compose these

From `@/components/primitives`:

| Export | Use |
|---|---|
| `<Column>` | The 760px dashed-border centre column. |
| `<SectionBand id title aside>` | Section heading in a ruled band. |
| `<Pad>` | Body padding matching the band. |
| `<Chip>` | Mono tech tag, 10.5px. |
| `<Badge tone="live\|featured\|neutral" dot>` | LIVE / FEATURED / Private. |
| `<Card>` | Rounded, bordered, hover-lift. |
| `<Label>` | Mono uppercase micro-label. |
| `<Rule />` · `<StatusDot />` | Hairline · pulsing status dot. |

Use `cn()` from `@/lib/cn`. **Keep its font-size token list in sync with the
`--text-*` entries in `globals.css`** — tailwind-merge classifies unknown
`text-*` tokens as colours and silently drops them otherwise.

## Data

Everything comes from `@/data/*` — `site`, `navigation`, `sections`,
`projects`, `experience`, `stack`. Never hardcode a name, URL, email or handle.

## Next.js 16.3.8 — verified against `node_modules/next/dist/docs/`

- **`params` / `searchParams` are Promises** — in pages, route handlers, and
  `opengraph-image.tsx`.
- **`fetch` is NOT cached by default.** Pass
  `{ cache: "force-cache", next: { revalidate, tags } }` explicitly.
- **Cache Components are OFF.** Turning `cacheComponents: true` on makes every
  `export const revalidate` throw.
- **`ImageResponse` from `next/og`.** Flexbox only (`display: grid` silently
  fails); fonts must be **ttf/otf/woff, never woff2**; 500KB bundle cap; load
  fonts with `node:fs` at module scope from `process.cwd()`.
- **No MDX.** It was removed with the case studies; `next.config.ts` is plain.

## Accessibility

- Keyboard-operable throughout; the global `:focus-visible` ring stays.
- Decorative icons `aria-hidden`; icon-only buttons get `aria-label`.
- **Never `setState` inside an effect body** — `react-hooks/set-state-in-effect`
  fails the build. For external sources (clock, localStorage, platform
  detection) use `useSyncExternalStore`; see `local-time.tsx` and
  `view-counter.tsx`.
- **Never read or write a ref during render** — `react-hooks/refs`. Hoist
  deterministic data to module scope; see `penalty-game.tsx`.
- Theme-dependent UI renders both variants and gates with CSS (`dark:hidden`),
  never a `mounted` flag.

## Before you finish

```bash
npx eslint . && npx tsc --noEmit && npm run build
```

Prefer server components; add `"use client"` only for state, effects or events.
