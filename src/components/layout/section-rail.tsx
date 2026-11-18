"use client";

import { useEffect, useState } from "react";

import { sections } from "@/data/site";
import { cn } from "@/lib/cn";

/**
 * The right-edge section rail. Dots jump to each section; the active one fills
 * as you scroll.
 *
 * Uses IntersectionObserver rather than a scroll handler so it costs nothing
 * between section boundaries. Hidden below `xl` — there is no margin to put it
 * in on a narrow viewport, and the header nav already covers navigation.
 */
export function SectionRail() {
  const [active, setActive] = useState<string>(sections[0].id);

  useEffect(() => {
    const nodes = sections
      .map((s) => document.getElementById(s.id))
      .filter((n): n is HTMLElement => n !== null);

    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // The entry nearest the top of the viewport wins, so passing through a
        // short section does not leave the previous one highlighted.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Sections"
      className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 xl:block"
    >
      <ul className="flex flex-col gap-3">
        {sections.map((section) => {
          const isActive = active === section.id;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-label={section.label}
                aria-current={isActive ? "true" : undefined}
                className="group flex items-center justify-end gap-2"
              >
                <span
                  className={cn(
                    "font-mono text-badge uppercase tracking-[0.1em] opacity-0 transition-opacity",
                    "group-hover:opacity-100 group-focus-visible:opacity-100",
                    isActive ? "text-text" : "text-muted",
                  )}
                >
                  {section.label}
                </span>
                <span
                  className={cn(
                    "block size-1.5 rounded-full border transition-all duration-300",
                    isActive
                      ? "scale-125 border-accent bg-accent"
                      : "border-line-strong bg-transparent group-hover:border-soft",
                  )}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
