"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { navigation, site } from "@/data/site";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CommandHint } from "@/components/command/command-hint";

/**
 * Sticky header. Single-page site, so the nav is anchor links with the active
 * item tracked by scroll position rather than by route.
 */
export function Header() {
  const [active, setActive] = useState<string>("#top");

  useEffect(() => {
    // Map each nav anchor to its section element, skipping "#top".
    // `navigation` is `as const`, so href is a literal union — widened to
    // string here because that is all the scroll logic needs.
    const targets: { href: string; node: HTMLElement }[] = [];
    for (const item of navigation) {
      if (item.href === "#top") continue;
      const node = document.getElementById(item.href.slice(1));
      if (node) targets.push({ href: item.href, node });
    }

    function onScroll() {
      // Near the top, nothing is "active" except Home.
      if (window.scrollY < 220) {
        setActive("#top");
        return;
      }
      let current = "#top";
      for (const t of targets) {
        if (t.node.getBoundingClientRect().top <= 140) current = t.href;
      }
      setActive(current);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-(--container-column) items-center justify-between gap-4 px-5 sm:px-6">
        <Link
          href="#top"
          className="font-serif text-lg text-text transition-colors hover:text-accent"
        >
          {site.name.split(" ")[0]}
        </Link>

        <div className="flex items-center gap-1">
          <nav aria-label="Sections" className="hidden sm:block">
            <ul className="flex items-center gap-0.5">
              {navigation.map((item) => {
                const isActive = active === item.href;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "relative rounded px-2.5 py-1.5 text-sm transition-colors duration-200",
                        isActive ? "text-text" : "text-muted hover:text-text",
                      )}
                    >
                      {item.label}
                      {isActive ? (
                        <span
                          aria-hidden
                          className="absolute inset-x-2.5 -bottom-px h-px bg-text"
                        />
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <CommandHint />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
