"use client";

import { useCallback } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { playClickSound } from "@/lib/sound";
import { LiveClock } from "@/components/ui/LiveClock";

const externalLinks = [
  site.socials.github,
  site.socials.linkedin,
  site.socials.x,
] as const;

const internalLinks = [
  { label: "/lab", href: "/lab" },
  { label: "/md", href: "/md" },
  { label: "/resume", href: "/resume" },
] as const;

const linkClassName =
  "text-sm text-[var(--text-secondary)] transition-[color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]";

export function Footer() {
  const handleOpenCommandPalette = useCallback(() => {
    playClickSound("tick");
    window.dispatchEvent(new CustomEvent("vikash:open-cmdk"));
  }, []);

  return (
    <footer className="no-print mt-16 border-t border-[var(--border-subtle)] py-12">
      <div className="editorial-shell flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
            <span>{site.location.label}</span>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              ·
            </span>
            <LiveClock />
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-x-4 gap-y-2"
          >
            {externalLinks.map((social) => (
              <a
                key={social.label}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClassName}
              >
                {social.label}
              </a>
            ))}

            {internalLinks.map((item) => (
              <Link key={item.href} href={item.href} className={linkClassName}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-5 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {site.name} ({site.brand}). Built with Next.js, GSAP &amp; Three.js.
          </p>

          <button
            type="button"
            onClick={handleOpenCommandPalette}
            className="pressable inline-flex w-fit cursor-pointer items-center gap-1.5 text-xs text-[var(--text-muted)] transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
          >
            <kbd className="type-mono-telemetry rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[11px] leading-none text-[var(--text-secondary)]">
              ⌘K
            </kbd>
            <span>to navigate</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
