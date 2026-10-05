import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

import {
  Container,
  Label,
  Prose,
  Rule,
  TagList,
} from "@/components/primitives";
import { MetricGrid, Metric } from "@/components/work/case-study";
import { caseStudies, getProject } from "@/data/projects";
import { site } from "@/data/site";

/**
 * Case studies are the centrepiece of this site.
 *
 * Metadata (name, thesis, stack, metrics, links) comes from `data/projects.ts`;
 * only the narrative body lives in MDX. That split means there is no frontmatter
 * to parse — which conveniently sidesteps the fact that @next/mdx does not parse
 * frontmatter, and that the plugins which would add it cannot take non-
 * serializable options under Turbopack.
 */

export function generateStaticParams() {
  return caseStudies.map((project) => ({ slug: project.slug }));
}

// Only the slugs above exist; anything else is a 404 rather than a runtime import error.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) return {};

  const title = project.name;
  const description = project.thesis;

  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url: `${site.url}/work/${slug}`,
      siteName: site.name,
      title: `${title} — ${site.name}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${site.name}`,
      description,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project || !project.caseStudy) notFound();

  const { default: Body } = await import(`@/content/work/${slug}.mdx`);

  const position = caseStudies.findIndex((p) => p.slug === slug);
  const previous = position > 0 ? caseStudies[position - 1] : null;
  const next =
    position < caseStudies.length - 1 ? caseStudies[position + 1] : null;

  return (
    <article>
      {/* ── MASTHEAD ──────────────────────────────────────────────────────── */}
      <header className="pt-16 pb-12 sm:pt-20">
        <Container>
          <Link
            href="/work"
            className="group inline-flex items-center gap-2 font-mono text-tag uppercase text-ink-faint transition-colors hover:text-ink"
          >
            <ArrowLeft
              aria-hidden
              strokeWidth={1.5}
              className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            All work
          </Link>

          <h1 className="mt-8 text-display-l text-balance text-ink">
            {project.name}
          </h1>

          <p className="mt-5 max-w-(--container-prose) text-lede text-ink-muted">
            {project.thesis}
          </p>

          <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-mono text-label uppercase text-ink-faint">
                Year
              </dt>
              <dd className="mt-1.5 font-mono text-sm text-ink">
                {project.year}
              </dd>
            </div>

            <div>
              <dt className="font-mono text-label uppercase text-ink-faint">
                Role
              </dt>
              <dd className="mt-1.5 text-sm text-ink">{project.role}</dd>
            </div>

            {project.client ? (
              <div>
                <dt className="font-mono text-label uppercase text-ink-faint">
                  For
                </dt>
                <dd className="mt-1.5 text-sm text-ink">{project.client}</dd>
              </div>
            ) : null}

            {project.links.live || project.links.repo ? (
              <div>
                <dt className="font-mono text-label uppercase text-ink-faint">
                  Links
                </dt>
                <dd className="mt-1.5 flex flex-col gap-1.5">
                  {project.links.live ? (
                    <ExternalLink href={project.links.live} label="Live site" />
                  ) : null}
                  {project.links.repo ? (
                    <ExternalLink href={project.links.repo} label="Source" />
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-8">
            <Label as="h2" className="sr-only">
              Stack
            </Label>
            <TagList items={project.stack} />
          </div>
        </Container>
      </header>

      <Container>
        <Rule />
      </Container>

      {/* ── METRICS ───────────────────────────────────────────────────────── */}
      {project.metrics?.length ? (
        <Container>
          <MetricGrid>
            {project.metrics.map((metric) => (
              <Metric
                key={metric.label}
                value={metric.value}
                label={metric.label}
              />
            ))}
          </MetricGrid>
        </Container>
      ) : null}

      {/* ── BODY ──────────────────────────────────────────────────────────── */}
      <Container>
        <div className="py-8">
          <Prose>
            <Body />
          </Prose>
        </div>
      </Container>

      {/* ── PREV / NEXT ───────────────────────────────────────────────────── */}
      <Container>
        <Rule />
        <nav
          aria-label="More case studies"
          className="grid gap-6 py-10 sm:grid-cols-2"
        >
          {previous ? (
            <Link href={`/work/${previous.slug}`} className="group">
              <span className="font-mono text-label uppercase text-ink-faint">
                Previous
              </span>
              <span className="mt-2 flex items-center gap-2 font-mono text-sm uppercase tracking-[0.08em] text-ink">
                <ArrowLeft
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 text-ink-faint transition-transform duration-200 group-hover:-translate-x-0.5"
                />
                {previous.name}
              </span>
            </Link>
          ) : (
            <span />
          )}

          {next ? (
            <Link href={`/work/${next.slug}`} className="group sm:text-right">
              <span className="font-mono text-label uppercase text-ink-faint">
                Next
              </span>
              <span className="mt-2 flex items-center gap-2 font-mono text-sm uppercase tracking-[0.08em] text-ink sm:justify-end">
                {next.name}
                <ArrowRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ) : null}
        </nav>
      </Container>
    </article>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="group inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
    >
      <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
        {label}
      </span>
      <ArrowUpRight
        aria-hidden
        strokeWidth={1.5}
        className="size-3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
