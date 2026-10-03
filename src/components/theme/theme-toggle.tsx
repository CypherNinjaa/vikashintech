"use client";

import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/cn";
import { wipeTheme } from "@/lib/theme-wipe";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    // Clicks only happen post-hydration, so resolvedTheme is reliable here.
    // The DOM class is a fallback in case it hasn't resolved yet.
    const isDark =
      resolvedTheme === undefined
        ? document.documentElement.classList.contains("dark")
        : resolvedTheme === "dark";

    // Keyboard activation reports clientX/Y of 0 — fall back to the button's
    // own centre so the wipe still originates somewhere sensible.
    const rect = event.currentTarget.getBoundingClientRect();
    const origin =
      event.detail === 0
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : { x: event.clientX, y: event.clientY };

    // flushSync forces React to commit the class change *before* the view
    // transition captures its "new" snapshot. Without it the transition
    // captures the old theme and nothing appears to happen.
    wipeTheme(origin, () => flushSync(() => setTheme(isDark ? "light" : "dark")));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      // Deliberately theme-agnostic: a label that names the target theme would
      // either mismatch on hydration or need client-only state. Both icons are
      // rendered and CSS-gated instead, so the control is correct before JS runs.
      aria-label="Switch theme"
      title="Switch theme"
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-full",
        "text-ink-muted transition-colors duration-200",
        "hover:bg-paper-sunk hover:text-ink",
        className,
      )}
    >
      <Moon
        aria-hidden
        strokeWidth={1.5}
        className="size-[1.0625rem] dark:hidden"
      />
      <Sun
        aria-hidden
        strokeWidth={1.5}
        className="hidden size-[1.0625rem] dark:block"
      />
    </button>
  );
}
