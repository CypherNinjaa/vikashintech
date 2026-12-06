import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  GitCommitHorizontal,
  XCircle,
} from "lucide-react";
import { getProjectBySlug, projects } from "@/lib/projects";
import { site } from "@/lib/site";
import { CaseStudyProgressRail } from "@/components/work/CaseStudyProgressRail";
import { ArchitectureDiagram } from "@/components/work/ArchitectureDiagram";
import { SchoolErpInteractiveCard } from "@/components/home/SchoolErpInteractiveCard";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project not found",
    };
  }

  const title = `${project.name} — Case study`;

  return {
    title,
    description: project.oneLiner,
    openGraph: {
      type: "article",
      title: `${title} — ${site.brand}`,
      description: project.oneLiner,
      url: `${site.url}/work/${project.slug}/`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${site.brand}`,
      description: project.oneLiner,
    },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const nextProject = getProjectBySlug(project.nextSlug) ?? projects[0];

  return (
    <>
      <CaseStudyProgressRail />

      <article className="editorial-shell pt-24 pb-16 sm:pt-28 sm:pb-24">
        {/* Back link */}
        <div>
          <Link
            href="/work"
            className="pressable inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All projects</span>
          </Link>
        </div>

        {/* Header */}
        <header className="mt-6">
          <div className="type-mono-telemetry flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)]">
            <span>{project.commitWindow}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--text-secondary)]">{project.status}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              {project.commitsLabel}
            </span>
          </div>

          <h1 className="mt-3 text-[28px] font-medium leading-[1.14] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[34px]">
            {project.name}
          </h1>

          <p className="mt-3 text-[16px] leading-[1.65] text-[var(--text-secondary)]">
            {project.oneLiner}
          </p>

          {/* Primary Links (liveUrl ONLY rendered when defined) */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex h-9 items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-3.5 text-sm font-medium text-[var(--accent-foreground)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
              >
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--status-live)]"
                />
                <span>{project.liveDomain ?? "Live site"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
            >
              <Code2 className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
              <span>GitHub source</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>
          </div>

          {/* Real Screenshot Hero Frame OR School ERP Interactive Card */}
          <div
            className="mt-8 overflow-hidden rounded-[20px] border border-[var(--border-subtle)] p-5 sm:p-7"
            style={{ backgroundColor: project.stageVar }}
          >
            {project.screenshot ? (
              <div className="overflow-hidden rounded-[12px] border border-black/8 bg-[var(--bg-surface)] shadow-[var(--shadow-frame)] dark:border-white/10">
                <div className="flex h-7 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" />
                    <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" />
                    <span className="h-2 w-2 rounded-full bg-[var(--border-strong)]" />
                  </div>
                  <span className="type-mono-telemetry truncate text-[10.5px] text-[var(--text-muted)]">
                    {project.liveDomain ?? project.shortName}
                  </span>
                  <span className="w-8" aria-hidden="true" />
                </div>

                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.screenshot}
                    alt={`${project.name} live interface screenshot`}
                    className="block h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            ) : (
              <SchoolErpInteractiveCard />
            )}
          </div>

          {/* Verified 3-Metric Strip */}
          <dl className="mt-8 grid grid-cols-1 gap-5 border-y border-[var(--border-subtle)] py-5 sm:grid-cols-3">
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <dt className="type-mono-telemetry text-xs text-[var(--text-muted)]">
                  {metric.label}
                </dt>
                <dd className="mt-1 text-[17px] font-medium tracking-tight text-[var(--text-primary)]">
                  {metric.value}
                </dd>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {metric.context}
                </p>
              </div>
            ))}
          </dl>

          {/* Core Stack Pills */}
          <ul
            aria-label={`${project.name} technology stack`}
            className="mt-5 flex flex-wrap gap-1.5"
          >
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="type-mono-telemetry rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-[11.5px] text-[var(--text-secondary)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </header>

        {/* #problem */}
        <section
          id="problem"
          aria-labelledby="problem-heading"
          className="mt-12 scroll-mt-20 border-t border-[var(--border-subtle)] pt-10"
        >
          <h2
            id="problem-heading"
            className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Problem &amp; constraints
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
            {project.problem.lead}
          </p>
          <p className="mt-3.5 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
            {project.summary}
          </p>

          <ul className="mt-6 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {project.problem.constraints.map((constraint) => (
              <li
                key={constraint}
                className="flex items-start gap-3 py-3.5 text-[14.5px] leading-relaxed text-[var(--text-primary)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                />
                <span>{constraint}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* #architecture */}
        <section
          id="architecture"
          aria-labelledby="architecture-heading"
          className="mt-12 scroll-mt-20 border-t border-[var(--border-subtle)] pt-10"
        >
          <h2
            id="architecture-heading"
            className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]"
          >
            System architecture
          </h2>
          <p className="mt-3.5 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
            {project.architecture.overview}
          </p>

          <div className="mt-6">
            <ArchitectureDiagram project={project} />
          </div>
        </section>

        {/* #tradeoffs */}
        <section
          id="tradeoffs"
          aria-labelledby="tradeoffs-heading"
          className="mt-12 scroll-mt-20 border-t border-[var(--border-subtle)] pt-10"
        >
          <h2
            id="tradeoffs-heading"
            className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]"
          >
            Hard engineering trade-offs
          </h2>

          <div className="mt-6 space-y-5">
            {project.tradeoffs.map((item) => (
              <div
                key={item.decision}
                className="surface-panel rounded-[16px] p-5"
              >
                <h3 className="text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                  {item.decision}
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-4 border-y border-[var(--border-subtle)] py-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[var(--text-muted)]">
                      <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="type-mono-telemetry text-xs">
                        Rejected option
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {item.rejectedOption}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[var(--status-live)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="type-mono-telemetry text-xs text-[var(--status-live)]">
                        Chosen approach
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium leading-relaxed text-[var(--text-primary)]">
                      {item.chosenApproach}
                    </p>
                  </div>
                </div>

                <p className="mt-3.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-medium text-[var(--text-primary)]">
                    Rationale:{" "}
                  </span>
                  {item.rationale}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Next project */}
        <nav
          aria-label="Next project"
          className="mt-14 border-t border-[var(--border-subtle)] pt-8"
        >
          <p className="type-mono-telemetry text-xs text-[var(--text-muted)]">
            Next project
          </p>
          <Link
            href={`/work/${nextProject.slug}`}
            className="pressable surface-panel group mt-3 flex flex-col justify-between gap-4 rounded-[16px] p-5 transition-[border-color,background-color] duration-150 sm:flex-row sm:items-center [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
          >
            <div>
              <p className="text-[17px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
                {nextProject.name}
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {nextProject.oneLiner}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[var(--accent)]">
              <span>Read case study</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </nav>
      </article>
    </>
  );
}
