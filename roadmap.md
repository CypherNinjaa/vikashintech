# Portfolio — Build Roadmap

**Owner:** Bikash Kumar · Full Stack Developer
**Domain:** vikashin.tech
**Stack:** Next.js 16.3.8 (App Router) · React 19 · Tailwind 4 · TypeScript
**Reference:** [harshitr.me](https://www.harshitr.me/)

---

## Status — 2026-10-08

The site is a **single page** closely following the reference: a 760px centre
column with dashed side rules, textured margins, and small dense typography.

| Section | State |
|---|---|
| Playable penalty mini-game banner | **Done** |
| Profile header — avatar, name, role, location, visits, ⌘K | **Done** |
| About + Developer Snapshot box | **Done** |
| Contact — GitHub / LinkedIn / Mail / Resume cards | **Done** |
| Projects — category filter, badges, tech chips, show-all | **Done** |
| Experience — work, leadership, education | **Done** |
| Tech Stack — category tabs, 37 chips | **Done** |
| GitHub Activity — contribution graph | **Done** (needs `GITHUB_TOKEN`) |
| Closing CTA + quote + footer with live clock | **Done** |
| Neon "HIRE ME" + floating margin art | **Done** |
| Right-edge section jump rail | **Done** |
| ⌘K command palette · theme toggle with circular wipe | **Done** |

**Verified:** `npm run build` clean · `npx eslint .` clean · `npx tsc --noEmit`
clean · game playable · ⌘K opens/filters/navigates · theme wipe fires · no
horizontal overflow at 390px.

---

## Course correction — 2026-10-07

The first build was wrong and was replaced. Recording why, so it isn't repeated:

1. **I never looked at the reference.** I read its CSS/JS bundle and inferred
   "restrained editorial minimal" — big serif display type, no shadows, no
   rounded cards, light-first. Seeing it rendered, it is the opposite: dense,
   dark, playful, 24px headings, rounded cards with shadows, a playable game, a
   view counter, neon margin art. **Read the bundle, saw a different site.**
2. **I over-weighted one project.** The resume lists a "Software Development
   Intern — AIIMS Patna" line, and I built the entire identity around it —
   hero, about, page title, OG card, a full case study. Bikash is a Full Stack
   Developer; AIIMS is one entry in Experience and one project card. Nothing
   above the Experience section names an employer.
3. **Removed:** case studies, the MDX pipeline, `/writing` + 2 posts + RSS,
   `/work`, `/about` and `/resume` as separate routes. All content now lives on
   one page.

---

## Open items

| # | Item | Notes |
|---|---|---|
| 1 | `GITHUB_TOKEN` | The contribution calendar is GraphQL-only and 401s without a token. Absent it, the section degrades to real repo stats + last push. Set it in Vercel to light up the graph. |
| 2 | Project thumbnails | The reference's cards carry screenshots. Ours are text-only. Add images to `public/projects/` and wire a `thumbnail` field. |
| 3 | Resume PDF | The Contact card links to `/resume`, which no longer exists as a route. Either drop `public/resume.pdf` in and point at it, or remove the card. |
| 4 | Visit counter | Counts this visitor's own visits from `localStorage` and is labelled "visits", not "views" — honest for what it measures. A true site-wide counter needs storage. |
| 5 | Lighthouse | Not yet run. |
| 6 | Deploy | Buy `vikashin.tech`, push to Vercel, point DNS. |

---

## Decisions worth keeping

- **Dark by default, light supported.** The reference is dark-locked; the
  toggle and its circular clip-path wipe were worth keeping.
- **Fonts:** Instrument Serif (matching the reference) + Geist (standing in for
  the reference's private Amiamie) + Commit Mono, subsetted to 20KB.
- **No employer in the identity layer.** See `CONVENTIONS.md` §6.
- **Honest degradation everywhere.** No fake contribution grid, no invented
  metrics, no "views" that aren't views.
