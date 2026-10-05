import type { ReactNode } from "react";

import { site } from "@/data/site";
import { cn } from "@/lib/cn";
import { getGitHubActivity } from "@/lib/github";

/**
 * A one-line proof-of-life strip: last push, repo count, dominant language.
 *
 * Deliberately not a widget. No card, no chart, no contribution graph — a mono
 * meta line in the same register as the dates and stack tags elsewhere, because
 * the point is "this person still ships", not "look at this integration".
 *
 * Degrades to a bare profile link when GitHub is unreachable or rate-limited.
 * No error copy: a visitor who never sees the numbers should not learn that
 * numbers were supposed to be there.
 */

/**
 * "3h ago" / "2d ago" / "5mo ago". A dependency-free `Intl.RelativeTimeFormat`
 * would also work, but it spells out "3 hours ago" — too wide for this line.
 *
 * Months are approximated at 30 days and years at 365; at the "5mo ago" level
 * of precision nobody is counting, and exactness here would cost a calendar.
 */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return "";

  // Clamp: a clock skew between GitHub and the server must not print "-1h ago".
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));

  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return "just now";

  const hours = Math.floor(minutes / 60);
  if (hours < 1) return `${minutes}m ago`;

  const days = Math.floor(hours / 24);
  if (days < 1) return `${hours}h ago`;

  const months = Math.floor(days / 30);
  if (months < 1) return `${days}d ago`;

  const years = Math.floor(days / 365);
  if (years < 1) return `${months}mo ago`;

  return `${years}y ago`;
}

/** Shared by both the populated and the degraded render, so neither shifts. */
const ROW =
  "flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-tag text-ink-muted";

const LINK =
  "text-ink-muted hover:text-ink underline decoration-rule-strong underline-offset-[3px] hover:decoration-accent";

export async function GitHubActivity({ className }: { className?: string }) {
  const activity = await getGitHubActivity();

  // Degraded: the handle, linked, and nothing else.
  if (!activity.ok) {
    return (
      <div className={cn(ROW, className)}>
        <a
          href={site.socials.github.url}
          target="_blank"
          rel="noreferrer noopener"
          className={LINK}
        >
          @{site.socials.github.username}
        </a>
      </div>
    );
  }

  const parts: { key: string; node: ReactNode }[] = [
    { key: "live", node: <span className="text-ink-faint">LIVE</span> },
  ];

  const { lastPush } = activity;

  if (lastPush) {
    const relative = relativeTime(lastPush.pushedAt);
    if (relative) {
      parts.push({
        key: "when",
        node: <time dateTime={lastPush.pushedAt}>{relative}</time>,
      });
    }

    parts.push({
      key: "repo",
      node: (
        <a
          href={lastPush.url}
          target="_blank"
          rel="noreferrer noopener"
          className={LINK}
        >
          {lastPush.name}
        </a>
      ),
    });
  }

  if (activity.publicRepos !== null) {
    parts.push({
      key: "count",
      node: (
        <span>
          {activity.publicRepos} {activity.publicRepos === 1 ? "repo" : "repos"}
        </span>
      ),
    });
  }

  if (activity.topLanguage) {
    parts.push({ key: "language", node: <span>{activity.topLanguage}</span> });
  }

  // Nothing but the "LIVE" label survived — fall back rather than print a
  // label with no data after it.
  if (parts.length === 1) {
    return (
      <div className={cn(ROW, className)}>
        <a
          href={site.socials.github.url}
          target="_blank"
          rel="noreferrer noopener"
          className={LINK}
        >
          @{site.socials.github.username}
        </a>
      </div>
    );
  }

  return (
    <div className={cn(ROW, className)}>
      {parts.map((part, i) => (
        <span key={part.key} className="flex items-center gap-2">
          {i > 0 ? (
            <span aria-hidden className="text-rule-strong">
              ·
            </span>
          ) : null}
          {part.node}
        </span>
      ))}
    </div>
  );
}
