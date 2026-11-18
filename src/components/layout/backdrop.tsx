import { site } from "@/data/site";

/**
 * The textured margins either side of the 760px column, plus the decorative
 * margin art: a neon "HIRE ME" and drifting bubbles.
 *
 * All of it is `aria-hidden` and `pointer-events-none` — it is atmosphere, and
 * it must never intercept a click or be read aloud. Everything is hidden below
 * `lg`, where there is no margin to decorate and the bandwidth is better spent
 * on content.
 *
 * The hatch is a 1px-every-5px repeating gradient, matching the reference.
 */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      {/* Scanline texture across the whole viewport; the column sits on top of
          it with an opaque background, so it only reads in the margins. */}
      <div className="hatch absolute inset-0 opacity-20" />

      {/* A soft vignette so the margins recede rather than compete. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--bg)_100%)] opacity-70" />

      {/* Neon HIRE ME — left margin, vertically near the top third. */}
      {site.availability.open ? (
        <div className="absolute top-[22%] left-[6%] hidden -rotate-6 lg:block xl:left-[10%]">
          <span className="neon font-mono text-xl font-medium tracking-[0.18em] sm:text-2xl">
            HIRE ME
          </span>
        </div>
      ) : null}

      {/* Drifting bubbles. Fixed positions and staggered delays — deterministic,
          so they never reshuffle between renders or hydration. */}
      {[
        { top: "12%", right: "7%", size: "size-10", delay: "0s" },
        { top: "44%", left: "9%", size: "size-7", delay: "1.4s" },
        { top: "61%", right: "11%", size: "size-9", delay: "2.6s" },
        { top: "82%", left: "6%", size: "size-6", delay: "3.8s" },
      ].map((b, i) => (
        <div
          key={i}
          style={{ top: b.top, left: b.left, right: b.right, animationDelay: b.delay }}
          className={`absolute hidden animate-float rounded-full border border-accent/30 bg-accent/10 backdrop-blur-sm lg:block ${b.size}`}
        />
      ))}
    </div>
  );
}
