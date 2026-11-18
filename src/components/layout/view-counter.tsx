"use client";

import { useSyncExternalStore } from "react";
import { Eye, MapPin } from "lucide-react";

import { site } from "@/data/site";
import { cn } from "@/lib/cn";

/**
 * Visit counter.
 *
 * There is no database behind this, so it does the honest thing: it counts
 * THIS visitor's visits from localStorage. The label says "visits", not
 * "views", because that is what the number actually measures — it is not a
 * global analytics figure and is not presented as one.
 *
 * To make it site-wide, replace `readVisits` with a fetch to a route handler
 * backed by Redis or Postgres; nothing else here changes.
 *
 * Implemented with `useSyncExternalStore` rather than an effect that calls
 * setState (which the React Compiler lint rule rejects). localStorage is an
 * external store, so this is the shape that fits. The read is memoised so the
 * increment happens exactly once per page load and the snapshot stays
 * referentially stable across renders.
 */

const KEY = "vt:visits";
let cached: number | null = null;

function readVisits(): number {
  if (cached !== null) return cached;
  let next = 1;
  try {
    const prev = Number(window.localStorage.getItem(KEY) ?? "0");
    next = (Number.isFinite(prev) ? prev : 0) + 1;
    window.localStorage.setItem(KEY, String(next));
  } catch {
    // Private mode or blocked storage — fall back to 1 rather than showing
    // nothing. Never throws, so the header can't be taken down by a counter.
  }
  cached = next;
  return cached;
}

/** The value never changes after the first read, so there is nothing to watch. */
const subscribe = () => () => {};
const serverSnapshot = (): number | null => null;

export function ViewCounter({ className }: { className?: string }) {
  const visits = useSyncExternalStore(subscribe, readVisits, serverSnapshot);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-meta text-faint",
        className,
      )}
    >
      <Eye aria-hidden className="size-3" strokeWidth={1.5} />
      <span className="tabular-nums">{visits ?? "—"}</span>
      <span>{visits === 1 ? "visit" : "visits"}</span>
    </span>
  );
}

export function LocationLine({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-meta text-faint",
        className,
      )}
    >
      <MapPin aria-hidden className="size-3" strokeWidth={1.5} />
      {site.location.label}
    </span>
  );
}
