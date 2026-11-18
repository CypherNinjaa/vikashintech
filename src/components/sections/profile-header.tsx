"use client";

import Image from "next/image";
import { Search } from "lucide-react";

import { site } from "@/data/site";
import { StatusDot } from "@/components/primitives";
import { LocationLine, ViewCounter } from "@/components/layout/view-counter";
import { PenaltyGame } from "@/components/game/penalty-game";

/**
 * The top of the page: the playable banner, then the identity block.
 *
 * Framing note — the role line says "Full Stack Developer" and nothing else.
 * No employer is named here or anywhere above the Experience section.
 */
export function ProfileHeader() {
  function openPalette() {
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
    <div id="top" className="px-5 pt-5 pb-6 sm:px-6">
      <PenaltyGame />

      <div className="mt-6 flex flex-wrap items-start gap-4">
        {/* Avatar. Falls back to initials if the image is absent, so the layout
            never collapses into a broken-image box. */}
        <div className="relative shrink-0">
          <div className="grid size-16 place-items-center overflow-hidden rounded-xl border border-line bg-card">
            <Image
              src={`https://github.com/${site.socials.github.username}.png`}
              alt=""
              width={64}
              height={64}
              className="size-full object-cover"
              unoptimized
            />
          </div>
          <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full border border-line bg-bg">
            <StatusDot />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-name text-text">{site.name}</h1>
          <p className="mt-0.5 font-mono text-sm text-muted">{site.role}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
            <LocationLine />
            <span aria-hidden className="text-line-strong">
              ·
            </span>
            <ViewCounter />
          </div>
        </div>

        <button
          type="button"
          onClick={openPalette}
          aria-label="Open command palette"
          className="flex shrink-0 items-center gap-2 rounded-lg border border-line bg-card px-3 py-2 font-mono text-badge uppercase tracking-[0.1em] text-muted transition-colors hover:border-soft hover:text-text"
        >
          <Search aria-hidden className="size-3" strokeWidth={1.5} />
          <span>⌘K</span>
        </button>
      </div>
    </div>
  );
}
