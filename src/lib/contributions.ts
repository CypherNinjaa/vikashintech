import { site } from "@/data/site";

/**
 * The GitHub contribution calendar — the green grid — for the last year.
 *
 * Three things make this different from `lib/github.ts`, which reads the plain
 * REST API:
 *
 *  1. **A token is mandatory.** The contribution calendar is exposed *only*
 *     through GitHub's GraphQL API (`/graphql`), and that endpoint rejects
 *     every unauthenticated request with a 401 — there is no anonymous tier to
 *     fall back to. No `GITHUB_TOKEN`, no calendar. We don't even send the
 *     request in that case; a guaranteed 401 is not worth a round trip.
 *
 *  2. **It still never throws.** Same contract as `getGitHubActivity`: every
 *     failure path — missing token, non-2xx, GraphQL `errors`, a suspended or
 *     renamed account, malformed JSON, an unexpected shape, a network fault —
 *     collapses to the single degraded value. Callers branch on one boolean.
 *
 *  3. **Cached explicitly.** `fetch` is NOT cached by default in this Next
 *     version, so `cache: "force-cache"` is passed by hand. Per the fetch docs
 *     that opt-in is also what makes a `POST` carrying an `Authorization`
 *     header cacheable at all — both are excluded from the automatic cache.
 *     The `github` tag lets a webhook bust it early via `revalidateTag`.
 */

export type ContributionDay = {
  /** `YYYY-MM-DD`, exactly as GitHub returns it. Never re-parsed here. */
  date: string;
  count: number;
};

export type ContributionWeek = {
  /**
   * Sunday-first, but **not** guaranteed to be seven long: the first and last
   * weeks of the window are clipped to the year boundary. Renderers must place
   * days by weekday rather than by array index.
   */
  days: ContributionDay[];
};

export type ContributionData = {
  /** False if anything at all went wrong, including "no token configured". */
  ok: boolean;
  /** GitHub's own total for the window. Null whenever `ok` is false. */
  total: number | null;
  weeks: ContributionWeek[];
};

/** The one degraded value. A factory, so no caller can mutate a shared object. */
function unavailable(): ContributionData {
  return { ok: false, total: null, weeks: [] };
}

/**
 * The calendar lives four levels deep and GitHub's schema is not ours, so the
 * response is walked as `unknown` rather than cast. A shape change upstream
 * degrades the section instead of throwing past the try/catch into the render.
 */
const QUERY =
  "query($login:String!){ user(login:$login){ contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } } } }";

const REVALIDATE_SECONDS = 3600;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function getContributions(): Promise<ContributionData> {
  try {
    // Constraint 1: without a token there is no anonymous path to try.
    const token = process.env.GITHUB_TOKEN;
    if (!token) return unavailable();

    const username = site.socials.github.username;

    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        // GitHub rejects requests without a User-Agent outright.
        "User-Agent": `${username}-portfolio`,
      },
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
      cache: "force-cache",
      next: { revalidate: REVALIDATE_SECONDS, tags: ["github"] },
    });

    // 401 (bad/expired token), 403 (missing scope), 429, 5xx — all the same.
    if (!response.ok) return unavailable();

    const payload: unknown = await response.json();
    if (!isRecord(payload)) return unavailable();

    /* GraphQL answers 200 even when it failed: a bad login comes back as
       `{ data: { user: null }, errors: [...] }`. Both have to be checked. */
    if (Array.isArray(payload.errors) && payload.errors.length > 0) {
      return unavailable();
    }

    const data = payload.data;
    if (!isRecord(data)) return unavailable();

    const user = data.user;
    if (!isRecord(user)) return unavailable();

    const collection = user.contributionsCollection;
    if (!isRecord(collection)) return unavailable();

    const calendar = collection.contributionCalendar;
    if (!isRecord(calendar)) return unavailable();

    const rawWeeks = calendar.weeks;
    if (!Array.isArray(rawWeeks)) return unavailable();

    const weeks: ContributionWeek[] = [];

    for (const rawWeek of rawWeeks) {
      if (!isRecord(rawWeek)) continue;

      const rawDays = rawWeek.contributionDays;
      if (!Array.isArray(rawDays)) continue;

      const days: ContributionDay[] = [];

      for (const rawDay of rawDays) {
        if (!isRecord(rawDay)) continue;

        const { date, contributionCount } = rawDay;
        if (typeof date !== "string" || date.length === 0) continue;
        if (typeof contributionCount !== "number") continue;
        if (!Number.isFinite(contributionCount)) continue;

        // Clamp rather than drop: a negative count is nonsense, but losing the
        // cell would shift every later day into the wrong weekday column.
        days.push({ date, count: Math.max(0, Math.trunc(contributionCount)) });
      }

      // An entirely unreadable week is dropped; a week is a whole column, so
      // this costs alignment nothing.
      if (days.length > 0) weeks.push({ days });
    }

    // A calendar with no readable days is a failure, not an empty year — an
    // account with zero contributions still returns 53 weeks of zeroes.
    if (weeks.length === 0) return unavailable();

    const rawTotal = calendar.totalContributions;
    const total =
      typeof rawTotal === "number" && Number.isFinite(rawTotal)
        ? Math.max(0, Math.trunc(rawTotal))
        : null;

    return { ok: true, total, weeks };
  } catch {
    // Network error, aborted request, bad JSON — all the same to the caller.
    return unavailable();
  }
}
