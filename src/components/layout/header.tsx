"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { navigation, site } from "@/data/site";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { CommandHint } from "@/components/command/command-hint";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-(--container-content) items-center justify-between gap-6 px-6 sm:px-8">
        {/* Logotype — mono, so it reads as a handle rather than a wordmark. */}
        <Link
          href="/"
          className="font-mono text-tag font-medium uppercase tracking-[0.1em] text-ink transition-colors hover:text-accent"
        >
          {site.name}
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav aria-label="Main">
            <ul className="flex items-center gap-1">
              {navigation.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative rounded px-2.5 py-1.5 text-sm transition-colors duration-200 sm:px-3",
                        active
                          ? "text-ink"
                          : "text-ink-muted hover:text-ink",
                      )}
                    >
                      {item.label}
                      {active ? (
                        <span
                          aria-hidden
                          className="absolute inset-x-2.5 -bottom-px h-px bg-accent sm:inset-x-3"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <span aria-hidden className="mx-1 h-4 w-px bg-rule" />

          <CommandHint />

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
