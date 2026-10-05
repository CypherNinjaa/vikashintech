import type { ReactNode } from "react";

import { Label, Rule } from "@/components/primitives";
import { cn } from "@/lib/cn";

/**
 * Case-study building blocks, exposed to MDX.
 *
 * A project card that links to GitHub is a link list. These are the components
 * that make a case study read as engineering judgement instead: the decisions
 * with their alternatives and costs, the measured outcomes, and an honest
 * retrospective.
 */

/* ── Decision ───────────────────────────────────────────────────────────────
   The highest-signal block on the whole site. Every field is required on
   purpose — a decision without a stated cost is marketing, not engineering.
   ─────────────────────────────────────────────────────────────────────────── */

export function Decision({
  n,
  title,
  alternatives,
  cost,
  children,
}: {
  /** Zero-padded index, e.g. "01". */
  n: string;
  title: string;
  /** What else was genuinely on the table. */
  alternatives: string;
  /** What this choice cost. Never leave this vague. */
  cost: string;
  /** The reasoning. */
  children: ReactNode;
}) {
  return (
    <section className="border-t border-rule py-8 first:border-t-0">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-tag text-ink-faint">{n}</span>
        <h3 className="text-display-m text-ink">{title}</h3>
      </div>

      <div className="mt-4 text-ink-muted [&_p]:my-3 [&_p]:leading-[1.7]">
        {children}
      </div>

      <dl className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        <div>
          <dt className="font-mono text-label uppercase text-ink-faint">
            Considered
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {alternatives}
          </dd>
        </div>
        <div>
          <dt className="font-mono text-label uppercase text-ink-faint">
            What it cost
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-ink-muted">
            {cost}
          </dd>
        </div>
      </dl>
    </section>
  );
}

/* ── Metrics ────────────────────────────────────────────────────────────────
   Numbers are the single biggest credibility multiplier. Every one here should
   be verifiable; `note` exists so a figure can say what it is and isn't.
   ─────────────────────────────────────────────────────────────────────────── */

export function MetricGrid({ children }: { children: ReactNode }) {
  return (
    <dl className="my-8 grid grid-cols-2 gap-x-6 gap-y-8 border-y border-rule py-8 sm:grid-cols-4">
      {children}
    </dl>
  );
}

export function Metric({
  value,
  label,
  note,
}: {
  value: string;
  label: string;
  /** Optional qualifier — use it rather than overstating the number. */
  note?: string;
}) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block font-display text-display-m tabular-nums text-ink">
          {value}
        </span>
        <span className="mt-1 block font-mono text-tag uppercase text-ink-muted">
          {label}
        </span>
        {note ? (
          <span className="mt-1 block text-xs leading-snug text-ink-faint">
            {note}
          </span>
        ) : null}
      </dd>
    </div>
  );
}

/* ── Hard part ──────────────────────────────────────────────────────────────
   The actual engineering. Set apart so it reads as the substance, not an aside.
   ─────────────────────────────────────────────────────────────────────────── */

export function HardPart({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="my-8 border-l border-accent pl-5">
      <h3 className="font-mono text-label uppercase text-ink">{title}</h3>
      <div className="mt-3 text-ink-muted [&_p]:my-3 [&_p]:leading-[1.7]">
        {children}
      </div>
    </section>
  );
}

/* ── Retrospective ──────────────────────────────────────────────────────────
   Reads as confidence, never weakness. Required in every case study.
   ─────────────────────────────────────────────────────────────────────────── */

export function Retro({ children }: { children: ReactNode }) {
  return (
    <section className="mt-12">
      <Rule />
      <div className="pt-8">
        <Label as="h2">What I&rsquo;d do differently</Label>
        <div className="mt-4 max-w-(--container-prose) text-ink-muted [&_li]:my-2 [&_p]:my-3 [&_p]:leading-[1.7] [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
        </div>
      </div>
    </section>
  );
}

/* ── Architecture figure ────────────────────────────────────────────────────
   Wraps a hand-authored inline SVG. Diagrams must use `currentColor` so they
   theme for free — a screenshot of a diagram would not.
   ─────────────────────────────────────────────────────────────────────────── */

export function Figure({
  caption,
  className,
  children,
}: {
  caption: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("my-10", className)}>
      <div className="overflow-x-auto rounded border border-rule bg-paper-sunk p-5 text-ink-muted">
        {children}
      </div>
      <figcaption className="mt-3 font-mono text-tag text-ink-faint">
        {caption}
      </figcaption>
    </figure>
  );
}

/** Groups the decision blocks and gives them a heading. */
export function Decisions({ children }: { children: ReactNode }) {
  return <div className="my-8">{children}</div>;
}
