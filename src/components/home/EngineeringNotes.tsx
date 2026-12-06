"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { engineeringNotes } from "@/lib/site";
import { playClickSound } from "@/lib/sound";

export function EngineeringNotes() {
  return (
    <section id="notes" aria-label="Engineering notes">
      <div className="mb-5 flex items-center gap-2.5">
        <BookOpen
          className="h-[18px] w-[18px] stroke-[1.7] text-[var(--text-muted)]"
          aria-hidden="true"
        />
        <h2 className="font-hand text-[26px] leading-none text-[var(--text-primary)]">
          notes
        </h2>
      </div>

      <ul className="group/notes divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
        {engineeringNotes.map((note) => (
          <li
            key={note.slug}
            className="transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:group-hover/notes:opacity-40 [@media(hover:hover)_and_(pointer:fine)]:hover:!opacity-100"
          >
            <Link
              href={note.href}
              onClick={() => playClickSound("tick")}
              className="pressable flex items-baseline justify-between gap-4 py-3.5"
            >
              <span className="text-[15px] leading-[1.45] text-[var(--text-primary)]">
                {note.title}
              </span>
              <span className="type-mono-telemetry shrink-0 text-[12.5px] text-[var(--text-muted)]">
                {note.date}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
