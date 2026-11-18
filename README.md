# vikashin.tech

Portfolio of **Bikash Kumar** — Full Stack Developer, Patna, India.

Next.js 16 · React 19 · Tailwind 4 · TypeScript

A single-page portfolio following the structure of
[harshitr.me](https://www.harshitr.me/): a 760px centre column with dashed side
rules, textured margins, small dense typography, and a playable mini-game.

---

## Running it

```bash
npm install
npm run dev
```

| Script | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | production build |
| `npm run fonts:subset` | rebuild the subsetted web fonts |
| `npm run fonts:og` | rebuild the OG-card fonts |

### Environment

`GITHUB_TOKEN` — **optional**. GitHub's contribution calendar exists only on
the GraphQL API, which rejects unauthenticated requests. Without a token the
GitHub section degrades to real repo stats and last-push time (REST, no auth
needed) plus one line saying the calendar needs a token. No scopes required.

---

## Structure

```
src/
├── app/
│   ├── page.tsx              the whole site, one page
│   ├── layout.tsx            header, backdrop, rail, ⌘K
│   ├── globals.css           every design token
│   └── opengraph-image.tsx   social card
├── components/
│   ├── sections/             profile, about, contact, projects,
│   │                         experience, tech-stack, github, closing
│   ├── game/                 penalty-game.tsx — canvas mini-game
│   ├── primitives/           Column, SectionBand, Chip, Badge, Card…
│   ├── layout/               header, footer, backdrop, rail, clock, counter
│   ├── command/              ⌘K palette
│   ├── theme/                provider + circular-wipe toggle
│   ├── live/                 GitHub repo activity
│   └── icons/                brand marks (lucide dropped them)
├── data/                     site, projects, experience, stack
└── lib/                      cn, og, github, contributions, theme-wipe
```

---

## Notes for future me

- **`cn()` is extended, not plain `twMerge`.** tailwind-merge classifies custom
  font-size tokens (`text-chip`, `text-section`…) as *colours* and silently
  drops them when a real colour is in the same call. `src/lib/cn.ts` registers
  them — keep that list in sync with the `--text-*` entries in `globals.css`.
- **Tailwind's `dark:` variant is rebound to the class** in `globals.css`.
  By default it follows `prefers-color-scheme`, which would ignore the theme
  the visitor actually chose.
- **lucide-react has no brand icons.** GitHub / LinkedIn / X are inline SVG in
  `src/components/icons/brands.tsx`.
- **OG cards reject woff2.** `assets/og/` holds purpose-built TTFs with the
  macOS `ltag` table stripped — Satori throws `ReferenceError: ltagTable is not
  defined` on fonts carrying it.
- **Never `setState` in an effect, never touch a ref during render** — the
  React Compiler lint rules fail the build. See `local-time.tsx`,
  `view-counter.tsx` and `penalty-game.tsx` for the patterns that satisfy them.
- `CONVENTIONS.md` is the binding style guide. `roadmap.md` records status and
  why the first build was replaced.
