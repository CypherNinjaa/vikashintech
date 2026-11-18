"use client";

import { useState } from "react";

import { Chip, Pad, SectionBand } from "@/components/primitives";
import { itemsFor, stackCategories, stackItems } from "@/data/stack";
import { cn } from "@/lib/cn";

/**
 * Tech Stack — a filterable chip cloud.
 *
 * The filter is a row of toggle buttons rather than an ARIA tablist: these do
 * not swap panels, they narrow one list in place, so `aria-pressed` describes
 * them honestly and the full tablist keyboard contract (arrow-key roving focus)
 * would be a promise the markup does not keep.
 *
 * All state comes from the click handler. Nothing derives in an effect — the
 * filtered list and the count are plain computations off `active`, which is both
 * cheaper than syncing them and the only form the React Compiler lint accepts.
 */
export function TechStackSection() {
  const [active, setActive] = useState("all");

  const items = itemsFor(active);
  const activeLabel = stackCategories.find(
    (category) => category.id === active,
  )?.label;

  /* "37 technologies" unfiltered; "6 in Databases" once a tab narrows it. */
  const count =
    active === "all"
      ? `${stackItems.length} technologies`
      : `${items.length} in ${activeLabel}`;

  return (
    <section>
      <SectionBand
        id="stack"
        title="Tech Stack"
        aside={
          <span className="font-mono text-badge text-faint">
            ( select tab to filter )
          </span>
        }
      />

      <Pad>
        {/*
          One scrolling row, never a wrapping stack: seven pills wrapped onto
          three lines at 360px would push the cloud below the fold on a phone.
          The negative margin bleeds the scroll container out to the column rules
          and `px` puts the inset back inside it, so the first and last pill sit
          on the normal text edge while a mid-scroll pill runs to the very edge
          — the cue that there is more to the right. `py-1` is headroom for the
          focus ring, which `overflow-x-auto` would otherwise clip.
        */}
        <div
          role="group"
          aria-label="Filter technologies by category"
          className="-mx-5 flex gap-1.5 overflow-x-auto px-5 py-1 sm:-mx-6 sm:px-6"
        >
          {stackCategories.map((category) => {
            const isActive = category.id === active;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(category.id)}
                className={cn(
                  "shrink-0 rounded-full border border-line px-2.5 py-1",
                  "font-mono text-badge whitespace-nowrap uppercase tracking-[0.08em]",
                  "transition-colors duration-200",
                  /*
                    The border stays on both states and only the fill changes:
                    dropping it from the active pill would shrink that pill by a
                    pixel and nudge every pill after it on each click. Against
                    `bg-text` a 10%-opacity line is invisible anyway.
                  */
                  isActive
                    ? "bg-text text-bg"
                    : "text-muted hover:text-text",
                )}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {/*
          `min-h` is sized to the tallest single category (Frontend, 8 items):
          two rows on desktop, three at phone widths. Without it, stepping from
          Frontend to Mobile would collapse the section and jump the whole page
          under the reader's cursor.
        */}
        <ul className="mt-5 flex min-h-24 flex-wrap gap-2 sm:min-h-14">
          {items.map((item) => (
            <li key={item.name}>
              <Chip>
                {/*
                  The reference puts a small brand icon on each chip. Inventing
                  logos for thirty-seven tools would be guesswork, so each chip
                  gets the same accent dot: the visual rhythm without the lie.
                */}
                <span
                  aria-hidden
                  className="size-1 shrink-0 rounded-full bg-current text-accent"
                />
                {item.name}
              </Chip>
            </li>
          ))}
        </ul>

        {/* Live region: pressing a filter has no other audible result. */}
        <p aria-live="polite" className="mt-4 font-mono text-meta text-faint">
          {count}
        </p>
      </Pad>
    </section>
  );
}
