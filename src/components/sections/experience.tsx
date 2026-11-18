import { Label, Pad, SectionBand } from "@/components/primitives";
import { education, leadership, workExperience } from "@/data/experience";
import { cn } from "@/lib/cn";

/* ───────────────────────────────────────────────────────────────────────────
   Experience — one vertical timeline: roles first, then education.

   Every row is rendered by the same markup at the same weight, so the list
   reads as a list. No entry is singled out.
   ─────────────────────────────────────────────────────────────────────────── */

/** Work then leadership, in the order `experience.ts` declares them. */
const roles = [...workExperience, ...leadership];

/** Shared width of the mono date column once there is room for one. */
const dateColumn = "font-mono text-meta text-faint sm:w-24 sm:shrink-0";

export function ExperienceSection() {
  return (
    <section>
      <SectionBand id="experience" title="Experience" />

      <Pad>
        <ol>
          {roles.map((entry, index) => (
            <li
              key={entry.id}
              className={cn(
                "flex flex-col gap-1 py-5 first:pt-0 last:pb-0",
                "sm:flex-row sm:gap-6",
                index < roles.length - 1 && "border-b border-line",
              )}
            >
              <div className={cn(dateColumn, "sm:pt-1")}>{entry.period}</div>

              <div className="min-w-0 flex-1">
                <h3 className="text-card font-medium text-text">
                  {entry.role}
                </h3>

                <p className="mt-1 font-mono text-meta text-faint">
                  {entry.org}
                  {entry.dept ? ` · ${entry.dept}` : null}
                </p>

                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {entry.summary}
                </p>

                {entry.highlights ? (
                  <ul className="mt-2.5 space-y-1.5">
                    {entry.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex gap-2.5 text-sm leading-relaxed text-muted"
                      >
                        {/* Hairline dash: a 8px span with only a top border. */}
                        <span
                          aria-hidden
                          className="mt-2.5 w-2 shrink-0 border-t border-line-strong"
                        />
                        <span className="min-w-0">{highlight}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-8">
          <Label as="h3">Education</Label>

          <ul className="mt-3.5 space-y-2.5">
            {education.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-0.5 sm:flex-row sm:gap-6"
              >
                <span className={dateColumn}>{entry.period}</span>
                <p className="min-w-0 flex-1 text-sm leading-relaxed text-muted">
                  <strong className="font-medium text-text">
                    {entry.role}
                  </strong>
                  {` · ${entry.org} · ${entry.summary}`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Pad>
    </section>
  );
}
