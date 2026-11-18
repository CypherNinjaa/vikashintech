import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Pad, SectionBand } from "@/components/primitives";
import { site } from "@/data/site";

/**
 * The reference's closing pair: a wry "you scrolled this far" CTA, then a
 * quote. Both live at the foot of the page, after the content proper.
 */

export function ClosingCta() {
  return (
    <>
      <SectionBand title="Scrolled Too Far" />
      <Pad className="text-center">
        <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
          If you&rsquo;ve read this far, you might be interested in working
          together or building something.
        </p>
        <Link
          href={`mailto:${site.email}`}
          className="group mt-5 inline-flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm text-text transition-all hover:-translate-y-0.5 hover:border-soft"
        >
          Let&rsquo;s talk
          <ArrowRight
            aria-hidden
            strokeWidth={1.5}
            className="size-3.5 text-faint transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </Pad>
    </>
  );
}

export function Quote() {
  return (
    <figure className="border-t border-line px-5 py-12 text-center sm:px-6">
      <span aria-hidden className="font-serif text-2xl text-faint">
        &ldquo;
      </span>
      <blockquote className="mx-auto mt-1 max-w-md">
        <p className="font-serif text-lg leading-snug text-balance text-muted italic">
          Programs must be written for people to read, and only incidentally for
          machines to execute.
        </p>
      </blockquote>
      <figcaption className="mt-4 font-mono text-badge uppercase tracking-[0.14em] text-faint">
        — Harold Abelson
      </figcaption>
    </figure>
  );
}
