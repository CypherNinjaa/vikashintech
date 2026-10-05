import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ArrowDownToLine } from "lucide-react";

import { Container, Label, TagList } from "@/components/primitives";
import {
  type Experience,
  education,
  leadership,
  workExperience,
} from "@/data/experience";
import { projects } from "@/data/projects";
import { site, socialList } from "@/data/site";
import { stack } from "@/data/stack";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "BCA student at Amity University Patna and sole developer of a 45-model clinical training system for the Department of Emergency Medicine at AIIMS Patna. Experience, selected projects, stack and education — and a version that prints cleanly.",
  alternates: { canonical: "/resume" },
  /*
    Metadata merges *shallowly* in Next 16 — a nested key declared here replaces
    the root layout's whole object rather than merging into it. So `type`,
    `siteName` and `locale` are repeated: omitting them would silently drop them
    from this page's OG card.
  */
  openGraph: {
    type: "profile",
    locale: "en_IN",
    url: `${site.url}/resume`,
    siteName: site.name,
    title: `Resume — ${site.name}`,
    description:
      "Experience, selected projects, stack and education. One page on screen, one or two on paper.",
  },
};

/* ───────────────────────────────────────────────────────────────────────────
   PRINT

   `globals.css` owns the print rules: light colours forced, `[data-print-hide]`
   removed, and every link's href appended after it. This page only has to
   decide *what* prints, which it does three ways:

     1. `data-print-hide` on screen-only chrome — the Download button, and the
        live mailto:/tel: links (see `contactItems` below).
     2. `print:` overrides where a screen measurement is wrong on paper: the
        display headline, the section rhythm, the 68ch prose measure. These are
        deliberately only ever applied against *unprefixed* utilities, never
        against an `sm:` one — the print viewport is ~700px, so `sm:` is still
        live there and which of the two wins would come down to variant order.
     3. `break-inside-avoid` on every row, so a role and its highlights are
        never split across a page boundary.

   Entrance animations are left off this page on purpose: it is the source a
   PDF gets rendered from, and a headless print can catch `animate-rise` at
   `opacity: 0`.
   ─────────────────────────────────────────────────────────────────────────── */

type ContactItem = {
  id: string;
  text: string;
  href?: string;
  /**
   * The href says nothing the text does not — `mailto:a@b.com` under
   * "a@b.com". The print block appends every href, so these render twice: a
   * live link on screen, plain text on paper.
   */
  hrefEchoesText?: boolean;
};

const contactItems: readonly ContactItem[] = [
  {
    id: "email",
    text: site.email,
    href: `mailto:${site.email}`,
    hrefEchoesText: true,
  },
  {
    id: "phone",
    text: site.phone,
    href: `tel:${site.phone.replace(/\s/g, "")}`,
    hrefEchoesText: true,
  },
  { id: "location", text: site.location.label },
  // Socials read as "GitHub" on screen and "GitHub (https://…)" on paper,
  // which is exactly what each medium needs. No print twin.
  ...socialList.map((social) => ({
    id: social.label,
    text: social.label,
    href: social.url,
  })),
];

/**
 * Four. A resume lists the work that earns a conversation, not the index —
 * /work carries everything, and `projects` is already in priority order.
 */
const selectedProjects = projects.slice(0, 4);

const linkClass =
  "underline decoration-rule-strong underline-offset-[3px] transition-colors hover:text-ink hover:decoration-accent";

/* ───────────────────────────────────────────────────────────────────────────
   Local building blocks. One section rhythm and one row shape, defined once,
   so the document keeps a single beat down the page and in print.
   ─────────────────────────────────────────────────────────────────────────── */

function Block({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "py-7 print:py-4 lg:grid lg:grid-cols-12 lg:gap-8",
        className,
      )}
    >
      {/* Mono heading, same as the group labels on /about — a document's
          section rule rather than a marketing page's headline. It hangs in
          the left margin from lg, the same marginalia the `Section` primitive
          sets elsewhere on the site, and stacks above the content below that.
          The print viewport is well under lg, so paper always gets the
          stacked form. */}
      <header className="lg:col-span-2">
        <Label as="h2" className="print:break-after-avoid">
          {title}
        </Label>
      </header>

      <div className="mt-4 print:mt-3 lg:col-span-10 lg:mt-0">{children}</div>
    </section>
  );
}

function ExperienceRow({ entry }: { entry: Experience }) {
  return (
    <li className="border-b border-rule py-4 first:pt-0 last:border-b-0 last:pb-0 print:break-inside-avoid">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
        {/* The date column hangs only where there is room for it to hang; on a
            phone it sits above the role. `w-40` is the shared gutter every
            section below uses — wide enough that the longest value in any of
            them ("2025 — present", "Shipped with once") stays on one line, so
            the whole document keeps a single left edge. */}
        <span className="font-mono text-tag text-ink-faint sm:w-40 sm:shrink-0">
          {entry.period}
        </span>

        {/* 68ch keeps the measure readable at 2560px. On paper the page is
            narrower than the cap, so it is dropped rather than wasting a
            third of the sheet. */}
        <div className="min-w-0 max-w-(--container-prose) flex-1 print:max-w-none">
          {/* Sans, against the global serif default for h1–h3 — the role is
              scanned, not read. */}
          <h3 className="font-sans text-base font-medium text-ink">
            {entry.role}
          </h3>

          <p className="mt-1 font-mono text-tag text-ink-faint">
            {entry.org}
            {entry.dept ? ` · ${entry.dept}` : null}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {entry.summary}
          </p>

          {entry.highlights ? (
            <ul className="mt-2 space-y-1">
              {entry.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex gap-2.5 text-sm leading-relaxed text-ink-muted"
                >
                  {/* A hairline for a bullet. This design separates with
                      rules, so it marks with them too. */}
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
  );
}

export default function ResumePage() {
  return (
    <Container as="article" className="divide-y divide-rule">
      {/* ── MASTHEAD ───────────────────────────────────────────────────────
          No italic word here. On every other page the headline is a sentence
          and earns one; here the h1 is a name, and a name does not take
          emphasis on one of its halves. */}
      <header className="pt-16 pb-7 print:pt-0 print:pb-4">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-display-l text-ink print:text-display-m">
              {site.name}
            </h1>

            <p className="mt-2 font-mono text-tag uppercase text-ink-muted">
              {site.role}
            </p>
          </div>

          <a
            data-print-hide
            href="/resume.pdf"
            className="inline-flex shrink-0 items-center gap-2 self-start transition-colors border border-rule-strong px-4 py-2 font-mono text-tag uppercase text-ink hover:bg-paper-sunk sm:self-auto"
          >
            <ArrowDownToLine
              aria-hidden
              strokeWidth={1.5}
              className="size-3.5"
            />
            Download PDF
          </a>
        </div>

        <ul className="mt-5 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-tag text-ink-muted">
          {contactItems.map((item, i) => (
            <li key={item.id} className="flex items-baseline gap-2">
              {item.href ? (
                item.hrefEchoesText ? (
                  <>
                    <a data-print-hide href={item.href} className={linkClass}>
                      {item.text}
                    </a>
                    <span className="hidden print:inline">{item.text}</span>
                  </>
                ) : (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={linkClass}
                  >
                    {item.text}
                  </a>
                )
              ) : (
                <span>{item.text}</span>
              )}

              {/* Separator glued to the preceding item, so a wrap can never
                  leave a dot orphaned at the start of a line. */}
              {i < contactItems.length - 1 ? (
                <span aria-hidden className="text-rule-strong">
                  ·
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </header>

      {/* ── SUMMARY ────────────────────────────────────────────────────────── */}
      <Block title="Summary" className="print:break-inside-avoid">
        <p className="max-w-(--container-prose) text-sm leading-relaxed text-ink-muted print:max-w-none">
          I’m a {site.education.degree} student at {site.education.institution}{" "}
          and the software development intern in the Department of Emergency
          Medicine at AIIMS Patna, where I’m the sole developer of the PG
          residency logbook — a 45-model clinical training record system that
          replaced a paper book. Most of what I build has a hierarchy in it:
          someone submits, someone reviews, someone signs off, and modelling
          that is where the work actually is. Alongside it I take freelance
          client work end to end, from design through deployment.
        </p>
      </Block>

      {/* ── EXPERIENCE ─────────────────────────────────────────────────────── */}
      <Block title="Experience">
        <ul>
          {workExperience.map((entry) => (
            <ExperienceRow key={entry.id} entry={entry} />
          ))}
        </ul>
      </Block>

      {/* ── LEADERSHIP ─────────────────────────────────────────────────────── */}
      <Block title="Leadership">
        <ul>
          {leadership.map((entry) => (
            <ExperienceRow key={entry.id} entry={entry} />
          ))}
        </ul>
      </Block>

      {/* ── SELECTED PROJECTS ──────────────────────────────────────────────── */}
      <Block title="Selected projects">
        <ul>
          {selectedProjects.map((project) => {
            const href = project.links.live ?? project.links.repo;
            const label = project.links.live ? "Live" : "Source";

            return (
              <li
                key={project.slug}
                className="border-b border-rule py-4 first:pt-0 last:border-b-0 last:pb-0 print:break-inside-avoid"
              >
                <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="font-mono text-tag text-ink-faint sm:w-40 sm:shrink-0">
                    {project.year}
                  </span>

                  <div className="min-w-0 max-w-(--container-prose) flex-1 print:max-w-none">
                    {/* Mono and uppercased, exactly as the work index sets a
                        project name. */}
                    <h3 className="font-mono text-sm font-medium uppercase tracking-[0.08em] text-ink">
                      {project.name}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {project.thesis}
                    </p>

                    {project.client ? (
                      <p className="mt-1 font-mono text-tag text-ink-faint">
                        {project.client}
                      </p>
                    ) : null}

                    <TagList items={project.stack} className="mt-2" />

                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className={cn(
                          "mt-1.5 inline-block font-mono text-tag uppercase text-ink-muted",
                          linkClass,
                        )}
                      >
                        {label}
                      </a>
                    ) : (
                      /* Private client work still counts as work; saying so
                         is better than a row that looks like a dead link. */
                      <p className="mt-1.5 font-mono text-tag uppercase text-ink-faint">
                        Private
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Block>

      {/* ── SKILLS ─────────────────────────────────────────────────────────
          Three tiers, each labelled with what it actually claims — the tier is
          the information, so it takes the hanging column the dates use above.
          Items stay vendor-cased: `stack.ts` writes them the way their vendors
          do, and uppercasing them would undo that. */}
      <Block title="Skills">
        <dl className="space-y-3">
          {stack.map((tier) => (
            <div
              key={tier.id}
              className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6 print:break-inside-avoid"
            >
              <Label as="dt" className="sm:w-40 sm:shrink-0">
                {tier.label}
              </Label>

              <dd className="min-w-0 max-w-(--container-prose) flex-1 print:max-w-none">
                <ul className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-sm text-ink">
                  {tier.items.map((item, i) => (
                    <li key={item} className="flex items-baseline gap-2">
                      <span>{item}</span>
                      {i < tier.items.length - 1 ? (
                        <span aria-hidden className="text-rule-strong">
                          ·
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </Block>

      {/* ── EDUCATION ──────────────────────────────────────────────────────
          One line each: the result is the whole content, so it sits on the
          institution line rather than taking a paragraph of its own. */}
      <Block title="Education" className="print:break-inside-avoid">
        <ul>
          {education.map((entry) => (
            <li
              key={entry.id}
              className="flex flex-col gap-1 border-b border-rule py-3 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6 print:break-inside-avoid"
            >
              <span className="font-mono text-tag text-ink-faint sm:w-40 sm:shrink-0">
                {entry.period}
              </span>

              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-base font-medium text-ink">
                  {entry.role}
                </h3>

                <p className="mt-1 font-mono text-tag text-ink-faint">
                  {entry.org} · {entry.summary}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Block>
    </Container>
  );
}
