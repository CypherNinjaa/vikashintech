import { ArrowUpRight } from "lucide-react";

import { GitHubActivity } from "@/components/live/github-activity";
import { Pad, SectionBand } from "@/components/primitives";
import { site } from "@/data/site";
import { getContributions } from "@/lib/contributions";

/* ───────────────────────────────────────────────────────────────────────────
   GitHub Activity — the contribution calendar, as on the reference site.

   Two renders, picked by `getContributions().ok`:

     ok    the 7 × N grid, month rail, total and legend.
     !ok   the existing token-free activity strip plus one honest line about
           the missing token. Never an empty grid: 365 grey squares read as
           "this person shipped nothing all year", which is a lie the data
           never made.
   ─────────────────────────────────────────────────────────────────────────── */

/** Five steps, darkest first. Static strings so Tailwind's scanner sees them. */
const LEVELS = [
  "bg-chip",
  "bg-live/20",
  "bg-live/40",
  "bg-live/70",
  "bg-live",
] as const;

/** 10px, matching `size-2.5` — the pitch the month rail has to line up with. */
const CELL = "0.625rem";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Row within a week column, Sunday = 0.
 *
 * GitHub's dates are plain `YYYY-MM-DD` with no zone. `new Date("2026-09-18")`
 * is parsed as UTC midnight, so the weekday must be read with `getUTCDay` —
 * `getDay` would shift the entire calendar by one row for any server west of
 * Greenwich, and only there, which is the worst kind of bug to find.
 */
function weekdayOf(date: string): number | null {
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).getUTCDay();
}

/** Month index straight off the string — no Date, so no zone to get wrong. */
function monthOf(date: string): number {
  const month = Number(date.slice(5, 7)) - 1;
  return Number.isInteger(month) && month >= 0 && month <= 11 ? month : -1;
}

/**
 * Thresholds from the data, not from GitHub's fixed 1/3/6/9 buckets.
 *
 * Quartiles of the *non-zero* counts: zero is its own level, and including the
 * ~30% of days that are empty would drag every boundary down to 0 and flatten
 * the whole year into one shade. Nearest-rank rather than interpolation — the
 * boundaries are compared against integer counts, so a fractional 2.5 would
 * only round somewhere arbitrary.
 */
function quartilesOf(counts: number[]): [number, number, number] {
  const active = counts.filter((count) => count > 0).sort((a, b) => a - b);
  if (active.length === 0) return [0, 0, 0];

  const at = (p: number) =>
    active[Math.min(active.length - 1, Math.floor(p * active.length))];

  return [at(0.25), at(0.5), at(0.75)];
}

export async function GitHubSection() {
  const contributions = await getContributions();

  const band = (
    <SectionBand
      id="github"
      title="GitHub Activity"
      aside={
        <a
          href={site.socials.github.url}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 font-mono text-badge text-muted transition-colors hover:text-text"
        >
          @{site.socials.github.username}
          <ArrowUpRight aria-hidden className="size-3" />
        </a>
      }
    />
  );

  /* ── Degraded ───────────────────────────────────────────────────────────
     The calendar is GraphQL-only and GraphQL is token-only, so there is no
     unauthenticated path to the grid. `GitHubActivity` reads the REST API,
     needs no token, and still proves the account is alive — so the section
     keeps its substance and loses only the picture. */
  if (!contributions.ok) {
    return (
      <section>
        {band}
        <Pad className="space-y-3">
          <GitHubActivity />
          <p className="font-mono text-meta text-faint">
            Contribution calendar requires a GITHUB_TOKEN.
          </p>
        </Pad>
      </section>
    );
  }

  const { weeks } = contributions;

  const counts = weeks.flatMap((week) => week.days.map((day) => day.count));
  const [q1, q2, q3] = quartilesOf(counts);

  const levelOf = (count: number) => {
    if (count <= 0) return 0;
    if (count <= q1) return 1;
    if (count <= q2) return 2;
    if (count <= q3) return 3;
    return 4;
  };

  /* One column per week, always seven slots. The first and last weeks of the
     window are clipped by GitHub, so days are placed by weekday and the
     missing ends are spacers — indexing by array position would slide the
     opening week up and misalign every column after it. */
  const columns = weeks.map((week) => {
    const column: (
      | { date: string; count: number; level: number }
      | null
    )[] = [null, null, null, null, null, null, null];

    for (const day of week.days) {
      const row = weekdayOf(day.date);
      if (row === null) continue;
      column[row] = {
        date: day.date,
        count: day.count,
        level: levelOf(day.count),
      };
    }

    return column;
  });

  /* ── Month rail ─────────────────────────────────────────────────────────
     Consecutive weeks sharing a month are one run, labelled at the run's first
     column. Runs shorter than two weeks are dropped: the window opens
     mid-month, and that one-week sliver would print a label on top of the next
     month's, which is the only way these can collide. */
  const runs: { month: number; start: number; length: number }[] = [];

  weeks.forEach((week, index) => {
    const month = monthOf(week.days[0]?.date ?? "");
    const previous = runs.at(-1);

    if (previous && previous.month === month) previous.length += 1;
    else runs.push({ month, start: index, length: 1 });
  });

  const monthLabels = runs
    .filter((run) => run.month >= 0 && run.length >= 2)
    .map((run) => ({
      key: `${run.month}-${run.start}`,
      label: MONTHS[run.month],
      column: run.start + 1,
    }));

  const track = `repeat(${columns.length}, ${CELL})`;

  const total =
    contributions.total ?? counts.reduce((sum, count) => sum + count, 0);
  const summary = `${total.toLocaleString("en-US")} contribution${
    total === 1 ? "" : "s"
  } in the last year`;

  return (
    <section>
      {band}

      <Pad>
        {/*
          A full year is ~53 columns ≈ 640px, which fits the 760px column on a
          desktop and nowhere near it on a phone. The negative margin bleeds the
          scroll container out to the column rules and `px` puts the inset back,
          so the grid starts on the normal text edge but can run to the very
          edge mid-scroll — the cue that there is more to the right.
        */}
        <div className="-mx-5 overflow-x-auto px-5 py-1 sm:-mx-6 sm:px-6">
          <div className="w-max">
            {/* Same track as the grid below, so each label sits over its week. */}
            <div
              aria-hidden
              className="mb-1 grid h-4 gap-0.5"
              style={{ gridTemplateColumns: track }}
            >
              {monthLabels.map((month) => (
                <span
                  key={month.key}
                  style={{ gridColumnStart: month.column }}
                  className="font-mono text-badge whitespace-nowrap text-faint"
                >
                  {month.label}
                </span>
              ))}
            </div>

            {/*
              One image, not 365 controls: `role="img"` collapses the subtree
              for assistive tech and the cells are hidden besides. The `title`
              attributes stay — they are the sighted pointer affordance, and a
              screen reader never reaches them through the role.
            */}
            <div
              role="img"
              aria-label={`GitHub contribution graph: ${summary}`}
              className="grid grid-flow-col gap-0.5"
              style={{
                gridTemplateColumns: track,
                gridTemplateRows: `repeat(7, ${CELL})`,
              }}
            >
              {columns.map((column, weekIndex) =>
                column.map((cell, rowIndex) =>
                  cell ? (
                    <span
                      key={cell.date}
                      aria-hidden
                      title={`${cell.count} contribution${
                        cell.count === 1 ? "" : "s"
                      } on ${cell.date}`}
                      className={`size-2.5 rounded-[2px] ${LEVELS[cell.level]}`}
                    />
                  ) : (
                    /* Outside the window: holds the row, draws nothing. */
                    <span
                      key={`pad-${weekIndex}-${rowIndex}`}
                      aria-hidden
                      className="size-2.5"
                    />
                  ),
                ),
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-meta text-muted">{summary}</p>

          {/* Hidden: the grid's own label already carries the whole story. */}
          <div
            aria-hidden
            className="flex items-center gap-1 font-mono text-badge text-faint"
          >
            Less
            {LEVELS.map((level) => (
              <span
                key={level}
                className={`size-2.5 rounded-[2px] ${level}`}
              />
            ))}
            More
          </div>
        </div>
      </Pad>
    </section>
  );
}
