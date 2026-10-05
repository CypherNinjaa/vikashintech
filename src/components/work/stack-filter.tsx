import Link from "next/link";

/**
 * One chip. The border sits on the base rather than on the inactive state, so
 * the active and inactive chips have identical metrics and changing filters
 * never nudges the row by a pixel.
 *
 * `bg-accent-wash` on the active chip is the same 10% Ember already used for
 * text selection — a wash, not a sixth accent surface and not an accent fill.
 *
 * Assembled as a plain string rather than through `cn()` on purpose:
 * `tailwind-merge` has no way to know this project's `text-tag` is a font size
 * rather than a colour, so it reads `text-tag` and `text-ink` as the same
 * conflict and silently drops the size. Nothing here is merged with a caller's
 * classes, so there is nothing for `cn()` to resolve in the first place.
 */
function chip(isActive: boolean) {
  return [
    "inline-block rounded-xs border border-rule px-2.5 py-1",
    "font-mono text-tag uppercase transition-colors duration-200",
    isActive ? "bg-accent-wash text-ink" : "text-ink-muted hover:text-ink",
  ].join(" ");
}

/**
 * Stack filter for the work index.
 *
 * Every control is a `<Link>` that rewrites `?stack=`, so filtering is a plain
 * navigation. It works before hydration and with JavaScript switched off
 * entirely, which an `onClick` handler would not. The URL is the state; there
 * is no second copy of it to fall out of sync.
 */
export function StackFilter({
  options,
  active,
  className,
}: {
  /** Labels exactly as written in the project data, e.g. "Next.js". */
  options: readonly string[];
  /** The raw `?stack=` value. Matched case-insensitively; omit for "All". */
  active?: string;
  className?: string;
}) {
  const current = active?.trim().toLowerCase();

  return (
    <nav aria-label="Filter work by stack" className={className}>
      {/* Wraps rather than scrolls: on a phone the whole set stays reachable
          without a horizontal gesture nobody discovers. */}
      <ul className="flex flex-wrap items-center gap-1.5">
        {/* Clearing the filter drops the param rather than setting it empty. */}
        <li>
          <Link
            href="/work"
            aria-current={current ? undefined : "true"}
            className={chip(!current)}
          >
            All
          </Link>
        </li>

        {options.map((option) => {
          const isActive = option.toLowerCase() === current;

          return (
            <li key={option}>
              <Link
                href={`/work?stack=${encodeURIComponent(option.toLowerCase())}`}
                aria-current={isActive ? "true" : undefined}
                className={chip(isActive)}
              >
                {option}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
