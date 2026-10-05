"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container, Em, Label } from "@/components/primitives";

/**
 * The root error boundary. Must be a Client Component — React error boundaries
 * always are — which is why it renders no server data and reads nothing but
 * its own props.
 *
 * Next 16.3 also passes a newer `retry` prop, which re-fetches the segment as
 * well as re-rendering it; `reset` clears the boundary without the re-fetch.
 *
 * `error.message` is deliberately never rendered. For an error thrown on the
 * server, React replaces the real message with a generic one in production,
 * but it carries the original text in development — printing it would make a
 * leak that is invisible locally the day the message is not replaced.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="pt-20 pb-(--spacing-section) sm:pt-28">
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <Label>Error</Label>

            {/* One word in the serif italic. Never two. */}
            <h1 className="mt-6 text-display-l text-balance text-ink">
              Something on this page failed to <Em>load</Em>.
            </h1>

            <p className="mt-8 max-w-xl text-lede text-ink-muted">
              An unexpected error stopped it rendering. Trying again is usually
              enough; if it is not, the problem is at my end rather than yours.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              {/* Bordered mono, not an accent fill — Ember is spent elsewhere
                  and a recovery button is not one of its five places. */}
              <button
                type="button"
                onClick={() => reset()}
                className="border border-rule-strong px-4 py-2 font-mono text-tag uppercase text-ink transition-colors duration-200 hover:bg-paper-sunk"
              >
                Try again
              </button>

              <Link
                href="/"
                className="group inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
              >
                <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                  Home
                </span>
                <ArrowRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            {/* The digest is a hash, not a message: it is the only thing that
                ties what the reader saw to a line in the server log. */}
            {error.digest ? (
              <p className="mt-10 font-mono text-tag text-ink-faint">
                Reference {error.digest}
              </p>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
