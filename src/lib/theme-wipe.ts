/**
 * The theme wipe.
 *
 * Light/dark swaps as a clip-path circle expanding from exactly where you
 * clicked, rather than a jarring flash. Mechanics:
 *
 *   1. Snapshot the page with the View Transitions API.
 *   2. Suppress the default cross-fade (done in globals.css).
 *   3. Animate `clip-path` on ::view-transition-new(root) from a 0px circle at
 *      the click point out to a radius that covers the furthest corner.
 *
 * The old frame sits still underneath and is revealed through the opening
 * circle — so it reads as the new theme being *poured* over the old one.
 *
 * Degrades to an instant swap where View Transitions are unsupported (Firefox
 * at time of writing) and where the visitor asked for reduced motion.
 */

const DURATION = 650;
const EASING = "cubic-bezier(0.16, 1, 0.3, 1)";

type WipeOrigin = { x: number; y: number };

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Returns the bound API when available, else null. Returning the function
 * rather than a boolean is what lets TypeScript narrow it at the call site.
 */
function viewTransitionApi() {
  if (typeof document === "undefined") return null;
  const start = document.startViewTransition;
  return typeof start === "function" ? start.bind(document) : null;
}

/**
 * Radius needed to cover the whole viewport from an arbitrary origin —
 * the distance to the furthest corner.
 */
function coveringRadius({ x, y }: WipeOrigin) {
  const { innerWidth: w, innerHeight: h } = window;
  return Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
}

/**
 * @param origin  Click coordinates in viewport space. Falls back to the centre
 *                when the toggle is activated by keyboard (no pointer position).
 * @param apply   Flips the theme. Must be synchronous — it is wrapped in
 *                `flushSync` by the caller so the DOM has already updated by the
 *                time the transition captures the "new" snapshot.
 */
export function wipeTheme(origin: WipeOrigin | null, apply: () => void) {
  const startViewTransition = viewTransitionApi();

  if (!startViewTransition || prefersReducedMotion()) {
    apply();
    return;
  }

  const point: WipeOrigin = origin ?? {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };

  const transition = startViewTransition(apply);

  transition.ready
    .then(() => {
      const r = coveringRadius(point);
      const from = `circle(0px at ${point.x}px ${point.y}px)`;
      const to = `circle(${r}px at ${point.x}px ${point.y}px)`;

      document.documentElement.animate(
        { clipPath: [from, to] },
        {
          duration: DURATION,
          easing: EASING,
          fill: "forwards",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    })
    .catch(() => {
      /* A transition can be skipped (e.g. another starts mid-flight).
         The theme has already been applied, so there is nothing to recover. */
    });
}
