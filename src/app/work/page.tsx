import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container, Em, Label, Rule } from "@/components/primitives";
import { StackFilter } from "@/components/work/stack-filter";
import { WorkRow } from "@/components/work/work-row";
import { projects } from "@/data/projects";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Every system I have shipped for hospitals, universities and NGOs — a clinical training logbook for AIIMS Patna, event registration and QR entry for a university fest, membership software for an NGO. Filterable by stack.",
  alternates: { canonical: "/work" },
  /*
    Metadata merges *shallowly* in Next 16 — a nested key declared here replaces
    the root layout's whole object rather than merging into it. So `type`,
    `siteName` and `locale` are repeated: omitting them would silently drop them
    from this page's OG card.
  */
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${site.url}/work`,
    siteName: site.name,
    title: `Work — ${site.name}`,
    description:
      "Role-based systems built for hospitals, universities and NGOs. The complete index, filterable by stack.",
  },
};

/**
 * Every distinct stack entry across the index, deduped and sorted.
 *
 * Derived rather than listed, so adding a technology to a project in
 * `@/data/projects` adds its chip here with no second edit — and a chip can
 * never advertise a filter that matches nothing.
 */
const stackOptions = [
  ...new Set(projects.flatMap((project) => project.stack)),
].sort((a, b) => a.localeCompare(b));

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ stack?: string }>;
}) {
  const { stack } = await searchParams;

  /*
    A repeated `?stack=a&stack=b` arrives as an array at runtime whatever the
    declared type says, so this is a guard and not a formality: fall back to
    showing everything rather than throwing on `.toLowerCase`.
  */
  const filter = typeof stack === "string" ? stack.trim().toLowerCase() : "";

  const matches = filter
    ? projects.filter((project) =>
        project.stack.some((entry) => entry.toLowerCase() === filter),
      )
    : projects;

  /*
    Only ever echo a filter the data itself knows about. An arbitrary query
    string has no business being reflected back into the page, even escaped.
  */
  const matchedOption = stackOptions.find(
    (option) => option.toLowerCase() === filter,
  );

  return (
    <>
      {/* ── HEADER ─────────────────────────────────────────────────────────
          Same asymmetry as the home hero — text in columns 1–9, with 10–12
          left empty on purpose rather than centring the whole thing. */}
      <section className="pt-20 pb-14 sm:pt-28 sm:pb-16">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <Label className="animate-rise">Complete index</Label>

              {/* One word in the serif italic. Never two. */}
              <h1
                className="mt-6 text-display-l text-balance text-ink animate-rise"
                style={{ animationDelay: "80ms" }}
              >
                Hospitals, universities and NGOs, and the systems that keep
                their <Em>records</Em> straight.
              </h1>

              <p
                className="mt-8 max-w-xl text-lede text-ink-muted animate-rise"
                style={{ animationDelay: "160ms" }}
              >
                Each one has a hierarchy in it — someone submits, someone
                reviews, someone signs off. Filter by stack below.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <Rule />
      </Container>

      {/* ── INDEX ──────────────────────────────────────────────────────────
          The filter is a row of links, so the index is navigable with
          JavaScript off and shareable as a URL. */}
      <section className="pt-10 pb-(--spacing-section) sm:pt-12">
        <Container>
          <StackFilter options={stackOptions} active={filter} />

          <p className="mt-8 font-mono text-tag uppercase text-ink-faint">
            {matches.length} {matches.length === 1 ? "project" : "projects"}
            {matchedOption ? (
              <>
                {/* Glued to the count so a wrap cannot orphan the dot. */}
                <span aria-hidden className="mx-1.5 text-rule-strong">
                  ·
                </span>
                {matchedOption}
              </>
            ) : null}
          </p>

          {matches.length > 0 ? (
            /* A top hairline to close the list, matching each row's own
               bottom border — rules and space, never a card. */
            <ul className="mt-4 border-t border-rule">
              {matches.map((project, i) => (
                <WorkRow key={project.slug} project={project} index={i + 1} />
              ))}
            </ul>
          ) : (
            <div className="mt-4 border-t border-rule pt-10">
              <p className="max-w-(--container-prose) text-sm leading-relaxed text-ink-muted">
                Nothing in the index was built with that. The filters are
                generated from the projects themselves, so this is a stack I
                have not shipped anything in yet.
              </p>

              <Link
                href="/work"
                className="group mt-8 inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
              >
                <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                  Show all projects
                </span>
                <ArrowRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
