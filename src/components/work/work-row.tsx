import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Project } from "@/data/projects";
import { cn } from "@/lib/cn";

/**
 * A work index row. Deliberately a table of contents, not a card grid — dense,
 * scannable, editorial.
 *
 * Three link states, because not all real work is publicly linkable:
 *   case study      → internal link to /work/[slug]
 *   external only   → new tab to the live site or repo
 *   no destination  → a static row (private client work still counts as work)
 */
export function WorkRow({
  project,
  index,
  className,
}: {
  project: Project;
  /** 1-based position, rendered zero-padded. */
  index: number;
  className?: string;
}) {
  const href = project.caseStudy
    ? `/work/${project.slug}`
    : (project.links.live ?? project.links.repo);

  const external = !project.caseStudy && Boolean(href);
  const interactive = Boolean(href);

  const body = (
    <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-baseline sm:gap-6">
      <span
        aria-hidden
        className="font-mono text-tag text-ink-faint sm:w-8 sm:shrink-0"
      >
        {String(index).padStart(2, "0")}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="font-mono text-sm font-medium uppercase tracking-[0.08em] text-ink">
            {/* Underline draws in from the left on hover. */}
            <span className="relative">
              {project.name}
              {interactive ? (
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 left-0 h-px w-0 bg-accent transition-[width] duration-300 ease-out group-hover:w-full"
                />
              ) : null}
            </span>
          </h3>

          {interactive ? (
            <ArrowUpRight
              aria-hidden
              strokeWidth={1.5}
              className="size-3.5 shrink-0 text-ink-faint transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
            />
          ) : (
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-ink-faint">
              Private
            </span>
          )}
        </div>

        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
          {project.thesis}
        </p>

        {project.client ? (
          <p className="mt-2 font-mono text-tag text-ink-faint">
            {project.client}
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-col gap-1.5 sm:items-end">
        <span className="font-mono text-tag text-ink-faint">{project.year}</span>
        <span className="font-mono text-tag uppercase text-ink-faint">
          {project.stack.slice(0, 3).join(" · ")}
        </span>
      </div>
    </div>
  );

  return (
    <li className={cn("group border-b border-rule", className)}>
      {project.caseStudy && href ? (
        <Link
          href={href}
          className="block py-6 transition-colors duration-200 hover:bg-paper-sunk sm:py-7"
        >
          {body}
        </Link>
      ) : external && href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="block py-6 transition-colors duration-200 hover:bg-paper-sunk sm:py-7"
        >
          {body}
        </a>
      ) : (
        <div className="py-6 sm:py-7">{body}</div>
      )}
    </li>
  );
}
