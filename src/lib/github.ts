import { site } from "@/data/site";

/**
 * A tiny slice of public GitHub state for the "live" strip on the home page.
 *
 * Design constraints, in priority order:
 *
 *  1. **Never throws.** This decorates a page; it must not be able to break
 *     one. Every failure path — non-2xx, rate limit (403/429), network error,
 *     malformed JSON, unexpected shape — collapses into `ok: false` with every
 *     other field null. The shape of the return value is identical either way,
 *     so callers branch on one boolean and never on undefined.
 *
 *  2. **Works unauthenticated.** `GITHUB_TOKEN` is optional. Without it we ride
 *     the 60 req/hr unauthenticated limit, which the one-hour cache below makes
 *     a non-issue; with it we get 5,000 req/hr. Nothing here needs a scope.
 *
 *  3. **Cached explicitly.** `fetch` is NOT cached by default in this Next
 *     version, so `cache: "force-cache"` + `next.revalidate` are passed by
 *     hand. The `github` tag lets a webhook bust it early via
 *     `revalidateTag("github")`.
 */

export type GitHubActivity = {
  /** False if anything at all went wrong. Callers degrade on this. */
  ok: boolean;
  /** Count of public repos owned by the user, as returned by the API. */
  publicRepos: number | null;
  /** The most recently pushed non-fork repo. */
  lastPush: {
    name: string;
    url: string;
    /** ISO 8601, normalised through `Date`. */
    pushedAt: string;
    language: string | null;
  } | null;
  /** Most frequent primary language across non-fork repos. */
  topLanguage: string | null;
};

/** The one degraded value. A factory, so no caller can mutate a shared object. */
function unavailable(): GitHubActivity {
  return { ok: false, publicRepos: null, lastPush: null, topLanguage: null };
}

/** Only the fields we read. Everything is optional — this is foreign JSON. */
type GitHubRepo = {
  name?: unknown;
  html_url?: unknown;
  pushed_at?: unknown;
  language?: unknown;
  fork?: unknown;
  private?: unknown;
};

const REVALIDATE_SECONDS = 3600;

export async function getGitHubActivity(): Promise<GitHubActivity> {
  try {
    const username = site.socials.github.username;

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      // GitHub rejects requests without a User-Agent outright.
      "User-Agent": `${username}-portfolio`,
    };

    // Optional by design — see constraint 2 above.
    const token = process.env.GITHUB_TOKEN;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed&type=owner`,
      {
        headers,
        cache: "force-cache",
        next: { revalidate: REVALIDATE_SECONDS, tags: ["github"] },
      },
    );

    // Covers 404 (renamed account), 403/429 (rate limit) and 5xx alike.
    if (!response.ok) return unavailable();

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) return unavailable();

    const repos = payload as GitHubRepo[];

    // Forks are someone else's work; they'd distort both the language tally and
    // "last push" (a fork records the upstream's push date on creation).
    const owned = repos.filter((repo) => repo.fork !== true);

    const publicRepos = repos.filter((repo) => repo.private !== true).length;

    /* ── last push ──────────────────────────────────────────────────────────
       `sort=pushed` already returns descending order, but ordering is the
       API's promise, not ours — pick the max explicitly so a change upstream
       can't silently show a stale repo. */
    let lastPush: GitHubActivity["lastPush"] = null;
    let lastPushMs = -Infinity;

    for (const repo of owned) {
      if (typeof repo.name !== "string" || typeof repo.html_url !== "string") {
        continue;
      }
      if (typeof repo.pushed_at !== "string") continue;

      const ms = new Date(repo.pushed_at).getTime();
      if (!Number.isFinite(ms) || ms <= lastPushMs) continue;

      lastPushMs = ms;
      lastPush = {
        name: repo.name,
        url: repo.html_url,
        pushedAt: new Date(ms).toISOString(),
        language: typeof repo.language === "string" ? repo.language : null,
      };
    }

    /* ── top language ───────────────────────────────────────────────────────
       Most frequent non-null `language`. Ties break toward the first seen,
       which — given `sort=pushed` — is the more recently touched language. */
    const counts = new Map<string, number>();
    for (const repo of owned) {
      if (typeof repo.language !== "string" || repo.language.length === 0) {
        continue;
      }
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }

    let topLanguage: string | null = null;
    let topCount = 0;
    for (const [language, count] of counts) {
      if (count > topCount) {
        topCount = count;
        topLanguage = language;
      }
    }

    return { ok: true, publicRepos, lastPush, topLanguage };
  } catch {
    // Network error, aborted request, bad JSON — all the same to the caller.
    return unavailable();
  }
}
