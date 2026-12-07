# Design Plan — "Daybreak" portfolio

A portfolio for a full‑stack **mobile + web** developer, designed from scratch by
studying the references in `portfolio references/` and the three videos in the
repo root. This file is the living source of truth: the concept, tokens, layout,
motion, assets and implementation status. Update the checklist at the bottom as
work lands.

> Demo identity used for now: **Kai Arden**, independent full‑stack developer
> (React Native / Swift / Kotlin / Next.js / Node / Postgres). All names, numbers,
> clients and projects are placeholder data in `src/data.js`.

---

## 1. What the references taught me

| Reference | What it does | What I take |
|---|---|---|
| `image.png` — *Mindly* | Painted hillside, rainbow silk ribbons flowing through the sky, two‑line sans headline with a pastel gradient on line 2, glass card top‑right, 4 glass feature chips along the bottom, `01 — 04` slide meter | **Iridescent ribbon** as the signature motion element (rebuilt in WebGL). Bottom chip row. A progress meter that actually means something. |
| `image copy.png` | Same scene, raw: the ribbons are the whole emotion | Ribbons must feel *silky* — many thin strands, chromatic, slow. |
| `image copy 2.png` — *Finance. Freedom. Fellows.* | Bright daylight lake scene, black pill CTA, avatar stack pill, stats inside one long frosted pill pinned to the bottom | One frosted stat bar instead of a grid of cards; avatar social proof pill. |
| `image copy 3.png` — *InspireAI* | Surreal object (person in a soap bubble) in a flower field, light thin sans headline, stats strip with icons | Surreal floating object → my iridescent **bubble** cursor/lens. Thin light headline weight. |
| `image copy 4.png` — *Stillness* | Centered serif headline over a misty forest, email pill with inset button, fireflies | Centered serif composition for the final contact scene, **email pill**, firefly particles. |
| `image copy 5.png` — *Clara* | Editorial serif + script italic, **arch window**, floating spheres and rocks, reflective water, dark footer strip with "latest project / featured in" | **Arch‑shaped image masks** for project covers. Floating spheres as small parallax props. Dark info strip. |
| `image copy 6.png` — *Velorah* | Night sky full of stars, condensed serif headline, people working on glowing laptops in a flower field | **Night** as the last chapter. Condensed serif display face. |
| `Agentix…mp4` | White airy page, painted clouds drift in from the edges, frosted **squares** float over the landscape, **ticket‑shaped** stat cards (notched sides) in lime, **giant numerals 1‑2‑3 slide horizontally** as you scroll, lime footer with landscape band | Ticket stat cards, horizontal giant‑numeral process, clouds that part on scroll, frosted floating tiles. |
| `🍂.mp4` | Golden‑hour cinemagraph — only tiny things move (sparkles, grass) | Restraint: ambient motion is *small*. Golden hour = "About" chapter. |
| `Pin on Pines…mp4` | Anime landscape loop, a planet ring arcs across the sky, grass sways | Huge faint arc in the sky (a moon ring) for the day chapter; layered parallax. |

**Common DNA:** painterly anime nature (sky, meadow, light) + quiet frosted‑glass UI +
a refined serif or a light sans + one surreal touch. Calm, not loud.

## 2. Concept — "A day in the meadow"

The page is **one day** told in four chapters. A fixed sky behind everything
re‑colors as you scroll, so the whole site *is* the time of day.

| Chapter | Time | Section(s) | Sky |
|---|---|---|---|
| 01 | **Dawn** | Hero | peach → powder blue, silk ribbons |
| 02 | **Day** | Selected work, numbers | clear bright blue → near white, clouds |
| 03 | **Dusk** | Process (1‑2‑3‑4), stack, about (golden hour) | amber → rose → violet |
| 04 | **Night** | Testimonials, contact, footer | indigo, stars, fireflies |

The Mindly‑style `01 — 04` meter in the hero becomes a **real chapter indicator**
fixed in the corner, labelled Dawn / Day / Dusk / Night. Numbering is honest
because it *is* a sequence.

Why it fits a full‑stack mobile + web developer: apps live with people all day —
morning check‑ins, daytime work, evening wind‑down, night. The copy uses this
gently ("Software that keeps you company from first light to lights out").

## 3. Tokens

### Color
| Name | Hex | Use |
|---|---|---|
| `ink` | `#18233A` | Primary text (a blue‑ink, not black) |
| `cloud` | `#FBF8F3` | Light surfaces, text on dark |
| `meadow` | `#4F6B24` | Ticket cards text, numerals (from Agentix greens) |
| `pollen` | `#C9D66B` | Ticket card fill / footer band (softer than Agentix lime) |
| `dusk` | `#E98A5B` | Golden‑hour accent, focus ring on dark |
| `night` | `#0D1838` | Night sky base |
| Iris strip | `#F7A8C8 #C3B1F5 #9EDDE6 #FFE08A #FFB38A` | Only inside the WebGL ribbons + bubble; never as flat UI color |

Sky keyframes (top → bottom gradient stops):
- Dawn `#9CC7EA → #F8D7BE`
- Day `#5FA7E3 → #DCEEFB`
- Dusk `#5B5C9E → #F2A06E`
- Night `#060D26 → #1B2A5E`

### Type
- **Display:** *Instrument Serif* (regular + italic) — condensed, editorial, the
  Velorah/Clara voice. Used big, tight (`letter-spacing:-0.02em`, `line-height:.92`).
- **Text / UI:** *Onest* (300/400/500) — clean, slightly warm grotesk; thin 300
  for large secondary lines like InspireAI.
- Scale (fluid, ~1.25 ratio): 13 / 15 / 17 / 21 / 28 / 44 / 72 / clamp(64px, 11vw, 176px).
- Sentence case everywhere. No all‑caps eyebrows, no mono labels, no arrow glyphs
  appended to button text (icons are separate SVGs inside circles, as in Mindly).

### Shape & surface
- Glass: `background: rgba(255,255,255,.14); backdrop-filter: blur(18px) saturate(140%);
  border: 1px solid rgba(255,255,255,.35)`; inner top highlight. Darker variant on night.
- Radii by hierarchy: pills `999px`, glass panels `22px`, ticket cards `18px` with
  circular notches, project covers use an **arch** (`border-radius: 50% 50% 0 0 / 30% 30% 0 0`).
- Grain: a very light SVG noise overlay over the whole page (prevents gradient banding
  and gives a painted feel).

## 4. Layout (desktop → mobile)

```
HERO (100vh, dawn)                         chapter meter (fixed, bottom-right)
┌──────────────────────────────────────────────────────────────┐
│ ◐ Kai Arden     Work  Process  About  Contact      [Let's talk]│  glass pill nav
│                                                ┌────────────┐ │
│  ● Booking projects for Feb 2027               │ Now shipping│ │  glass card
│  Software that keeps                           │ Tidal 2.0 ▸ │ │
│  you company,                                  └────────────┘ │
│  first light to lights out.     ~~~~ silk ribbons (WebGL) ~~~ │
│  I design and build mobile + web apps…                        │
│  [See selected work] (▶ 40s showreel)            🧑‍💻 on hill    │
│ ┌iOS & Android┐┌Web apps┐┌APIs & cloud┐┌Design systems┐  01 ──── 04
└──────────────────────────────────────────────────────────────┘

WORK (day) — clouds part, then a pinned "arch gallery"
  left: sticky project title / role / stack / year / result
  right: tall arch windows that scroll; active one tilts slightly

NUMBERS (day) — Agentix ticket cards
          "40+ products shipped for people who…"
   [ 6 yrs ]  ( [ 42 ]  ( [ 2.3M ]  ( [ 4.9★ ]      ← notched tickets
   logo row of stack (text wordmarks)

PROCESS (dusk) — pinned horizontal track of giant numerals
   1 Listen   2 Shape   3 Build   4 Tend   (numerals 30vw tall, meadow green)

ABOUT (golden hour) — painted portrait in arch | bio + experience timeline

KIND WORDS (night begins) — 3 quotes in glass, slow marquee

CONTACT (night) — centered serif, stars + fireflies (WebGL), email pill
FOOTER — pollen band with landscape silhouette, links, socials
```

Alignment: hero and work are **left‑aligned** (editorial), numbers/contact are
**centered** (calm, ceremonial). Max text measure 60ch.

Mobile: nav collapses to a glass pill with a menu sheet; hero headline 56px; chips
become a horizontal scroll row; arch gallery becomes a vertical stack with a sticky
caption per card; process track becomes vertical numerals; WebGL lowers DPR to 1
and strand count by half.

## 5. Motion

One orchestrated **page‑load**: sky fades from pre‑dawn → dawn, headline lines
rise out of masks (SplitText lines, 90ms stagger, `expo.out` 1.2s), ribbons sweep in
from the left, chips settle. Everything else reacts to scroll or the pointer.

| Moment | Technique |
|---|---|
| Sky re‑color by chapter | One fixed `<div>` with CSS custom props for top/bottom colors; ScrollTrigger per chapter scrubs `--sky-top/--sky-bot` |
| Silk ribbons (hero) | Three.js: ~60 thin `PlaneGeometry` strips, vertex shader bends them with layered sine + noise, fragment shader paints an iridescent hue ramp with soft alpha edges, additive blending. Pointer adds a slow swell. Scroll fades and lifts them. |
| Hero parallax | Painting scales 1.08 → 1 on load; on scroll, headline moves faster than the painting |
| Clouds parting (work intro) | Two cloud sprites slide out to left/right (scrub), Agentix‑style |
| Frosted floating tiles | Small glass squares with independent y parallax (`data-speed`) |
| Arch gallery | Pin the caption column; each arch triggers `onEnter` to swap caption with a short line‑mask transition |
| Ticket counters | Numbers count up once when visible |
| Process numerals | Pinned section, horizontal `x` tween with `ease:"none"` scrubbed; each step's text uses `containerAnimation` to fade in |
| Night | Three.js points: 1,400 stars with twinkle shader + 40 fireflies drifting; only rendered while the section is visible |
| Bubble cursor | A small iridescent ring follows the pointer with lerp; grows over links/covers ("View") — disabled on touch |
| Smooth scroll | Lenis, synced to GSAP ticker |

**Reduced motion:** Lenis off, WebGL renders one static frame, no parallax/pins
(content stacks normally), counters show final values.

## 6. Assets

All imagery is **original**, generated for this project in the same painterly
anime style (the Pinterest images are reference only, never shipped).

| File | Use |
|---|---|
| `public/images/hero-dawn.*` | Hero painting (developer on a hill at sunrise) |
| `public/images/golden-hour.*` | About portrait (arch) |
| `public/images/night-meadow.*` | Contact background |
| `public/images/work-{tidal,ledger,orbit,bloom,relay}.*` | Project covers |
| `public/images/cloud-{a,b,c}.*` | Cloud sprites on black → `mix-blend-mode: screen` |
| Fonts | Google Fonts: Instrument Serif, Onest |
| Icons | Hand‑written inline SVG (no icon font) |

> Pinterest MCP: the `@sunkimkk/pinterest-mcp` / official Pinterest MCP server is
> not connected in this environment, so pattern research used the local references,
> the videos, and web research instead. Once the MCP is connected, use it to pull
> more pins into `portfolio references/` and revisit section 1.

## 7. Tech

- **Vite** (vanilla JS, no framework — the page is mostly static content + motion)
- **GSAP 3** + ScrollTrigger + SplitText
- **Three.js** for ribbons and night sky (two small, separate renderers, paused off‑screen)
- **Lenis** smooth scroll
- Structure:
  ```
  index.html
  src/main.js          boot, Lenis, chapter sky, cursor, reveals
  src/data.js          demo content
  src/render.js        builds project/ticket/process/quote markup from data
  src/gl/ribbons.js    hero silk ribbons
  src/gl/night.js      stars + fireflies
  src/styles/*.css     tokens, base, sections
  ```

## 8. Quality floor
- Responsive 360px → 1920px; visible focus rings (`dusk` on dark, `ink` on light)
- Text contrast ≥ 4.5:1 — scrims behind text on paintings
- `prefers-reduced-motion` respected; WebGL failure falls back to the painting
- Images lazy‑loaded except hero; WebGL DPR capped at 1.75

## 9. Implementation checklist
- [x] Study references + videos, extract patterns
- [x] Write this plan
- [x] Generate original painted assets
- [x] Scaffold Vite project, tokens, fonts, base styles
- [x] Hero: painting, nav, headline, glass card, chips, chapter meter
- [x] WebGL silk ribbons
- [x] Chapter sky re‑color system
- [x] Work: clouds parting + arch gallery
- [x] Numbers: ticket cards + moon-ring arc + stack row
- [x] Process: horizontal giant numerals + drifting sunset clouds
- [x] About: arch portrait + floating matte orbs + timeline
- [x] Kind words + contact (seamless feathered night WebGL) + footer
- [x] Cursor bubble, case-study dialog, reduced motion, mobile pass
- [x] Browser review + polish (desktop 1440px & mobile 390px)
