# Conventions

Read this before writing any component. The design system is already built —
your job is to compose it, not to invent new tokens, colours or spacing.

## Hard rules

1. **Never hardcode a colour.** Use the semantic utilities only:
   `bg-paper` `bg-paper-raised` `bg-paper-sunk`
   `text-ink` `text-ink-muted` `text-ink-faint`
   `border-rule` `border-rule-strong` `bg-rule` `bg-rule-strong`
   `text-accent` `bg-accent` `bg-accent-wash`
   No `text-gray-500`, no `#hex`, no `oklch()` in components. All values are
   solved for WCAG AA in both modes — see the header comment in `globals.css`.

2. **Three type faces, by role.**
   - `font-display` (Newsreader serif) — headlines only. Applied automatically
     to `h1`/`h2`/`h3`.
   - default (Geist sans) — body, UI, paragraphs. No class needed.
   - `font-mono` (Commit Mono) — labels, tags, dates, numbers, coordinates,
     code. **Only 400 and 500 exist.** Never `font-bold`/`font-semibold` on
     mono; it triggers ugly synthetic bolding.

3. **The signature move: exactly ONE italic word per headline.** Use `<Em>` from
   `@/components/primitives`. One. Never two. A headline with no italic word is
   fine; a headline with two is a bug.

4. **Accent discipline.** Ember appears in exactly five places site-wide: status
   dot, link underline on hover, focus rings, active ⌘K item, text selection.
   Do not add a sixth. No accent-filled buttons, no accent headings, no
   gradients.

5. **Separate with rules and space, never shadows.** No `shadow-*`, no
   `rounded-xl` cards. Hairline `border-rule` + generous whitespace.

6. **Motion: three named animations only** — `animate-rise` (scroll reveal),
   the theme wipe (already built), and `animate-pulse-dot` (status dot only).
   Anything else does not ship. All transforms must be inert under
   `prefers-reduced-motion` (handled globally in `globals.css`).

## Primitives — compose these

From `@/components/primitives`:

| Export | Use |
|---|---|
| `<Container>` | 1120px measure + responsive padding. Everything sits in one. |
| `<Section index="01" label="Selected work">` | Vertical rhythm + hanging marginalia label. |
| `<Label>` | Mono uppercase wide-tracking label. |
| `<Rule />` | Hairline divider. |
| `<Prose>` | 68ch reading measure with full typographic styling for long text. |
| `<Em>` | The one italic word in a headline. |
| `<TagList items={[...]} />` | Mono stack chips: `TS · NEXT · POSTGRES`. |
| `<StatusDot />` | Pulsing Ember availability dot. |

Type scale utilities: `text-display-xl` `text-display-l` `text-display-m`
`text-lede` `text-label` `text-tag`.

Use `cn()` from `@/lib/cn` to merge classes. Accept an optional `className` prop
on any component that might need layout tweaks from its parent.

## Data

All identity/links come from `@/data/site` (`site`, `navigation`, `socialList`).
Projects come from `@/data/projects`. **Never hardcode a name, URL, email or
handle** — import it. The display name is "Bikash Kumar"; handles are `vikash*`
(a transliteration split, deliberate, already handled in JSON-LD).

## Next.js 16.3.8 — version-specific, verified against `node_modules/next/dist/docs/`

These differ from older Next.js. Getting them wrong causes silent failures.

- **`params` and `searchParams` are Promises.** Always:
  ```ts
  export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
  }
  ```
- **Route handlers:** `params` is a Promise too. Prefer the global
  `RouteContext<'/api/thing/[id]'>` helper (no import needed).
- **`fetch` is NOT cached by default.** Pass
  `{ cache: 'force-cache', next: { revalidate: 3600, tags: ['x'] } }` explicitly.
- **Cache Components (`"use cache"`) are OFF** in this project. So
  `export const revalidate` still works. Do **not** add `cacheComponents: true`
  without migrating — it makes `revalidate`/`dynamic`/`fetchCache` exports throw.
- **`ImageResponse` imports from `next/og`.** Flexbox only — `display: grid`
  silently fails. Fonts must be **ttf/otf/woff, never woff2**. Total OG bundle
  cap 500KB. Load font files with `node:fs` at module scope, resolved from
  `process.cwd()`. Do **not** set `runtime = 'edge'` — deprecated here.
- **MDX:** `mdx-components.tsx` goes at `src/mdx-components.tsx` (sibling of
  `app/`), exports `useMDXComponents()` taking **no arguments**. Under Turbopack,
  remark/rehype plugins must be passed as **strings** with serializable options —
  imported plugin functions are silently ignored.
- `sitemap.ts` returns `MetadataRoute.Sitemap`; `robots.ts` returns
  `MetadataRoute.Robots`. Both may be async. Both live at the root of `app/`.

## Accessibility — non-negotiable

- Every interactive element reachable and operable by keyboard.
- Focus is visible (global `:focus-visible` Ember ring — don't remove it).
- Decorative icons/elements get `aria-hidden`. Icon-only buttons get
  `aria-label`.
- Don't gate rendering on a `mounted` state for theme-dependent UI — render both
  variants and gate with CSS (`dark:hidden` / `hidden dark:block`). This avoids
  hydration mismatch and works before JS loads. See
  `components/theme/theme-toggle.tsx`.
- Avoid `setState` in an effect — the React Compiler lint rule
  (`react-hooks/set-state-in-effect`) fails the build. For external data sources
  like a clock, use `useSyncExternalStore`. See
  `components/layout/local-time.tsx`.

## Before you finish

Run both and ensure they are clean:

```bash
npx eslint .
npm run build
```

Prefer server components. Add `"use client"` only when you need state, effects,
or event handlers.
