import type { ElementType, ReactNode } from "react";

import { cn } from "@/lib/cn";

/* ───────────────────────────────────────────────────────────────────────────
   Container — the 1120px content measure. Everything sits inside one.
   ─────────────────────────────────────────────────────────────────────────── */

export function Container({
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
        "mx-auto w-full max-w-(--container-content) px-6 sm:px-8",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Section — vertical rhythm + the hanging editorial label.

   The label lives in the left margin on wide viewports (true marginalia) and
   stacks above the content below `lg`, where there is no margin to hang in.
   ─────────────────────────────────────────────────────────────────────────── */

export function Section({
  index,
  label,
  className,
  children,
  id,
}: {
  /** Zero-padded section number, e.g. "01". Rendered before the label. */
  index?: string;
  label?: string;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-24 py-(--spacing-section)", className)}
    >
      <Container>
        <div className="lg:grid lg:grid-cols-12 lg:gap-8">
          {label ? (
            <header className="mb-10 lg:col-span-2 lg:mb-0">
              {/*
                Inline with a connecting rule on mobile, where it sits above the
                content as a heading. Stacked in the margin on lg, where it is
                marginalia — the number reads as a folio, and "SELECTED WORK"
                breaking onto its own line is then deliberate rather than a
                cramped wrap.
              */}
              <Label className="flex items-baseline gap-2 lg:flex-col lg:gap-1.5">
                {index ? (
                  <>
                    <span className="text-ink-faint">{index}</span>
                    <span className="text-ink-faint lg:hidden" aria-hidden>
                      ──
                    </span>
                    <span
                      aria-hidden
                      className="hidden h-px w-5 bg-rule-strong lg:block"
                    />
                  </>
                ) : null}
                <span className="lg:text-pretty">{label}</span>
              </Label>
            </header>
          ) : null}

          <div className={cn(label ? "lg:col-span-10" : "lg:col-span-12")}>
            {children}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Label — mono, uppercase, wide tracking. The engineer detail that keeps the
   serif from reading as a design-agency site.
   ─────────────────────────────────────────────────────────────────────────── */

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
        "font-mono text-label font-medium uppercase text-ink-muted",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Rule — a hairline. This design separates with rules and space, never with
   card shadows.
   ─────────────────────────────────────────────────────────────────────────── */

export function Rule({ className }: { className?: string }) {
  return <hr className={cn("h-px border-0 bg-rule", className)} />;
}

/* ───────────────────────────────────────────────────────────────────────────
   Prose — 68ch reading measure. Used by case studies and posts.
   ─────────────────────────────────────────────────────────────────────────── */

export function Prose({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "max-w-(--container-prose) text-ink-muted",
        "[&_p]:my-5 [&_p]:leading-[1.7]",
        "[&_strong]:font-medium [&_strong]:text-ink",
        "[&_a]:text-ink [&_a]:underline [&_a]:decoration-rule-strong [&_a]:underline-offset-[3px]",
        "[&_a:hover]:decoration-accent",
        "[&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:text-display-m [&_h2]:text-ink",
        "[&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:text-ink",
        "[&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-2",
        "[&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-5",
        "[&_blockquote]:my-8 [&_blockquote]:border-l [&_blockquote]:border-accent [&_blockquote]:pl-5",
        "[&_blockquote]:font-display [&_blockquote]:text-xl [&_blockquote]:italic [&_blockquote]:text-ink",
        "[&_code]:rounded [&_code]:bg-code-bg [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.875em]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   Display — the signature move. Exactly one word per headline set in the
   serif italic; `<Em>` marks it.
   ─────────────────────────────────────────────────────────────────────────── */

export function Em({ children }: { children: ReactNode }) {
  return <em className="font-display italic">{children}</em>;
}

/* ───────────────────────────────────────────────────────────────────────────
   Tag — mono stack chips: TS · NEXT · POSTGRES
   ─────────────────────────────────────────────────────────────────────────── */

export function TagList({
  items,
  className,
}: {
  items: readonly string[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-tag uppercase text-ink-faint",
        className,
      )}
    >
      {items.map((item, i) => (
        <li key={item} className="flex items-center gap-2">
          {i > 0 ? (
            <span aria-hidden className="text-rule-strong">
              ·
            </span>
          ) : null}
          {item}
        </li>
      ))}
    </ul>
  );
}

/* ───────────────────────────────────────────────────────────────────────────
   StatusDot — the only place a pulse animation is allowed.
   ─────────────────────────────────────────────────────────────────────────── */

export function StatusDot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative grid size-2 place-items-center", className)}
    >
      <span className="absolute inset-0 rounded-full bg-accent animate-pulse-dot" />
      <span className="size-1 rounded-full bg-accent" />
    </span>
  );
}
