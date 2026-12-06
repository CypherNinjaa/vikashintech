"use client";

import { useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Search, Volume2, VolumeX } from "lucide-react";
import {
  isSoundEnabled,
  playClickSound,
  setSoundEnabled,
} from "@/lib/sound";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

function subscribeSound(callback: () => void) {
  window.addEventListener("vikash:sound-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("vikash:sound-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSoundSnapshot(): boolean {
  return isSoundEnabled();
}

function getServerSoundSnapshot(): boolean {
  return false;
}

export function FloatingControls() {
  const pathname = usePathname();
  const soundEnabled = useSyncExternalStore(
    subscribeSound,
    getSoundSnapshot,
    getServerSoundSnapshot,
  );

  const handleOpenCommandPalette = useCallback(() => {
    playClickSound("tick");
    window.dispatchEvent(new CustomEvent("vikash:open-cmdk"));
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled(!soundEnabled);
  }, [soundEnabled]);

  const showHomeBack = pathname !== "/";

  return (
    <>
      {showHomeBack ? (
        <div className="no-print fixed top-4 left-4 z-40 sm:top-5 sm:left-6">
          <Link
            href="/"
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-md [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>vikash</span>
            <span className="sr-only"> home</span>
          </Link>
        </div>
      ) : null}

      <div
        role="toolbar"
        aria-label="Site controls"
        className="no-print fixed top-4 right-4 z-40 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-glass)] px-1.5 py-1 backdrop-blur-md sm:top-5 sm:right-6"
      >
        <button
          type="button"
          onClick={handleOpenCommandPalette}
          aria-label="Open command palette"
          title="Command palette (⌘K)"
          className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
        >
          <Search className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
          aria-pressed={soundEnabled}
          title={soundEnabled ? "Sound on" : "Sound off"}
          className="pressable inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
        >
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>

        <ThemeToggle />
      </div>
    </>
  );
}
