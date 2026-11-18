"use client";

import { Column, Pad } from "@/components/primitives";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Column className="min-h-[70vh] bg-bg">
      <Pad className="py-20 text-center">
        <p className="font-mono text-badge uppercase tracking-[0.14em] text-faint">
          Error
        </p>
        <h1 className="mt-4 text-section text-text">
          Something on this page failed to load.
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          That is on me, not you. Trying again usually works.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-7 rounded-lg border border-line bg-card px-4 py-2 font-mono text-badge uppercase tracking-[0.1em] text-text transition-all hover:-translate-y-0.5 hover:border-soft"
        >
          Try again
        </button>

        {/* The digest is a safe, opaque id for correlating with server logs.
            `error.message` is deliberately never rendered — in production it can
            carry server internals. */}
        {error.digest ? (
          <p className="mt-6 font-mono text-badge text-faint">
            digest {error.digest}
          </p>
        ) : null}
      </Pad>
    </Column>
  );
}
