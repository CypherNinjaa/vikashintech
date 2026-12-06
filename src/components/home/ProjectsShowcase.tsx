"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ArrowUpRight,
  GitCommitHorizontal,
  Layers,
  LayoutGrid,
  List,
} from "lucide-react";
import { projects } from "@/lib/projects";
import { playClickSound } from "@/lib/sound";
import { RollingNumber } from "@/components/home/RollingNumber";
import { SchoolErpInteractiveCard } from "@/components/home/SchoolErpInteractiveCard";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

type ViewMode = "visual" | "list";

export function ProjectsShowcase({ showHeader = true }: { showHeader?: boolean }) {
  const [viewMode, setViewMode] = useState<ViewMode>("visual");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      if (viewMode !== "visual") return;

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const frames = gsap.utils.toArray<HTMLElement>("[data-parallax-frame]");
          frames.forEach((frame) => {
            const stage = frame.closest("[data-project-stage]") ?? frame;
            gsap.fromTo(
              frame,
              { yPercent: -2.5 },
              {
                yPercent: 2.5,
                ease: "none",
                scrollTrigger: {
                  trigger: stage,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              },
            );
          });
        },
      );

      return () => mm.revert();
    },
    { scope: containerRef, dependencies: [viewMode], revertOnUpdate: true },
  );

  const handleViewChange = (next: ViewMode) => {
    if (next === viewMode) return;
    playClickSound("tick");
    setViewMode(next);
  };

  return (
    <section ref={containerRef} id="projects" aria-label="Selected projects">
      {showHeader ? (
        <div className="mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Layers
              className="h-[18px] w-[18px] stroke-[1.7] text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <h2 className="font-hand text-[26px] leading-none text-[var(--text-primary)]">
              projects
            </h2>
          </div>

          <div
            role="group"
            aria-label="Project layout view"
            className="inline-flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5"
          >
            <button
              type="button"
              onClick={() => handleViewChange("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`pressable inline-flex h-7 w-7 items-center justify-center rounded-md transition-[background-color,color] duration-150 ${
                viewMode === "list"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  : "text-[var(--text-muted)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleViewChange("visual")}
              aria-label="Visual view"
              aria-pressed={viewMode === "visual"}
              className={`pressable inline-flex h-7 w-7 items-center justify-center rounded-md transition-[background-color,color] duration-150 ${
                viewMode === "visual"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  : "text-[var(--text-muted)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      {viewMode === "visual" ? (
        <div className="space-y-12">
          {projects.map((project) => (
            <article key={project.slug} className="space-y-3.5">
              {/* Top row: Title + commit window + rolling odometer */}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <Link
                    href={`/work/${project.slug}`}
                    onClick={() => playClickSound("tick")}
                    className="text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)] transition-[opacity] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
                  >
                    {project.name}
                  </Link>
                  <span className="text-[12.5px] text-[var(--text-muted)]">
                    {project.commitWindow} · {project.status}
                  </span>
                </div>

                <div className="type-mono-telemetry inline-flex items-center gap-1.5 text-[12px] text-[var(--text-muted)]">
                  <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    <RollingNumber
                      value={project.commits}
                      suffix={project.commits >= 100 ? "+" : ""}
                    />{" "}
                    commits
                  </span>
                </div>
              </div>

              {/* Lush tinted showcase stage */}
              <div
                data-project-stage
                className="overflow-hidden rounded-[20px] border border-[var(--border-subtle)] p-5 sm:p-7"
                style={{ backgroundColor: project.stageVar }}
              >
                {project.screenshot ? (
                  <Link
                    href={`/work/${project.slug}`}
                    onClick={() => playClickSound("tick")}
                    className="group block rounded-[12px]"
                  >
                    <div data-parallax-frame className="will-change-transform">
                      <div className="stage-frame-lift relative overflow-hidden rounded-[12px] border border-black/8 bg-[var(--bg-surface)] shadow-[var(--shadow-frame)] dark:border-white/10">
                        {/* Subtle browser top chrome */}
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

                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--bg-surface-subtle)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={project.screenshot}
                            alt={`${project.name} live interface screenshot`}
                            loading="lazy"
                            className="block h-full w-full object-cover object-top"
                          />

                          {/* Subtle floating badge */}
                          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--text-primary)] backdrop-blur-md">
                            {project.liveUrl ? "Open case study" : "Inspect architecture"}
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div data-parallax-frame className="will-change-transform">
                    <SchoolErpInteractiveCard />
                  </div>
                )}
              </div>

              {/* Bottom row: One-liner + quiet action links */}
              <div className="space-y-2">
                <p className="text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
                  {project.oneLiner}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px]">
                  <Link
                    href={`/work/${project.slug}`}
                    onClick={() => playClickSound("tick")}
                    className="pressable inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-[opacity] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-70"
                  >
                    Read deep dive
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playClickSound("tick")}
                      className="pressable inline-flex items-center gap-0.5 text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
                    >
                      Live
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playClickSound("tick")}
                    className="pressable inline-flex items-center gap-0.5 text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
                  >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Compact hairline list mode with fine-pointer sibling dimming */
        <ul className="group/list divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {projects.map((project) => (
            <li
              key={project.slug}
              className="transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/list:opacity-45 [@media(hover:hover)_and_(pointer:fine)]:hover:!opacity-100"
            >
              <Link
                href={`/work/${project.slug}`}
                onClick={() => playClickSound("tick")}
                className="pressable flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
              >
                <div className="flex min-w-0 items-baseline gap-2.5">
                  <span className="truncate text-[15px] font-medium text-[var(--text-primary)]">
                    {project.name}
                  </span>
                  <span className="hidden truncate text-[12.5px] text-[var(--text-muted)] sm:inline">
                    {project.platform}
                  </span>
                </div>

                <div className="type-mono-telemetry flex shrink-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-[12px] text-[var(--text-muted)]">
                  <span>{project.commitWindow}</span>
                  <span className="text-[var(--border-strong)]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[var(--text-secondary)]">{project.status}</span>
                  <span className="text-[var(--border-strong)]" aria-hidden="true">
                    ·
                  </span>
                  <span>{project.commitsLabel}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
