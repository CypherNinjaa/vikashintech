"use client";

import { useCallback, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import {
  applyThemeWithTransition,
  readStoredTheme,
  THEME_ORDER,
  type ThemeMode,
} from "@/lib/motion";
import { playClickSound } from "@/lib/sound";

function subscribeTheme(callback: () => void) {
  window.addEventListener("vikash:theme-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("vikash:theme-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  return readStoredTheme();
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

function getNextTheme(current: ThemeMode): ThemeMode {
  const index = THEME_ORDER.indexOf(current);
  return THEME_ORDER[(index + 1) % THEME_ORDER.length];
}

const NEXT_THEME_LABEL: Record<ThemeMode, string> = {
  light: "Switch to dark theme",
  dark: "Switch to blueprint blue theme",
  blue: "Switch to light theme",
};

const ORB_STYLE_BY_CURRENT: Record<ThemeMode, string> = {
  light: "bg-[#0A0A0A] border border-black/15",
  dark: "bg-[#4C7795] border border-white/20",
  blue: "bg-[#FFFFFF] border border-[#142B42]/35",
};

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const handleCycle = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const next = getNextTheme(theme);
      const rect = event.currentTarget.getBoundingClientRect();

      playClickSound("soft");
      applyThemeWithTransition(next, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    },
    [theme],
  );

  const label = NEXT_THEME_LABEL[theme];

  return (
    <button
      type="button"
      onClick={handleCycle}
      aria-label={label}
      title={label}
      className={cn(
        "pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block h-3.5 w-3.5 rounded-full transition-[background-color,border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          ORB_STYLE_BY_CURRENT[theme],
        )}
      />
    </button>
  );
}
