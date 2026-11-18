"use client";

import { useSyncExternalStore } from "react";
import { Search } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Hints that ⌘K exists. Dispatching a synthetic keydown is deliberate: the
 * palette owns its own open state via a document-level listener, so this stays
 * a pure affordance with no shared state to keep in sync.
 *
 * The modifier label is platform-dependent, which makes it external data
 * rather than React state — hence `useSyncExternalStore` instead of an effect
 * that calls setState (which the React Compiler lint rule rejects). The server
 * snapshot is the Apple glyph; on Windows and Linux it corrects on hydration,
 * and both labels occupy the same slot so nothing shifts.
 */

const neverChanges = () => () => {};

function readIsApple() {
  if (typeof navigator === "undefined") return true;
  return /Mac|iPhone|iPad|iPod/i.test(
    navigator.userAgent ?? "",
  );
}

const serverIsApple = () => true;

export function CommandHint({ className }: { className?: string }) {
  const isApple = useSyncExternalStore(
    neverChanges,
    readIsApple,
    serverIsApple,
  );

  function open() {
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "k",
        metaKey: true,
        ctrlKey: true,
        bubbles: true,
      }),
    );
  }

  return (
    <button
      type="button"
      onClick={open}
      aria-label="Open command palette"
      className={cn(
        "hidden items-center gap-2 rounded border border-line px-2.5 py-1.5",
        "font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint",
        "transition-colors duration-200 hover:border-soft hover:text-muted",
        "sm:flex",
        className,
      )}
    >
      <Search aria-hidden strokeWidth={1.5} className="size-3" />
      <span>{isApple ? "⌘" : "Ctrl"} K</span>
    </button>
  );
}
