import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/cn";

/* ───────────────────────────────────────────────────────────────────────────
   Column — the 760px centre column with dashed side rules.

   The dashed border is the reference site's signature structural detail: the
   whole page is one narrow framed column with textured margins either side.
   ─────────────────────────────────────────────────────────────────────────── */

export function Column({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative z-10 mx-auto w-full max-w-(--container-column)",
        "border-x border-dashed border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   SectionBand — a section heading in a full-width band with hairline rules
   above and below, exactly as the reference does it. Heading is serif, 24px,
   small and dense — not display type.
   ─────────────────────────────────────────────────────────────────────────── */

export function SectionBand({
  id,
  title,
  /** Optional right-aligned slot: filter tabs, a hint, a link. */
  aside,
  className,
}: {
  id?: string;
  title: string;
  aside?: ReactNode;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "flex scroll-mt-20 flex-wrap items-center justify-between gap-3",
        "border-y border-line px-5 py-3.5 sm:px-6",
        className,
      )}
    >
      <h2 className="text-section text-text">{title}</h2>
      {aside ? <div className="flex items-center gap-2">{aside}</div> : null}
    </div>
  );
}

/** Body padding inside the column, matched to the band padding. */
export function Pad({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("px-5 py-6 sm:px-6", className)}>{children}</div>;
}

/* ───────────────────────────────────────────────────────────────────────────
   Chip — a mono tech tag. 10.5px, as measured on the reference.
   ─────────────────────────────────────────────────────────────────────────── */

export function Chip({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded border border-line bg-chip",
        "px-2 py-0.5 font-mono text-chip text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Badge — LIVE (green) and FEATURED (amber), as on the reference's cards.
   ─────────────────────────────────────────────────────────────────────────── */

export function Badge({
  tone = "neutral",
  dot = false,
  className,
  children,
}: {
  tone?: "live" | "featured" | "neutral";
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    live: "text-live border-live/30 bg-live/10",
    featured: "text-featured border-featured/30 bg-featured/10",
    neutral: "text-muted border-line bg-chip",
  } as const;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5",
        "font-mono text-badge uppercase tracking-[0.08em]",
        tones[tone],
        className,
      )}
    >
      {dot ? (
        <span className="size-1.5 rounded-full bg-current animate-pulse-dot" />
      ) : null}
      {children}
    </span>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Card — rounded, bordered, lifts on hover. The reference uses shadows and
   rounded corners here, so this design does too.
   ─────────────────────────────────────────────────────────────────────────── */

export function Card({
  as: Tag = "div",
  className,
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cn(
        "group flex h-full flex-col justify-between rounded-xl border border-line",
        "bg-card p-5 shadow-sm transition-all duration-300",
        "hover:-translate-y-1 hover:border-soft hover:shadow-md",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Mono label — section sub-headings and box titles. */
export function Label({
  as: Tag = "div",
  className,
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      className={cn(
        "font-mono text-badge uppercase tracking-[0.14em] text-faint",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Rule({ className }: { className?: string }) {
  return <hr className={cn("h-px border-0 bg-line", className)} />;
}

/** Status dot — the one pulsing element outside of badges. */
export function StatusDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-grid size-2 place-items-center", className)}
    >
      <span className="absolute size-2 rounded-full bg-live/40 animate-pulse-dot" />
      <span className="size-1.5 rounded-full bg-live" />
    </span>
  );
}
