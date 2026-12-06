"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { prefersReducedMotion } from "@/lib/motion";
import { playClickSound } from "@/lib/sound";
import { CopyEmailInline } from "@/components/ui/CopyEmailInline";

type PopoverKey = "fullstack" | "mobile";

type WaveStyle = CSSProperties & {
  "--wave-delay": string;
  "--wave-y": string;
};

const POPOVER_DATA: Record<
  PopoverKey,
  {
    heading: string;
    tools: readonly string[];
    note: string;
  }
> = {
  fullstack: {
    heading: "Full-Stack Core",
    tools: ["Next.js", "React", "TypeScript", "Node.js", "PostgreSQL"],
    note: "End-to-end web products from relational schema to interface motion.",
  },
  mobile: {
    heading: "Web & Mobile Systems",
    tools: ["Kotlin", "Android", "Flutter", "Rust", "TDLib"],
    note: "Encrypted native Android clients, Rust codecs, and local-first PWAs.",
  },
};

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return prefersReducedMotion();
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function PersonalIntro() {
  const [openPopover, setOpenPopover] = useState<PopoverKey | null>(null);
  const triggerGroupRef = useRef<HTMLDivElement | null>(null);
  const baseId = useId();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  useEffect(() => {
    if (!openPopover) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPopover(null);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (triggerGroupRef.current && target && !triggerGroupRef.current.contains(target)) {
        setOpenPopover(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [openPopover]);

  const togglePopover = (key: PopoverKey) => {
    playClickSound("tick");
    setOpenPopover((prev) => (prev === key ? null : key));
  };

  const renderTrigger = (key: PopoverKey, label: string) => {
    const isOpen = openPopover === key;
    const popoverId = `${baseId}-${key}`;
    const info = POPOVER_DATA[key];

    return (
      <span className="relative inline-block">
        <button
          type="button"
          onClick={() => togglePopover(key)}
          aria-expanded={isOpen}
          aria-controls={popoverId}
          className="inline-trigger pressable font-normal"
        >
          {label}
        </button>

        <div
          id={popoverId}
          role="region"
          aria-label={info.heading}
          aria-hidden={!isOpen}
          className={`absolute left-0 top-full z-30 mt-2.5 w-[272px] origin-top-left rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-dialog)] ${
            isOpen
              ? "pointer-events-auto opacity-100 scale-100"
              : "pointer-events-none opacity-0 scale-[0.96]"
          }`}
          style={{
            transitionProperty: "transform, opacity",
            transitionDuration: reducedMotion ? "0ms" : isOpen ? "160ms" : "120ms",
            transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        >
          <p className="type-mono-telemetry text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
            {info.heading}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {info.tools.map((tool) => (
              <span
                key={tool}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-[12px] font-medium text-[var(--text-primary)]"
              >
                {tool}
              </span>
            ))}
          </div>
          <p className="mt-2.5 text-[12.5px] leading-[1.5] text-[var(--text-secondary)]">
            {info.note}
          </p>
        </div>
      </span>
    );
  };

  return (
    <section aria-label="Introduction" className="max-w-[65ch]">
      {/* Wave Beat 1: Identity & interactive craft triggers */}
      <div
        className="wave-item"
        style={{ "--wave-delay": "0ms", "--wave-y": "12px" } as WaveStyle}
      >
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h1 className="text-[17px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
            {site.name}
          </h1>
          <span className="type-mono-telemetry text-[13px] text-[var(--text-muted)]">
            {site.brand}
          </span>
        </div>

        <div
          ref={triggerGroupRef}
          className="mt-1 text-[15px] leading-[1.6] text-[var(--text-secondary)]"
        >
          {renderTrigger("fullstack", "Full-Stack")}
          <span className="mx-1.5 text-[var(--text-muted)]">·</span>
          {renderTrigger("mobile", "Web & Mobile")}
          <span className="ml-1.5 text-[var(--text-muted)]">Developer</span>
        </div>
      </div>

      {/* Wave Beat 2: First-person craft bio 1 */}
      <p
        className="wave-item mt-7 text-[16px] leading-[1.68] text-[var(--text-secondary)]"
        style={{ "--wave-delay": "60ms", "--wave-y": "9px" } as WaveStyle}
      >
        I build web and Android software from scratch, caring deeply about both the
        systems underneath and the small interface details that make software feel right.
      </p>

      {/* Wave Beat 3: First-person craft bio 2 */}
      <p
        className="wave-item mt-4 text-[16px] leading-[1.68] text-[var(--text-secondary)]"
        style={{ "--wave-delay": "105ms", "--wave-y": "7px" } as WaveStyle}
      >
        Most of what I build lives between local-first apps, encrypted mobile tools, and
        fast Next.js products.
      </p>

      {/* Wave Beat 4: Reach out & quiet navigation */}
      <div
        className="wave-item mt-5 space-y-6"
        style={{ "--wave-delay": "140ms", "--wave-y": "5px" } as WaveStyle}
      >
        <p className="text-[16px] leading-[1.68] text-[var(--text-secondary)]">
          Reach out on{" "}
          <a
            href={site.socials.github.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClickSound("tick")}
            className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] transition-[text-decoration-color,color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[var(--text-primary)]"
          >
            {site.socials.github.label}
          </a>
          ,{" "}
          <a
            href={site.socials.linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClickSound("tick")}
            className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] transition-[text-decoration-color,color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[var(--text-primary)]"
          >
            {site.socials.linkedin.label}
          </a>
          ,{" "}
          <a
            href={site.socials.x.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClickSound("tick")}
            className="text-[var(--text-primary)] underline decoration-[var(--border-strong)] transition-[text-decoration-color,color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[var(--text-primary)]"
          >
            {site.socials.x.label}
          </a>
          , or email me at <CopyEmailInline />.
        </p>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pt-1">
          <nav aria-label="Quick sections" className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13.5px]">
            <Link
              href="/work"
              onClick={() => playClickSound("tick")}
              className="pressable text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
            >
              All projects
            </Link>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              /
            </span>
            <Link
              href="/lab"
              onClick={() => playClickSound("tick")}
              className="pressable text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
            >
              Interactive lab
            </Link>
            <span className="text-[var(--border-strong)]" aria-hidden="true">
              /
            </span>
            <Link
              href="/md"
              onClick={() => playClickSound("tick")}
              className="pressable text-[var(--text-muted)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
            >
              Plain-text brief
            </Link>
          </nav>

          {/* Handwritten Caveat margin whisper pointing to #artifacts */}
          <a
            href="#artifacts"
            onClick={() => playClickSound("soft")}
            className="pressable inline-flex items-center gap-1.5 text-[var(--ink-note)] transition-[opacity] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-80"
          >
            <span className="font-hand text-[19px] leading-none">
              psst, play with the artifacts
            </span>
            <svg
              width="24"
              height="22"
              viewBox="0 0 24 22"
              fill="none"
              aria-hidden="true"
              className="translate-y-1 shrink-0"
            >
              <path
                d="M3 4.5C9.5 4.2 15.5 7.5 16.5 16.5"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
              />
              <path
                d="M12.5 13.8L16.7 17.5L19.8 13.1"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
