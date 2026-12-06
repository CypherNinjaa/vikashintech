import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Terminal } from "lucide-react";
import { projects } from "@/lib/projects";
import { site, stackMatrix } from "@/lib/site";
import { PrintResumeButton } from "@/components/ui/PrintResumeButton";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Print-ready resume of Vikash (vikashintech) — Full-Stack Web & Mobile Developer from Patna, India.",
  openGraph: {
    title: "Resume — vikashintech",
    description:
      "Print-ready resume of Vikash (vikashintech) — Full-Stack Web & Mobile Developer.",
    url: `${site.url}/resume/`,
  },
};

export default function ResumePage() {
  return (
    <div className="editorial-shell pt-24 pb-16 sm:pt-28 sm:pb-24 print:max-w-none print:px-0 print:pt-0 print:pb-0">
      {/* Screen-only toolbar */}
      <div className="no-print mb-7 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/about"
          className="pressable inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to about</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/md"
            className="pressable inline-flex h-10 items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
          >
            <Terminal className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Markdown brief</span>
          </Link>
          <PrintResumeButton />
        </div>
      </div>

      {/* Print-ready document */}
      <article className="surface-panel rounded-[18px] p-6 sm:p-9 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
        {/* Identity & Contact */}
        <header className="border-b border-[var(--border-subtle)] pb-6 print:border-[#d1d5db]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-[26px] font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-[30px] print:text-[#0a0a0a]">
                {site.name}{" "}
                <span className="font-normal text-[var(--text-muted)] print:text-[#4b5563]">
                  · {site.brand}
                </span>
              </h1>
              <p className="mt-1.5 text-[15px] text-[var(--text-secondary)] print:text-[#374151]">
                {site.role} · {site.location.label} ({site.location.timezone})
              </p>
            </div>

            <span className="type-mono-telemetry inline-flex items-center gap-2 text-xs text-[var(--status-live)] print:text-[#15803d]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[var(--status-live)] print:bg-[#15803d]"
              />
              {site.availability.shortLabel}
            </span>
          </div>

          <div className="type-mono-telemetry mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)] print:text-[#374151]">
            <a
              href={`mailto:${site.email}`}
              className="transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent)]"
            >
              {site.email}
            </a>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent)]"
            >
              {site.domain}
            </a>
            <a
              href={site.socials.github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent)]"
            >
              github.com/CypherNinjaa
            </a>
            <a
              href={site.socials.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent)]"
            >
              linkedin.com/in/vikashintech
            </a>
            <a
              href={site.socials.x.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent)]"
            >
              x.com/vikasintech
            </a>
          </div>
        </header>

        {/* Summary */}
        <section
          aria-labelledby="resume-summary-heading"
          className="mt-7 print:mt-5"
        >
          <h2
            id="resume-summary-heading"
            className="border-b border-[var(--border-subtle)] pb-2 text-[15px] font-medium text-[var(--text-primary)] print:border-[#d1d5db] print:text-[#0a0a0a]"
          >
            Profile
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] print:text-[#374151]">
            {site.role} based in {site.location.label}. Builds encrypted Android applications, local-first web workspaces, and full-stack TypeScript products end to end. {site.availability.detail}
          </p>
        </section>

        {/* Verified Shipped Projects */}
        <section
          aria-labelledby="resume-projects-heading"
          className="mt-8 print:mt-6"
        >
          <h2
            id="resume-projects-heading"
            className="border-b border-[var(--border-subtle)] pb-2 text-[15px] font-medium text-[var(--text-primary)] print:border-[#d1d5db] print:text-[#0a0a0a]"
          >
            Selected projects
          </h2>

          <div className="mt-4 space-y-6">
            {projects.map((project) => (
              <div key={project.slug} className="print:break-inside-avoid">
                <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="text-[15.5px] font-medium text-[var(--text-primary)] print:text-[#0a0a0a]">
                      {project.name}
                    </h3>
                    <span className="type-mono-telemetry text-[11.5px] text-[var(--text-muted)] print:text-[#4b5563]">
                      {project.commitWindow} · {project.status} · {project.commitsLabel}
                    </span>
                  </div>

                  <div className="type-mono-telemetry flex flex-wrap items-center gap-3 text-xs">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[var(--accent)] hover:underline print:text-[#0055d4]"
                      >
                        <span>{project.liveDomain}</span>
                        <ArrowUpRight className="no-print h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--text-secondary)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)] print:text-[#374151]"
                    >
                      GitHub
                    </a>
                  </div>
                </div>

                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)] print:text-[#374151]">
                  {project.summary}
                </p>

                <p className="type-mono-telemetry mt-1.5 text-[11.5px] text-[var(--text-muted)] print:text-[#4b5563]">
                  Stack: {project.stack.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Stack */}
        <section
          aria-labelledby="resume-stack-heading"
          className="mt-8 print:mt-6 print:break-inside-avoid"
        >
          <h2
            id="resume-stack-heading"
            className="border-b border-[var(--border-subtle)] pb-2 text-[15px] font-medium text-[var(--text-primary)] print:border-[#d1d5db] print:text-[#0a0a0a]"
          >
            Technical stack
          </h2>

          <dl className="mt-4 space-y-3.5">
            {stackMatrix.map((row) => (
              <div key={row.id}>
                <dt className="text-sm font-medium text-[var(--text-primary)] print:text-[#0a0a0a]">
                  {row.layer}
                </dt>
                <dd className="type-mono-telemetry mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)] print:text-[#374151]">
                  {row.tools.join(" · ")}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </div>
  );
}
