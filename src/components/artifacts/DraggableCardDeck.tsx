"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { projects, type ProjectCaseStudy } from "@/lib/projects";
import {
  APPLE_SPRING_CRISP,
  APPLE_SPRING_MOMENTUM,
  EASE_OUT_STRONG,
  prefersReducedMotion,
  projectMomentum,
  rubberband,
} from "@/lib/motion";
import { playClickSound } from "@/lib/sound";
import { cn } from "@/lib/cn";

interface PointerSample {
  x: number;
  y: number;
  t: number;
}

interface DragSession {
  active: boolean;
  pointerId: number | null;
  grabOffsetX: number;
  grabOffsetY: number;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  history: PointerSample[];
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionServer(): boolean {
  return false;
}

const SCHOOL_ROLES = [
  { role: "Admin", scope: "Rosters · Exams" },
  { role: "Teacher", scope: "Attendance · Grades" },
  { role: "Student", scope: "Timetable · Results" },
  { role: "Parent", scope: "Progress · Alerts" },
] as const;

function CardVisual({ project }: { project: ProjectCaseStudy }) {
  if (project.screenshot) {
    return (
      <div
        className="relative h-[136px] w-full overflow-hidden rounded-[12px] border border-[var(--border-subtle)] p-2.5"
        style={{ backgroundColor: project.stageVar }}
      >
        <div className="h-full w-full overflow-hidden rounded-[8px] border border-[var(--border-subtle)]/80 bg-[var(--bg-surface)] shadow-[0_8px_20px_-10px_rgba(10,10,10,0.28)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.screenshot}
            alt={`${project.name} interface preview`}
            draggable={false}
            className="h-full w-full object-cover object-top select-none"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex h-[136px] w-full flex-col justify-between overflow-hidden rounded-[12px] border border-[var(--border-subtle)] p-3"
      style={{ backgroundColor: project.stageVar }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="type-mono-telemetry inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-primary)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
          Clerk RBAC · 4 Roles
        </span>
        <span className="type-mono-telemetry rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
          PostgreSQL
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {SCHOOL_ROLES.map((item) => (
          <div
            key={item.role}
            className="rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-2 py-1.5"
          >
            <p className="text-[11px] font-medium leading-tight text-[var(--text-primary)]">
              {item.role}
            </p>
            <p className="type-mono-telemetry truncate text-[10px] text-[var(--text-muted)]">
              {item.scope}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DraggableCardDeck() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    getReducedMotionServer,
  );

  const [order, setOrder] = useState<number[]>(() => projects.map((_, idx) => idx));
  const [isDragging, setIsDragging] = useState(false);
  const [dragHint, setDragHint] = useState<string>("Drag or flick card");

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-10, 0, 10]);
  const dragLift = useTransform(x, [-160, 0, 160], [1, 0, 1]);
  const nextCardScale = useTransform(dragLift, [0, 1], [0.955, 0.992]);
  const nextCardY = useTransform(dragLift, [0, 1], [10, 2]);

  const animXRef = useRef<AnimationPlaybackControls | null>(null);
  const animYRef = useRef<AnimationPlaybackControls | null>(null);
  const flingTimerRef = useRef<number | null>(null);

  const dragRef = useRef<DragSession>({
    active: false,
    pointerId: null,
    grabOffsetX: 0,
    grabOffsetY: 0,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    history: [],
  });

  const stopActiveAnimations = useCallback(() => {
    animXRef.current?.stop();
    animYRef.current?.stop();
    animXRef.current = null;
    animYRef.current = null;
    if (flingTimerRef.current !== null) {
      window.clearTimeout(flingTimerRef.current);
      flingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopActiveAnimations();
    };
  }, [stopActiveAnimations]);

  const cycleTopCard = useCallback(
    (direction: 1 | -1 = 1, releaseVelocityX = 0) => {
      stopActiveAnimations();
      playClickSound("soft");

      if (reducedMotion) {
        x.set(0);
        y.set(0);
        setOrder((prev) => [...prev.slice(1), prev[0]]);
        setDragHint("Cycled to back");
        return;
      }

      const exitTarget = direction * 235;
      animXRef.current = animate(x, exitTarget, {
        duration: 0.16,
        ease: EASE_OUT_STRONG,
        velocity: releaseVelocityX,
      });

      flingTimerRef.current = window.setTimeout(() => {
        flingTimerRef.current = null;
        x.set(0);
        y.set(0);
        setOrder((prev) => [...prev.slice(1), prev[0]]);
        setDragHint("Drag or flick card");
      }, 150);
    },
    [reducedMotion, stopActiveAnimations, x, y],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;

      // Interrupt any running snap-back spring immediately from live on-screen values
      stopActiveAnimations();
      e.currentTarget.setPointerCapture(e.pointerId);

      const rect = e.currentTarget.getBoundingClientRect();
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        grabOffsetX: e.clientX - rect.left,
        grabOffsetY: e.clientY - rect.top,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: x.get(),
        originY: y.get(),
        history: [{ x: e.clientX, y: e.clientY, t: performance.now() }],
      };

      setIsDragging(true);
      setDragHint("Tracking 1:1 pointer");
    },
    [stopActiveAnimations, x, y],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const session = dragRef.current;
      if (!session.active || session.pointerId !== e.pointerId) return;

      const rawDx = e.clientX - session.startClientX;
      const rawDy = e.clientY - session.startClientY;

      const nextX = session.originX + rawDx;
      const dampedY = rubberband(session.originY + rawDy, 88, 0.55);

      x.set(nextX);
      y.set(dampedY);

      const now = performance.now();
      session.history.push({ x: e.clientX, y: e.clientY, t: now });
      // Retain a ~100ms sliding velocity window
      while (session.history.length > 2 && now - session.history[0].t > 105) {
        session.history.shift();
      }

      if (Math.abs(nextX) > 78) {
        setDragHint("Release to cycle");
      } else {
        setDragHint("Tracking 1:1 pointer");
      }
    },
    [x, y],
  );

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const session = dragRef.current;
      if (!session.active || session.pointerId !== e.pointerId) return;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      session.active = false;
      session.pointerId = null;
      setIsDragging(false);

      // Compute release velocity from pointer history
      let vx = 0;
      let vy = 0;
      const samples = session.history;
      if (samples.length >= 2) {
        const oldest = samples[0];
        const newest = samples[samples.length - 1];
        const dtSec = Math.max((newest.t - oldest.t) / 1000, 0.008);
        vx = (newest.x - oldest.x) / dtSec;
        vy = (newest.y - oldest.y) / dtSec;
      }

      const currentX = x.get();
      const projectedX = currentX + projectMomentum(vx, 0.998);
      const shouldFlick = Math.abs(projectedX) > 155 || Math.abs(currentX) > 88;

      if (shouldFlick) {
        const direction: 1 | -1 = projectedX >= 0 ? 1 : -1;
        cycleTopCard(direction, vx);
        return;
      }

      // Snap back with velocity handoff
      setDragHint("Drag or flick card");
      if (reducedMotion) {
        x.set(0);
        y.set(0);
        return;
      }

      animXRef.current = animate(x, 0, {
        ...APPLE_SPRING_MOMENTUM,
        velocity: vx,
      });
      animYRef.current = animate(y, 0, {
        ...APPLE_SPRING_MOMENTUM,
        velocity: vy,
      });
    },
    [cycleTopCard, reducedMotion, x, y],
  );

  const frontIndex = order[0];
  const displayNumber = frontIndex + 1;

  return (
    <div className="surface-panel flex h-full flex-col justify-between rounded-[18px] p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[var(--text-primary)]">
            Fluid card stack
          </p>
          <p className="type-mono-telemetry text-[11px] text-[var(--text-muted)]">
            {dragHint}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className="type-mono-telemetry text-xs tabular-nums text-[var(--text-muted)]"
            aria-live="polite"
          >
            {displayNumber} / {projects.length}
          </span>
          <button
            type="button"
            onClick={() => cycleTopCard(1, 320)}
            className="pressable inline-flex h-7 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 text-xs font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
          >
            <span>Next card</span>
            <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Deck Stage */}
      <div className="relative mt-4 h-[238px] w-full overflow-hidden rounded-[14px] bg-[var(--bg-surface-subtle)]/55 px-3 pt-2.5 pb-6">
        <div className="relative mx-auto h-full max-w-[300px]">
          {order
            .slice(0, 4)
            .reverse()
            .map((projectIdx) => {
              const stackPos = order.indexOf(projectIdx);
              const project = projects[projectIdx];
              const isFront = stackPos === 0;
              const isSecond = stackPos === 1;

              const restScale = 1 - stackPos * 0.045;
              const restY = stackPos * 10;
              const restOpacity = stackPos === 3 ? 0.32 : 1 - stackPos * 0.14;

              if (isFront) {
                return (
                  <motion.div
                    key={project.slug}
                    style={{
                      x,
                      y,
                      rotate: reducedMotion ? 0 : rotate,
                      zIndex: 10,
                    }}
                    initial={reducedMotion ? { opacity: 0.92 } : { scale: 0.96, y: 8, opacity: 0.85 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={reducedMotion ? { duration: 0.14 } : APPLE_SPRING_CRISP}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishDrag}
                    onPointerCancel={finishDrag}
                    className={cn(
                      "absolute inset-x-0 top-0 touch-none select-none rounded-[15px] border border-[var(--border-strong)]/80 bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-card)]",
                      isDragging ? "cursor-grabbing shadow-[var(--shadow-frame)]" : "cursor-grab",
                    )}
                  >
                    <CardVisual project={project} />
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                          {project.name}
                        </p>
                        <p className="type-mono-telemetry truncate text-[11px] text-[var(--text-muted)]">
                          {project.commitsLabel} · {project.status}
                        </p>
                      </div>
                      <Link
                        href={`/work/${project.slug}`}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="pressable inline-flex h-7 shrink-0 items-center gap-1 rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 text-[11px] font-medium text-[var(--text-secondary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
                      >
                        <span>Case</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={project.slug}
                  aria-hidden="true"
                  style={
                    isSecond && !reducedMotion
                      ? {
                          scale: nextCardScale,
                          y: nextCardY,
                          zIndex: 10 - stackPos,
                        }
                      : {
                          zIndex: 10 - stackPos,
                        }
                  }
                  animate={{
                    scale: restScale,
                    y: restY,
                    opacity: restOpacity,
                  }}
                  transition={reducedMotion ? { duration: 0.14 } : APPLE_SPRING_MOMENTUM}
                  className="pointer-events-none absolute inset-x-0 top-0 select-none rounded-[15px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-[var(--shadow-card)]"
                >
                  <CardVisual project={project} />
                  <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-[var(--text-primary)]">
                        {project.name}
                      </p>
                      <p className="type-mono-telemetry truncate text-[11px] text-[var(--text-muted)]">
                        {project.commitsLabel} · {project.status}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
