"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/cn";

/**
 * Playable pixel-art penalty shootout — the reference site's standout feature.
 *
 * Canvas-based, rendered at a fixed low internal resolution and scaled up with
 * `imageSmoothingEnabled = false`, which is what produces real chunky pixels
 * rather than a blurry upscale.
 *
 * Interaction: you are the striker. Pick a direction (←/→ or tap a third of the
 * pitch), press Space/tap to shoot. The keeper dives to a weighted-random side.
 * Score is kept for the session only — nothing is persisted.
 *
 * Deliberately self-contained: one file, no game library, no assets. It stops
 * its own animation loop when scrolled out of view and when the tab is hidden,
 * so it never burns a phone battery in the background.
 */

const W = 200; // internal pixel width
const H = 54; // internal pixel height — a wide strip, like the reference's

type Phase = "idle" | "aiming" | "shooting" | "result";
type Side = "left" | "centre" | "right";

const SIDES: readonly Side[] = ["left", "centre", "right"];

const COLOURS = {
  skyTop: "#0b1b3a",
  skyBottom: "#13306b",
  crowd: ["#1d4ed8", "#f59e0b", "#ef4444", "#e5e7eb", "#22c55e"],
  grass: "#166534",
  grassAlt: "#15803d",
  line: "#e5e7eb",
  post: "#f8fafc",
  kit: "#2563eb",
  keeper: "#ef4444",
  skin: "#f6c89a",
  ball: "#f8fafc",
};

/**
 * The crowd, built once at module scope.
 *
 * This used to seed lazily inside the component, which meant writing to a ref
 * during render — rejected by the React Compiler lint rules, and genuinely
 * wrong (render must be pure). The pattern is deterministic and depends on
 * nothing, so module scope is the honest home for it: computed once per module
 * load, identical on server and client, so it cannot cause a hydration
 * mismatch or shimmer between renders.
 */
const CROWD: readonly { x: number; y: number; c: string }[] = (() => {
  const out: { x: number; y: number; c: string }[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (let y = 1; y < 17; y += 3) {
    for (let x = 2; x < W - 2; x += 3) {
      if (rnd() > 0.45) {
        out.push({
          x,
          y,
          c: COLOURS.crowd[Math.floor(rnd() * COLOURS.crowd.length)],
        });
      }
    }
  }
  return out;
})();

export function PenaltyGame({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [started, setStarted] = useState(false);
  const [score, setScore] = useState({ you: 0, keeper: 0 });
  const [message, setMessage] = useState<string | null>(null);

  // All fast-changing game state lives in a ref: it changes every frame and
  // must not drive React renders. Only ever touched inside effects and event
  // handlers — never during render.
  const game = useRef<{
    phase: Phase;
    aim: number;
    ball: { x: number; y: number; vx: number; vy: number };
    keeper: { x: number; dive: number };
    keeperSide: Side;
    t: number;
    /** Ball travel, interpolated across `total` frames. Null when not in flight. */
    flight: {
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      frame: number;
      total: number;
      target: Side;
    } | null;
  }>({
    phase: "idle",
    aim: 1, // index into SIDES
    ball: { x: W / 2, y: H - 12, vx: 0, vy: 0 },
    keeper: { x: W / 2, dive: 0 },
    keeperSide: "centre",
    t: 0,
    flight: null,
  });

  const shoot = useCallback(() => {
    const g = game.current;
    if (g.phase === "shooting" || g.phase === "result") return;

    const target = SIDES[g.aim];
    // Keeper guesses: slight bias to centre, so corners pay off.
    const roll = Math.random();
    g.keeperSide = roll < 0.28 ? "left" : roll < 0.62 ? "centre" : "right";

    // Ball travel is interpolated to a target point rather than integrated
    // from a velocity. Physics needed tuning at every resolution change and
    // regularly overshot the goal mouth; interpolating always lands exactly
    // where the aim said it would, which is what the player expects.
    const targetX = target === "left" ? 48 : target === "right" ? W - 48 : W / 2;
    g.flight = {
      fromX: g.ball.x,
      fromY: g.ball.y,
      toX: targetX,
      // Slight vertical spread so repeat shots at the same corner don't look
      // like the same shot twice.
      toY: 20 + Math.random() * 10,
      frame: 0,
      total: 22,
      target,
    };
    g.phase = "shooting";
    g.t = 0;

    const saved = g.keeperSide === target;
    window.setTimeout(() => {
      if (saved) {
        setScore((s) => ({ ...s, keeper: s.keeper + 1 }));
        setMessage("SAVED");
      } else {
        setScore((s) => ({ ...s, you: s.you + 1 }));
        setMessage("GOAL");
      }
      game.current.phase = "result";
      window.setTimeout(() => {
        const r = game.current;
        r.phase = "aiming";
        r.ball = { x: W / 2, y: H - 18, vx: 0, vy: 0 };
        r.keeper = { x: W / 2, dive: 0 };
        setMessage(null);
      }, 900);
    }, 380);
  }, []);

  /* ── Input ──────────────────────────────────────────────────────────────── */

  useEffect(() => {
    if (!started) return;

    function onKey(e: KeyboardEvent) {
      const g = game.current;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        g.aim = Math.max(0, g.aim - 1);
        if (g.phase === "idle") g.phase = "aiming";
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        g.aim = Math.min(SIDES.length - 1, g.aim + 1);
        if (g.phase === "idle") g.phase = "aiming";
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        shoot();
      }
    }

    // Only capture keys while the game has focus, so arrow keys still scroll
    // the page for everyone else.
    const node = wrapRef.current;
    node?.addEventListener("keydown", onKey);
    return () => node?.removeEventListener("keydown", onKey);
  }, [started, shoot]);

  /* ── Render loop ────────────────────────────────────────────────────────── */

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.imageSmoothingEnabled = false;

    let raf = 0;
    let visible = true;
    let onScreen = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisibility);

    function px(x: number, y: number, w: number, h: number, c: string) {
      ctx!.fillStyle = c;
      ctx!.fillRect(Math.round(x), Math.round(y), w, h);
    }

    function draw() {
      const g = game.current;
      g.t += 1;

      // Sky
      const sky = ctx!.createLinearGradient(0, 0, 0, 20);
      sky.addColorStop(0, COLOURS.skyTop);
      sky.addColorStop(1, COLOURS.skyBottom);
      ctx!.fillStyle = sky;
      ctx!.fillRect(0, 0, W, 20);

      // Crowd — a slow shimmer so it reads as a stand, not wallpaper.
      for (const p of CROWD) {
        const flick = (g.t + p.x * 3 + p.y * 7) % 170 < 6;
        px(p.x, p.y + (flick ? -1 : 0), 2, 2, p.c);
      }

      // Pitch, with mown stripes
      px(0, 20, W, H - 20, COLOURS.grass);
      for (let x = 0; x < W; x += 16) px(x, 20, 8, H - 20, COLOURS.grassAlt);

      // Goal
      px(40, 15, 120, 2, COLOURS.post); // crossbar
      px(40, 15, 2, 19, COLOURS.post); // left post
      px(158, 15, 2, 19, COLOURS.post); // right post
      // Net
      ctx!.strokeStyle = "rgba(255,255,255,0.18)";
      ctx!.lineWidth = 1;
      for (let x = 44; x < 158; x += 6) {
        ctx!.beginPath();
        ctx!.moveTo(x + 0.5, 17);
        ctx!.lineTo(x + 0.5, 34);
        ctx!.stroke();
      }
      for (let y = 19; y < 34; y += 5) {
        ctx!.beginPath();
        ctx!.moveTo(42, y + 0.5);
        ctx!.lineTo(158, y + 0.5);
        ctx!.stroke();
      }

      // Penalty box + spot
      ctx!.strokeStyle = "rgba(255,255,255,0.5)";
      ctx!.strokeRect(28.5, 35.5, 143, 14);
      px(W / 2 - 1, H - 8, 2, 2, COLOURS.line);

      // Keeper — dives on shot. Drawn as a compact figure high in the goal so
      // it does not sit on top of the aim reticle below it.
      if (g.phase === "shooting" || g.phase === "result") {
        const to =
          g.keeperSide === "left" ? 54 : g.keeperSide === "right" ? W - 54 : W / 2;
        g.keeper.x += (to - g.keeper.x) * 0.24;
        g.keeper.dive = Math.min(1, g.keeper.dive + 0.14);
      }
      const kx = g.keeper.x;
      const lean = Math.round(g.keeper.dive * 3);
      // Arms spread wider as the dive develops.
      const spread = 7 + Math.round(g.keeper.dive * 5);
      px(kx - spread, 20 + lean, spread - 2, 2, COLOURS.keeper); // left arm
      px(kx + 2, 20 + lean, spread - 2, 2, COLOURS.keeper); // right arm
      px(kx - 3, 20 + lean, 6, 6, COLOURS.keeper); // body
      px(kx - 2, 16 + lean, 4, 4, COLOURS.skin); // head

      // Striker, waiting below the spot
      px(W / 2 - 3, H - 9, 6, 5, COLOURS.kit);
      px(W / 2 - 2, H - 13, 4, 4, COLOURS.skin);

      // Aim reticle — drawn in the lower half of the goal mouth, clear of the
      // keeper, so the two never read as a single shape.
      if (g.phase === "aiming" || g.phase === "idle") {
        const side = SIDES[g.aim];
        const ax = side === "left" ? 52 : side === "right" ? W - 52 : W / 2;
        const pulse = (Math.sin(g.t / 9) + 1) / 2;
        ctx!.globalAlpha = 0.45 + pulse * 0.5;
        px(ax - 4, 29, 8, 2, "#fde047");
        px(ax - 1, 26, 2, 8, "#fde047");
        ctx!.globalAlpha = 1;
      }

      // Ball — interpolated flight, so it always lands on the reticle.
      if (g.phase === "shooting" && g.flight) {
        g.flight.frame += 1;
        const p = Math.min(1, g.flight.frame / g.flight.total);
        // Ease-out: fast off the boot, slowing as it arrives.
        const e = 1 - (1 - p) ** 2;
        g.ball.x = g.flight.fromX + (g.flight.toX - g.flight.fromX) * e;
        g.ball.y = g.flight.fromY + (g.flight.toY - g.flight.fromY) * e;
      }
      // Ball reads larger in flight so it stays visible against the goal net.
      const big = g.phase === "shooting";
      px(
        g.ball.x - (big ? 2 : 1),
        g.ball.y - (big ? 2 : 1),
        big ? 4 : 3,
        big ? 4 : 3,
        COLOURS.ball,
      );

      if (visible && onScreen) raf = requestAnimationFrame(draw);
    }

    // Keep rendering even before "start" so the banner is never a dead box.
    raf = requestAnimationFrame(draw);

    // Restart the loop when it comes back into view or the tab refocuses.
    const poke = () => {
      cancelAnimationFrame(raf);
      if (visible && onScreen) raf = requestAnimationFrame(draw);
    };
    const id = window.setInterval(poke, 700);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  /* ── Pointer aiming ─────────────────────────────────────────────────────── */

  function onPointer(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const third = (e.clientX - rect.left) / rect.width;
    game.current.aim = third < 0.34 ? 0 : third < 0.67 ? 1 : 2;
    if (!started) setStarted(true);
    if (game.current.phase === "idle") game.current.phase = "aiming";
    shoot();
  }

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="application"
      aria-label="Penalty shootout mini-game. Use left and right arrow keys to aim, space to shoot."
      onPointerDown={onPointer}
      onFocus={() => setStarted(true)}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-lg border border-line bg-bg select-none",
        "focus-visible:outline-2 focus-visible:outline-accent",
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="block h-auto w-full [image-rendering:pixelated]"
      />

      {/* Scoreboard */}
      <div className="pointer-events-none absolute inset-x-0 top-1.5 flex justify-center">
        <div className="flex items-center gap-1.5 rounded border border-line bg-bg/85 px-2 py-0.5 font-mono text-badge uppercase tracking-[0.1em] backdrop-blur-sm">
          <span className="text-muted">Keeper</span>
          <span className="tabular-nums text-text">{score.keeper}</span>
          <span className="text-faint">:</span>
          <span className="tabular-nums text-text">{score.you}</span>
          <span className="text-muted">You</span>
        </div>
      </div>

      {/* GOAL / SAVED flash */}
      {message ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <span
            className={cn(
              "rounded border px-2.5 py-1 font-mono text-badge uppercase tracking-[0.18em] backdrop-blur-sm",
              message === "GOAL"
                ? "border-live/40 bg-live/15 text-live"
                : "border-line bg-bg/85 text-muted",
            )}
          >
            {message}
          </span>
        </div>
      ) : null}

      {/* Call to play */}
      <div className="pointer-events-none absolute right-1.5 bottom-1.5">
        <span className="rounded border border-line bg-bg/85 px-2 py-0.5 font-mono text-badge uppercase tracking-[0.12em] text-muted backdrop-blur-sm transition-colors group-hover:text-text">
          {started ? "Tap or SPACE to shoot" : "Play me"}
        </span>
      </div>
    </div>
  );
}
