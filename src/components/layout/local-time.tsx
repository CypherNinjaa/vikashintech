"use client";

import { useSyncExternalStore } from "react";

import { site } from "@/data/site";
import { cn } from "@/lib/cn";

/**
 * The live local clock, ticking every second like the reference's.
 *
 * A clock is external data, not derived React state, so this uses
 * `useSyncExternalStore` rather than an effect that calls setState (which the
 * React Compiler lint rule rejects). The server snapshot is `null`, which keeps
 * SSR from rendering a timestamp the client immediately contradicts.
 */

const formatter = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true,
  timeZone: site.location.timezone,
});

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}

/** "04:39:46 PM" — a stable string, so equal seconds do not re-render. */
function getSnapshot() {
  return formatter.format(new Date());
}

function getServerSnapshot(): string | null {
  return null;
}

export function LocalTime({ className }: { className?: string }) {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-meta text-faint",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-live animate-pulse-dot" aria-hidden />
      {site.location.label}
      {time ? (
        <>
          <span aria-hidden className="text-line-strong">
            ·
          </span>
          <span className="tabular-nums">{time}</span>
        </>
      ) : null}
    </span>
  );
}
