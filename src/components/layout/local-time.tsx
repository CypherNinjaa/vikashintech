"use client";

import { useSyncExternalStore } from "react";

import { site } from "@/data/site";

/**
 * Bikash's local time, ticking. A small "this person is somewhere real" signal
 * in the footer — and a quiet hint at timezone overlap for anyone hiring.
 *
 * A clock is an external data source, not derived React state, so this uses
 * `useSyncExternalStore` rather than an effect that calls setState. The server
 * snapshot is `null`, which is what keeps SSR from rendering a timestamp the
 * client would immediately contradict on hydration.
 */

const formatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: site.location.timezone,
});

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 10_000);
  return () => clearInterval(id);
}

/**
 * Returns "HH:MM". Referentially stable between minute changes — React compares
 * with Object.is, and equal strings compare equal, so this does not re-render
 * on every tick of the interval.
 */
function getSnapshot() {
  return formatter.format(new Date());
}

function getServerSnapshot(): string | null {
  return null;
}

export function LocalTime() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <span className="font-mono text-tag tabular-nums text-ink-faint">
      {time ? `${site.location.label} · ${time}` : site.location.label}
    </span>
  );
}
