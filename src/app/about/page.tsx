import type { Metadata } from "next";

import { Container, Em, Label, Prose, Rule, Section } from "@/components/primitives";
import { education, leadership, workExperience } from "@/data/experience";
import { site } from "@/data/site";
import { stack } from "@/data/stack";

export const metadata: Metadata = {
  title: "About",
  description:
    "BCA student in Patna and sole developer on a 45-model clinical training system for the Department of Emergency Medicine at AIIMS Patna. Experience, stack, and what I am working on now.",
  alternates: { canonical: "/about" },
  /*
    Metadata merges *shallowly* in Next 16 — a nested key declared here replaces
    the root layout's whole object rather than merging into it. So `type`,
    `siteName` and `locale` are repeated: omitting them would silently drop them
    from this page's OG card.
  */
  openGraph: {
    type: "profile",
    locale: "en_IN",
    url: `${site.url}/about`,
    siteName: site.name,
    title: `About — ${site.name}`,
    description:
      "Role-based systems for institutions that still run on paper. Experience, stack, and what I am working on now.",
  },
};

/**
 * Placeholder for the /now block. Deliberately a local const rather than
 * `src/data/now.ts` — it is not real content yet, and putting it in the data
 * layer would dress it up as though it were.
 */
const nowPlaceholder = [
  {
    label: "Learning",
    detail:
      "Distributed systems — how they fail, and what retries and queues actually cost.",
  },
  { label: "Reading", detail: "Systems papers, mostly." },
  { label: "Building", detail: "The case studies for the work above." },
] as const;

/**
 * Group labels live here rather than in the data layer: they are presentation,
 * and the data module exports the three arrays already narrowed by `kind`.
 *
 * Work first, education last — a reader scanning for employment should never
 * have to step over a Class X result to find it.
 */
const experienceGroups = [
  { kind: "work", label: "Work", entries: workExperience },
  { kind: "leadership", label: "Leadership", entries: leadership },
  { kind: "education", label: "Education", entries: education },
] as const;

export default function AboutPage() {
  return (
    <>
      {/* ── OPENING ────────────────────────────────────────────────────────
          Same asymmetry as the home hero — text in columns 1–9, with 10–12
          left empty on purpose rather than centring the whole thing. */}
      <section className="pt-20 pb-16 sm:pt-28 sm:pb-20">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <Label className="animate-rise">
                {site.name} · {site.location.label}
              </Label>

              {/* One word in the serif italic. Never two. */}
              <h1
                className="mt-6 text-display-l text-balance text-ink animate-rise"
                style={{ animationDelay: "80ms" }}
              >
                The interface is the easy part. The hard part is what happens
                when the <Em>signer</Em> is on leave.
              </h1>

              <Prose
                className="mt-8 animate-rise"
                 
              >
                <p>
                  I’m a BCA student at {site.education.institution}, and the
                  software development intern in the Department of Emergency
                  Medicine at AIIMS Patna. I’m the only developer on its PG
                  residency logbook — the record that decides whether three
                  years of a resident’s training get signed off. It used to be a
                  paper book.
                </p>

                <p>
                  Nearly everything I’ve built has a hierarchy in it. A student
                  submits, a faculty member reviews, a head of department signs.
                  Hospitals, universities and NGOs all run on that shape, and
                  the shape is where the work actually is. Drawing the screens
                  takes an afternoon. Deciding who may read a half-finished case
                  log, what a faculty member can still change after signing it,
                  and who is allowed to sign when the person who normally signs
                  is on leave — that takes weeks, and getting it wrong is the
                  difference between software people use and software they keep
                  a paper backup of.
                </p>

                <p>
                  So most of my time goes into the data model rather than the
                  interface: PostgreSQL and Prisma underneath, TypeScript and
                  Next.js on top, Clerk for auth because writing my own session
                  handling over a hospital’s records is not a risk worth taking.
                  I deploy to Railway and Vercel. I would rather have one system
                  an institution depends on than five that demo well.
                </p>
              </Prose>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <Rule />
      </Container>

      {/* ── EXPERIENCE ─────────────────────────────────────────────────────
          A timeline, not a CV table: hairline-ruled rows, dates hanging in a
          mono column, and work / leadership / education as separate blocks so
          a reader scanning for employment never steps over a Class X result. */}
      <Section index="01" label="Experience">
        <div className="space-y-12 sm:space-y-14">
          {experienceGroups.map((group) => (
            <div key={group.kind}>
              <Label as="h2">{group.label}</Label>

              <ul className="mt-5">
                {group.entries.map((entry) => (
                  <li
                    key={entry.id}
                    className="border-b border-rule py-6 sm:py-7"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
                      {/* The date column only hangs where there is room for
                          it to hang; on a phone it sits above the role. */}
                      <span className="font-mono text-tag text-ink-faint sm:w-28 sm:shrink-0">
                        {entry.period}
                      </span>

                      <div className="min-w-0 flex-1">
                        {/* Sans, against the global serif default for h1–h3 —
                            the role is scanned, not read. */}
                        <h3 className="font-sans text-base font-medium text-ink">
                          {entry.role}
                        </h3>

                        <p className="mt-1.5 font-mono text-tag text-ink-faint">
                          {entry.org}
                          {entry.dept ? ` · ${entry.dept}` : null}
                        </p>

                        <p className="mt-3 max-w-(--container-prose) text-sm leading-relaxed text-ink-muted">
                          {entry.summary}
                        </p>

                        {entry.highlights ? (
                          <ul className="mt-3 space-y-1.5">
                            {entry.highlights.map((highlight) => (
                              <li
                                key={highlight}
                                className="flex max-w-(--container-prose) gap-3 text-sm leading-relaxed text-ink-muted"
                              >
                                {/* A hairline for a bullet. This design
                                    separates with rules, so it marks with
                                    them too. */}
                                <span
                                  aria-hidden
                                  className="mt-[0.7em] h-px w-2.5 shrink-0 bg-rule-strong"
                                />
                                <span className="min-w-0">{highlight}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Container>
        <Rule />
      </Container>

      {/* ── STACK ──────────────────────────────────────────────────────────
          Three tiers, each labelled with what it actually claims. Flat lists
          inside a tier: the tier is the grouping that carries information, and
          a wrapping mono list is the one layout that holds from 360px to
          2560px without a breakpoint doing the work. */}
      <Section index="02" label="Stack">
        <div className="space-y-10 sm:space-y-12">
          {stack.map((tier) => (
            <div
              key={tier.id}
              className="border-b border-rule pb-9 last:border-b-0 last:pb-0"
            >
              <Label as="h2">{tier.label}</Label>

              <p className="mt-3 max-w-(--container-prose) text-sm leading-relaxed text-ink-muted">
                {tier.blurb}
              </p>

              <ul className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-2 font-mono text-sm text-ink">
                {tier.items.map((item, i) => (
                  <li key={item} className="flex items-baseline gap-3">
                    <span>{item}</span>
                    {/* Separator glued to the preceding name, so a wrap can
                        never leave a dot orphaned at the start of a line. */}
                    {i < tier.items.length - 1 ? (
                      <span aria-hidden className="text-rule-strong">
                        ·
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Container>
        <Rule />
      </Container>

      {/* ── NOW ────────────────────────────────────────────────────────────── */}
      <Section index="03" label="Now">
        <div className="max-w-(--container-prose)">
          <p className="text-sm leading-relaxed text-ink-muted">
            Where my attention is at the moment.
          </p>

          {/*
            TODO(bikash): this one is yours to write, and worth dating — a /now
            block that is a year stale is worse than no /now block at all.
            Three lines is the right length: what you are learning, what you
            are reading, what you are building. Everything below is placeholder
            and should not be read as a claim.
          */}
          <dl className="mt-6 space-y-5">
            {nowPlaceholder.map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6"
              >
                <Label as="dt" className="sm:w-28 sm:shrink-0">
                  {item.label}
                </Label>
                <dd className="text-sm leading-relaxed text-ink-muted sm:flex-1">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
    </>
  );
}
