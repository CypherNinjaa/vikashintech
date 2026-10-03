# Portfolio — Build Roadmap

**Owner:** Vikash
**Started:** 2026-10-03
**Direction:** Editorial Minimal · dual-mode (light-first, dark-perfected)
**Stack:** Next.js 15 (App Router) · Tailwind 4 · Motion · MDX · Vercel

---

## 0. The thesis

Most developer portfolios in 2026 look identical: `neutral-950` background, Inter + Instrument Serif + JetBrains Mono, a grid of project cards, a fade-up on scroll. Your inspiration (`harshitr.me`) is a well-executed example of exactly that house style — I read its source: Vite + React, dark-locked, that precise font trio, three animations (`fade-up`, `scanline`, `theme-reveal`).

It's good. It is also the baseline, not the ceiling.

This build keeps the three things that style gets genuinely right:

- **Restraint.** Almost no color. Information density over decoration.
- **Mono as metadata.** Monospace for labels, tech tags, dates, coordinates — it reads *engineer* without a single gimmick.
- **The theme wipe.** A circular `clip-path` reveal from the cursor is a real delight. We keep it and do it better (View Transitions API).

And then departs on five axes where the house style is weak:

| Axis | House style | This build |
|---|---|---|
| Typography | Inter / Instrument Serif / JetBrains Mono (ubiquitous) | Newsreader / Geist Sans / Commit Mono — editorial, distinctive, still free |
| Color mode | Dark-locked | Light-first *paper* mode, dark mode equally considered |
| Grid | Centered single column | Asymmetric editorial grid, deliberate column breaks |
| Project depth | Card → external link | Card → **full case study**: problem, architecture, tradeoffs, outcome |
| Proof of life | Static snapshot | Live GitHub / listening / coding data, cached |

The bar: **a hiring manager should be able to tell you're senior from the work pages alone, and an engineer should want to read your blog.**

---

## 1. Design system

### 1.1 Typography

Three voices in deliberate tension — that tension *is* the design.

| Role | Face | Why | Usage |
|---|---|---|---|
| **Display** | **Newsreader** (variable, has italic + optical size axis) | Editorial serif built for screens. Carries 76px without feeling like a wedding invite. Its italic is genuinely beautiful — that's the accent. | Hero lines, section titles, pull quotes, case-study headlines |
| **Body / UI** | **Geist Sans** (variable) | A half-step off Inter — slightly more character, tighter spacing, ships natively with Next. | Paragraphs, nav, buttons, everything structural |
| **Mono** | **Commit Mono** (variable, OFL) | Distinctive without shouting. "Smart kerning" makes small caps labels crisp. *Zero-config fallback: Geist Mono.* | Labels, tech tags, dates, numbers, code, coordinates |

**The signature move:** every hero/section headline is Newsreader **roman**, with exactly one word set in Newsreader **italic**. One italic word per headline. Never two. That single tonal shift does more work than any animation.

```
I build systems
that feel
inevitable.          ← "inevitable" in italic
```

**Type scale** — fluid via `clamp()`, 4px baseline grid.

| Token | Size | Face | Tracking | Use |
|---|---|---|---|---|
| `display-xl` | `clamp(2.75rem, 8vw, 5.25rem)` | Newsreader 400 | `-0.03em` | Hero |
| `display-l` | `clamp(2rem, 5vw, 3.25rem)` | Newsreader 400 | `-0.02em` | Section / case title |
| `display-m` | `1.75rem` | Newsreader 400 | `-0.015em` | Card title, post title |
| `body-l` | `1.125rem` / 1.65 | Geist 400 | `0` | Lede paragraphs |
| `body` | `1rem` / 1.7 | Geist 400 | `0` | Prose |
| `body-s` | `0.875rem` / 1.6 | Geist 400 | `0` | Captions, meta |
| `label` | `0.6875rem` | Commit Mono 500 | `0.14em` uppercase | `01 ── SELECTED WORK` |
| `tag` | `0.75rem` | Commit Mono 400 | `0.04em` | `TS · NEXT · POSTGRES` |

**Prose measure:** `68ch` max for reading, `1120px` for layout. Never wider.

### 1.2 Color

OKLCH throughout (Tailwind 4 native) so both modes are perceptually matched rather than eyeballed.

```css
/* LIGHT — "paper". Warm, not white. This is the default. */
--bg          oklch(0.985 0.004 85)   /* #FBFAF7 warm paper */
--bg-raised   oklch(1.000 0.000 0)    /* pure white, for cards */
--ink         oklch(0.180 0.008 60)   /* #1A1815 near-black, warm */
--ink-muted   oklch(0.520 0.008 60)   /* secondary text */
--ink-faint   oklch(0.700 0.006 60)   /* tertiary, meta */
--rule        oklch(0.900 0.005 70)   /* hairlines */

/* DARK — near-black, warm-neutral. NOT blue-tinted slate. */
--bg          oklch(0.145 0.004 60)   /* #0D0C0B */
--bg-raised   oklch(0.195 0.005 60)
--ink         oklch(0.955 0.004 85)
--ink-muted   oklch(0.680 0.006 70)
--ink-faint   oklch(0.480 0.006 70)
--rule        oklch(0.270 0.006 60)

/* ACCENT — one hue, both modes */
--accent      oklch(0.700 0.185 48)   /* Ember — warm signal orange */
--accent-soft oklch(0.700 0.185 48 / 0.12)
```

**Accent discipline — the rule that keeps it minimal:** Ember appears in exactly five places and nowhere else.

1. The availability status dot (with a slow `pulse`)
2. Link underline, on hover only
3. Focus rings
4. The active item in ⌘K
5. `::selection` background

No accent-filled buttons. No accent headings. No gradient. If it's tempting to add a sixth use, don't.

**Alternates** if Ember isn't you — swap one token, everything else holds:
`Oxblood oklch(0.52 0.17 25)` · `Signal Lime oklch(0.85 0.21 120)` · `Ink Teal oklch(0.62 0.11 195)`

### 1.3 Grid & space

- 12 columns, `1120px` max, `24px` gutter mobile → `32px` desktop
- **Asymmetric by default.** Hero text sits columns 2–8, leaving column 9–12 empty as deliberate negative space. Section labels live in column 1, hanging outside the text block (editorial marginalia).
- Space scale: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 192`
- Section rhythm: `96px` mobile → `160px` desktop. Generous. Whitespace is the primary material.
- **Hairline rules** (`1px --rule`) separate sections and list rows. No cards with shadows — rules and space do the work.

### 1.4 Motion

Three named motions. Everything on the site is one of these three or it doesn't ship.

| Name | Spec | Where |
|---|---|---|
| `rise` | `y: 16 → 0`, `opacity: 0 → 1`, `700ms`, `cubic-bezier(0.16, 1, 0.3, 1)`, stagger `60ms` | Scroll reveals |
| `wipe` | `clip-path: circle(0 → 150vmax)` at cursor, `650ms` | Theme toggle |
| `settle` | `scale: 0.98 → 1`, `opacity`, `200ms` | ⌘K open, hover states |

- Everything wrapped in `prefers-reduced-motion: reduce` → opacity-only, 0ms transforms.
- **Hard rule:** no parallax on text. No scroll-jacking. The page must be readable at any scroll speed.

---

## 2. Information architecture

```
/                       Hero · Selected Work (3–4) · About précis · Writing (3 latest) · Contact
/work                   Full project index — dense editorial list, filterable by stack
/work/[slug]            CASE STUDY (the centerpiece)
/about                  Long-form narrative · experience timeline · stack · /now
/writing                Post index, grouped by year
/writing/[slug]         Post — Shiki highlighting, TOC, reading time
/resume                 Web resume + PDF download
                        ⌘K palette overlays everything
```

### 2.1 Case study template — the differentiator

A project card that links to GitHub is a link list. This is what reads senior:

1. **Masthead** — name, one-line thesis, year, role, stack tags, live/repo links
2. **The problem** — 2–3 paragraphs. What was broken, who it hurt, why existing options failed.
3. **Architecture** — a hand-authored SVG diagram (not a screenshot). Components, data flow, boundaries.
4. **Key decisions** — 3–5 entries, each: *Decision → Alternatives considered → Why this → What it cost.* This section is the single highest-signal thing on your whole site.
5. **Hard parts** — the actual engineering. Race condition you fixed, query you optimized, abstraction you got wrong twice.
6. **Outcome** — numbers. Users, latency, p99, bundle size, cost. Any real number beats adjectives.
7. **Retrospective** — what you'd do differently. Reads as confidence, never weakness.

### 2.2 Work index row

Dense, scannable, editorial — a table of contents, not a card grid.

```
01   KAIROS                                        2026    TS · NEXT · POSTGRES   ↗
     Realtime scheduling that survives 10k concurrent edits
─────────────────────────────────────────────────────────────────────────────────────
02   LUMEN                                         2025    GO · REDIS · GRPC      ↗
     Edge cache layer cutting p99 from 340ms to 28ms
─────────────────────────────────────────────────────────────────────────────────────
```

Hover: row background lifts to `--bg-raised`, title underline draws in Ember left→right, `↗` nudges 2px up-right.

---

## 3. Build phases

Each phase ends in something viewable. No phase depends on a later one.

### Phase 1 — Foundation

**Goal:** a deployed skeleton with the design system real and switchable.

- `create-next-app` — TS, App Router, Tailwind 4, ESLint, Prettier
- Tailwind 4 `@theme` tokens: every value from §1.2–1.3 as a CSS custom property
- Fonts: `next/font` for Newsreader (Google) + Geist (npm `geist`); self-host Commit Mono as 2 `woff2` (variable + italic), `display: swap`, preloaded
- Theme provider: `next-themes`, `class` strategy, no flash on load (inline script in `<head>`)
- **`wipe` transition:** View Transitions API with `clip-path` circle keyframed from click coordinates (`--theme-x` / `--theme-y` set on `:root`), graceful no-op where unsupported
- Layout primitives: `<Section>`, `<Container>`, `<Rule>`, `<Label>`, `<Prose>`
- Header (logotype · nav · ⌘K hint · theme toggle), footer (links, local time in your tz, build commit SHA)
- Deploy to Vercel on push

**Done when:** empty styled page, theme toggle wipes correctly from cursor in both directions, zero FOUC, Lighthouse 100 on an empty page.

### Phase 2 — Core pages

**Goal:** the site reads as complete even with no case studies yet.

- **Hero:** `display-xl` headline w/ single italic word · one-line subhead · availability dot · locale/year meta · asymmetric placement
- **Selected Work:** 3–4 rows in §2.2 format, sourced from a typed `projects.ts`
- **About précis** on home + full `/about`: narrative, experience timeline (hairline-ruled, mono dates), stack grouped by *what I reach for first / know well / have shipped with*, `/now` block
- **Contact:** email (obfuscated), socials, a real sentence about what you want to hear about
- `/work` index with stack filter (URL-synced via `searchParams`)
- `rise` scroll reveals via `IntersectionObserver` + Motion

**Done when:** every nav link resolves, mobile 360px → desktop 2560px clean, real content in place.

### Phase 3 — Case studies

**Goal:** the centerpiece. Ship **two** done properly before a third.

- MDX via `next-mdx-remote` or `@next/mdx`; frontmatter → typed Zod schema
- Full §2.1 template as composable MDX components: `<Masthead>`, `<Decision>`, `<Architecture>`, `<Metric>`, `<Retro>`
- Hand-authored SVG architecture diagrams, themed via `currentColor` so they work in both modes
- Prev/next project navigation at the foot
- Per-project dynamic OG image (`ImageResponse`) — name, thesis, stack, in the site's own typography

**Done when:** two case studies read end-to-end as something you'd send a hiring manager unprompted.

### Phase 4 — Writing

**Goal:** a reason to come back.

- MDX pipeline, `/writing` index grouped by year
- **Shiki** syntax highlighting, dual theme (light/dark), via `rehype-pretty-code`
- Reading time, published + updated dates, tags
- Sticky TOC on desktop with scroll-spy; heading anchor links
- RSS (`/feed.xml`) + JSON Feed
- Per-post OG images
- `<Callout>`, `<Aside>`, `<CodeCompare>` MDX components
- Seed with **two** posts — ideally one deep technical piece extracted from a case study

**Done when:** a post is genuinely pleasant to read at 60–75ch, code is legible in both modes, RSS validates.

### Phase 5 — Signature interactions

**Goal:** the things people remember.

- **⌘K palette** (`cmdk`): fuzzy search across pages, projects, posts; actions (toggle theme, copy email, open GitHub/resume); keyboard-complete; recents in `localStorage`; `/` opens too
- **Live data** — Next route handlers, cached (`revalidate: 3600`), every one with a static fallback so nothing ever shows a broken state:
  - GitHub contribution graph + latest commit (GraphQL API)
  - Now playing / last played (Spotify refresh-token flow)
  - Coding hours this week (WakaTime) — optional
- **Scroll motion**, three deliberate moments only:
  1. Hero headline reveals line-by-line on load (`rise`, staggered)
  2. Work rows stagger in as the section enters
  3. Case-study architecture diagram draws its connector paths once, on first view
- Thin scroll-progress rule, `2px`, Ember, top edge, case studies + posts only

**Done when:** ⌘K is faster than clicking; live widgets degrade silently; motion still feels calm at the fourth visit.

### Phase 6 — Polish

**Goal:** the pass most portfolios skip. This is where "best" is actually decided.

- **A11y:** full keyboard pass, visible Ember focus rings everywhere, skip-link, correct landmarks, verified heading order, ⌘K focus trap + `aria-live`, AA contrast in both modes (run the numbers, don't guess), reduced-motion verified
- **Perf budget:** LCP < 1.2s, CLS < 0.01, INP < 100ms, JS < 110kb gzip on `/`. Image pipeline via `next/image` + AVIF. Font preload + `size-adjust` fallback metrics.
- **SEO:** per-route metadata, canonicals, `sitemap.ts`, `robots.ts`, JSON-LD (`Person`, `BlogPosting`, `SoftwareSourceCode`)
- **Detail polish:** custom `::selection`, styled scrollbar, `404` + `error` in the site's voice, favicon set + `manifest.json`, print stylesheet for `/resume`
- Cross-browser: Safari (check `clip-path` wipe + View Transitions fallback), Firefox, Chrome, iOS Safari
- Vercel Analytics + Speed Insights

**Done when:** Lighthouse ≥ 98 across all four categories on every route, axe-core zero violations.

### Phase 7 — Ship

- Domain + DNS (see §5), HTTPS, `www` → apex redirect
- `/resume` web view + generated PDF
- OG card verified in Twitter/X, LinkedIn, Slack, iMessage, Discord previews
- `README.md` — this site is itself a portfolio piece; the README is read
- Plausible or Vercel Analytics, privacy-respecting
- Post-launch: one new post or case study per month

---

## 4. File structure

```
vikashintech/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # fonts, theme provider, header/footer
│   │   ├── page.tsx                   # home
│   │   ├── globals.css                # @theme tokens, base, wipe keyframes
│   │   ├── work/
│   │   │   ├── page.tsx               # index + filter
│   │   │   └── [slug]/
│   │   │       ├── page.tsx
│   │   │       └── opengraph-image.tsx
│   │   ├── writing/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/
│   │   │       ├── page.tsx
│   │   │       └── opengraph-image.tsx
│   │   ├── about/page.tsx
│   │   ├── resume/page.tsx
│   │   ├── api/
│   │   │   ├── github/route.ts
│   │   │   └── spotify/route.ts
│   │   ├── feed.xml/route.ts
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   ├── components/
│   │   ├── primitives/                # Section, Container, Rule, Label, Prose
│   │   ├── layout/                    # Header, Footer, Nav, ThemeToggle
│   │   ├── home/                      # Hero, SelectedWork, AboutPrecis
│   │   ├── work/                      # WorkRow, StackFilter, Masthead, Decision,
│   │   │                              #   Architecture, Metric, Retro
│   │   ├── writing/                   # PostCard, TOC, ReadingTime, Callout
│   │   ├── command/                   # CommandPalette + items
│   │   └── live/                      # ContributionGraph, NowPlaying
│   ├── content/
│   │   ├── work/*.mdx
│   │   └── writing/*.mdx
│   ├── data/
│   │   ├── projects.ts                # typed, source of truth for cards
│   │   ├── experience.ts
│   │   ├── stack.ts
│   │   └── site.ts                    # name, urls, socials, meta
│   ├── lib/
│   │   ├── mdx.ts  content.ts  theme-wipe.ts  reading-time.ts  cn.ts
│   └── styles/fonts.ts
├── public/
│   ├── fonts/CommitMono-*.woff2
│   ├── resume.pdf
│   └── og/
├── roadmap.md
└── README.md
```

---

## 5. Decisions still open

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | Domain | `vikash.tech` · `vikashin.tech` · `vikash.dev` · `vikash.me` | `.dev` if free — it's HSTS-preloaded and reads engineer. Buy whichever is clean and short. |
| 2 | Accent hue | Ember · Oxblood · Signal Lime · Ink Teal | **Ember.** Warm, uncommon, works in both modes. Decide by seeing it in Phase 1. |
| 3 | Default mode | Light · Dark · System | **System**, with *light* as the fallback — light-first is the actual differentiator. |
| 4 | Commit Mono | Self-host · use Geist Mono | Self-host. Two files, and it's the most distinctive of the three faces. |
| 5 | Headline copy | — | Needs your voice. See §6. |

---

## 6. Content I need from you

The build is unblocked — Phase 1 and the whole design system need none of this. But Phase 2 onward needs your actual substance. In rough priority order:

**Identity**
1. Full name as it should appear, and how you'd describe yourself in **four words or fewer** (e.g. "full-stack engineer", "backend + distributed systems").
2. City / timezone. Are you **open to work** right now, or quietly employed? (Changes the hero's status line and the whole tone of `/contact`.)
3. Links: GitHub, LinkedIn, X/Twitter, email. Plus GitHub username — needed for the live contribution graph.

**The work** — this matters most
4. **3–5 projects**, best first. For each: name, one-line description, stack, live URL, repo URL, and roughly when.
5. Of those, which **two** deserve a full case study? Pick the ones where you made real architectural decisions you can defend — not necessarily the prettiest.
6. For each case-study project: what was actually hard? Any numbers at all — users, latency, scale, cost, uptime? Numbers are the single biggest credibility multiplier on the site.

**You**
7. Experience: roles, companies, dates, one line each. Plus education if you want it shown. Student / fresher / N years in?
8. Stack, honestly split three ways: *reach for first* · *know well* · *have shipped with once*.
9. What are you into **right now** — learning, building, reading? (Powers `/now`, and it's what makes a portfolio feel alive.)

**Voice**
10. In one or two sentences, in your own words: what do you actually want to be building? I'll shape the hero headline and copy from your phrasing, not generic portfolio-speak. (The current `I build systems that feel inevitable.` is a placeholder — yours should sound like you.)
11. Two blog post ideas — things you could write 800 words on without research.

**Assets**
12. A photo you'd use (optional — the design works without one). Resume PDF if you have one. Any existing domain.

---

## 7. Success criteria

The site is done when all of these are true:

- [ ] An engineer reads a case study to the end
- [ ] A recruiter can find your stack, availability, and contact in under 10 seconds
- [ ] It looks deliberate in **both** light and dark — not "dark site with a light mode bolted on"
- [ ] Lighthouse ≥ 98 on all four categories, every route
- [ ] Zero axe-core violations; fully keyboard-operable
- [ ] Nothing on it looks like a template
- [ ] You'd send the link unprompted

---

*Phase 1 begins once the fonts and accent are confirmed. Everything above is reviewable and changeable — push back on any of it.*
