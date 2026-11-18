"use client";

import { useState } from "react";
import { ArrowDown, Globe } from "lucide-react";

import { GitHubMark } from "@/components/icons/brands";
import { Badge, Card, Chip, Pad, SectionBand } from "@/components/primitives";
import { projectCategories, projects, type Project } from "@/data/projects";
import { cn } from "@/lib/cn";

/* ───────────────────────────────────────────────────────────────────────────
   Projects — the densest section on the page.

   Two independent axes of state:
     • `active`   — which category tab is selected (all / frontend / …)
     • `expanded` — featured-only (default) vs. everything

   They compose rather than override: the toggle widens the set *within* the
   current category, and switching category keeps whatever width the reader
   chose. Both only ever change from an onClick handler — nothing here runs in
   an effect, so the React Compiler lint rule stays satisfied.
   ─────────────────────────────────────────────────────────────────────────── */

type CategoryId = (typeof projectCategories)[number]["id"];

export function ProjectsSection() {
  const [active, setActive] = useState<CategoryId>("all");
  const [expanded, setExpanded] = useState(false);

  // Case-insensitive on purpose: the data is lowercase today, but a stray
  // "Fullstack" in content shouldn't silently drop a card from the grid.
  const want = active.toLowerCase();
  const inCategory = projects.filter(
    (project) => want === "all" || project.category.toLowerCase() === want,
  );
  const featuredInCategory = inCategory.filter((project) => project.featured);

  const visible = expanded ? inCategory : featuredInCategory;

  // Hide the toggle when it would be a no-op — e.g. a category where every
  // project is already featured, or one with no projects at all.
  const canToggle = inCategory.length > featuredInCategory.length;

  // Two different silences, two different sentences. Claiming "no projects"
  // while three sit behind the toggle would be a lie.
  const emptyMessage =
    inCategory.length === 0
      ? "No projects in this category yet."
      : "Nothing featured here — view all to see the rest.";

  return (
    // Labelled so the section is a navigable landmark; the visible <h2> lives
    // inside SectionBand, which owns the `#projects` scroll anchor.
    <section aria-label="Projects">
      <SectionBand
        id="projects"
        title="Projects"
        aside={
          // SectionBand's aside slot is a non-wrapping flex row, so the pills
          // get their own wrapping row — four of them are ~295px, which is
          // uncomfortably close to the content width at 360px.
          <div className="flex flex-wrap items-center gap-2">
            {projectCategories.map((category) => {
              const isActive = category.id === active;
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActive(category.id)}
                  className={cn(
                    "rounded-full border px-2.5 py-1",
                    "font-mono text-badge uppercase tracking-[0.08em]",
                    "transition-colors duration-200",
                    isActive
                      ? // Inverted fill, as on the reference: the active tab is
                        // the single highest-contrast thing in the band.
                        "border-line bg-text text-bg"
                      : "border-line text-muted hover:text-text",
                  )}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        }
      />

      <Pad>
        <div id="projects-grid">
          {visible.length === 0 ? (
            <p className="text-sm text-muted">{emptyMessage}</p>
          ) : (
            // Keyed by the current view so the stagger replays whenever the
            // reader changes filter — otherwise React reuses the card nodes and
            // the sequence only ever animates once, on first paint.
            <div
              key={`${active}-${expanded ? "all" : "featured"}`}
              className="stagger grid gap-4 sm:grid-cols-2"
            >
              {visible.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          )}
        </div>

        {canToggle ? (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="projects-grid"
              onClick={() => setExpanded((open) => !open)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border border-line bg-card",
                "px-4 py-2 font-mono text-badge uppercase tracking-[0.12em] text-muted",
                "transition-colors duration-200 hover:border-soft hover:text-text",
              )}
            >
              {expanded ? "Show Less" : "View All Projects"}
              {/* Down = more appears below, up = it folds away. The arrow never
                  points out of the page, because this navigates nowhere. */}
              <ArrowDown
                aria-hidden
                strokeWidth={1.5}
                className={cn(
                  "size-3.5 transition-transform duration-300",
                  expanded && "rotate-180",
                )}
              />
            </button>
          </div>
        ) : null}
      </Pad>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Card — badges, title + year, description, the full stack, then links.

   The whole stack is shown, never truncated: the density is the information.
   ─────────────────────────────────────────────────────────────────────────── */

function ProjectCard({ project }: { project: Project }) {
  const { live, repo } = project.links;
  const hasLinks = Boolean(live ?? repo);

  return (
    <Card as="article">
      <div className="flex flex-col gap-3">
        {project.live || project.featured ? (
          <div className="flex items-center gap-2">
            {project.live ? (
              <Badge tone="live" dot>
                LIVE
              </Badge>
            ) : null}
            {project.featured ? (
              <Badge tone="featured" className="ml-auto">
                FEATURED
              </Badge>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-card font-medium text-text">{project.name}</h3>
          <span className="shrink-0 font-mono text-meta text-faint">
            {project.year}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-muted">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <Chip key={tech}>{tech}</Chip>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-end gap-2">
        {hasLinks ? (
          <>
            {live ? (
              <a
                href={live}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${project.name} live site`}
                // p-1 keeps the 16px glyph inside a 24px pointer target.
                className="rounded p-1 text-faint transition-colors duration-200 hover:text-text"
              >
                <Globe aria-hidden strokeWidth={1.5} className="size-4" />
              </a>
            ) : null}
            {repo ? (
              <a
                href={repo}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${project.name} source code on GitHub`}
                className="rounded p-1 text-faint transition-colors duration-200 hover:text-text"
              >
                <GitHubMark className="size-4" />
              </a>
            ) : null}
          </>
        ) : (
          <Badge>Private</Badge>
        )}
      </div>
    </Card>
  );
}
