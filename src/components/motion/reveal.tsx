"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * Reveals its children once, when they first scroll into view.
 *
 * Uses IntersectionObserver rather than a scroll listener, and disconnects
 * after the first intersection — this is a reveal, not a scroll-linked effect,
 * so it should stop costing anything the moment it has fired.
 *
 * Three deliberate motion moments exist on this site and this powers one of
 * them. It is not a general-purpose animation wrapper; adding it everywhere
 * would make the page feel like a template.
 *
 * Accessibility: the `rise` keyframes are redefined to opacity-only under
 * `prefers-reduced-motion` in globals.css, so no transform runs there. Content
 * is always in the DOM and readable — the initial `opacity-0` is paired with a
 * `motion-reduce:opacity-100` escape so a reduced-motion user whose
 * IntersectionObserver never fires can still read the page.
 */
export function Reveal({
  children,
  /** Stagger index when revealing a single element. ×60ms, capped. */
  index = 0,
  /**
   * Stagger the grandchildren instead of animating this wrapper — for a list,
   * where wrapping each row in its own Reveal would nest a <ul> inside an <li>.
   */
  stagger = false,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  index?: number;
  stagger?: boolean;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Already past the fold on load (deep link, refresh mid-page) — show at once.
    if (node.getBoundingClientRect().top < window.innerHeight) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      // Fire a little before the element is fully visible.
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const revealed = stagger
    ? "stagger-children"
    : "animate-rise";

  return (
    <Tag
      // The union of element types makes a single generic ref awkward; the cast
      // is confined to this one line.
      ref={ref as React.Ref<never>}
      className={cn(
        shown ? revealed : "opacity-0 motion-reduce:opacity-100",
        className,
      )}
      style={
        shown && !stagger
          ? { animationDelay: `${Math.min(index, 6) * 60}ms` }
          : undefined
      }
    >
      {children}
    </Tag>
  );
}
