"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Lock, RotateCcw, ShieldCheck, Unlock } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";
import { playClickSound } from "@/lib/sound";
import { cn } from "@/lib/cn";

type VaultPhase = "idle" | "holding" | "encrypted";

const HOLD_DURATION_MS = 1300;
const REDUCED_HOLD_MS = 260;

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionServer(): boolean {
  return false;
}

export function HoldToEncryptPill() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    getReducedMotionServer,
  );

  const [phase, setPhase] = useState<VaultPhase>("idle");
  const timerRef = useRef<number | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const clearHoldTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearHoldTimer();
    };
  }, [clearHoldTimer]);

  const startHold = useCallback(() => {
    if (phase === "encrypted" || phase === "holding") return;
    clearHoldTimer();
    setPhase("holding");

    const duration = reducedMotion ? REDUCED_HOLD_MS : HOLD_DURATION_MS;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      pointerIdRef.current = null;
      setPhase("encrypted");
      playClickSound("confirm");
    }, duration);
  }, [clearHoldTimer, phase, reducedMotion]);

  const cancelHold = useCallback(() => {
    if (phase !== "holding") return;
    clearHoldTimer();
    pointerIdRef.current = null;
    setPhase("idle");
  }, [clearHoldTimer, phase]);

  const handleReset = useCallback(() => {
    clearHoldTimer();
    pointerIdRef.current = null;
    setPhase("idle");
    playClickSound("tick");
  }, [clearHoldTimer]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (phase === "encrypted") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerIdRef.current = e.pointerId;
      startHold();
    },
    [phase, startHold],
  );

  const handlePointerEnd = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (pointerIdRef.current !== e.pointerId) return;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      cancelHold();
    },
    [cancelHold],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key !== " " && e.key !== "Enter") return;
      if (e.key === " ") {
        e.preventDefault();
      }
      if (e.repeat) return;
      startHold();
    },
    [startHold],
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key !== " " && e.key !== "Enter") return;
      cancelHold();
    },
    [cancelHold],
  );

  const isHolding = phase === "holding";
  const isEncrypted = phase === "encrypted";

  const overlayClipPath =
    isHolding || isEncrypted ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)";

  const overlayTransition = isHolding
    ? `clip-path ${reducedMotion ? REDUCED_HOLD_MS : HOLD_DURATION_MS}ms linear`
    : `clip-path ${reducedMotion ? 120 : 200}ms cubic-bezier(0.23, 1, 0.32, 1)`;

  return (
    <div className="surface-panel flex h-full flex-col justify-between rounded-[18px] p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[var(--text-primary)]">
            Asymmetric clip-path
          </p>
          <p className="type-mono-telemetry text-[11px] text-[var(--text-muted)]">
            Ambry · on-device AES-256
          </p>
        </div>

        {isEncrypted ? (
          <button
            type="button"
            onClick={handleReset}
            className="pressable inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 text-xs font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
          >
            <RotateCcw className="h-3 w-3 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Reset</span>
          </button>
        ) : (
          <span className="type-mono-telemetry shrink-0 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
            1.3s / 0.2s
          </span>
        )}
      </div>

      {/* Payload Stage */}
      <div className="mt-4 flex flex-1 flex-col justify-between rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/55 p-3.5">
        {/* File Preview Tile */}
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="type-mono-telemetry text-[11px] text-[var(--text-muted)]">
              Payload
            </span>
            <span
              className={cn(
                "type-mono-telemetry inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium",
                isEncrypted
                  ? "bg-[var(--status-live-soft)] text-[var(--status-live)]"
                  : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]",
              )}
            >
              {isEncrypted ? (
                <>
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  AES-256-GCM
                </>
              ) : isHolding ? (
                "Deriving key…"
              ) : (
                "Plaintext"
              )}
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <code className="type-mono-telemetry truncate text-[13px] font-medium text-[var(--text-primary)]">
              {isEncrypted ? "8f9a...c3e1.enc" : "IMG_4812.jpg"}
            </code>
            <span className="type-mono-telemetry shrink-0 text-[11px] text-[var(--text-muted)]">
              {isEncrypted ? "256-bit DEK" : "4.8 MB"}
            </span>
          </div>

          <p
            role="status"
            aria-live="polite"
            className={cn(
              "type-mono-telemetry mt-2 text-[11px]",
              isEncrypted ? "text-[var(--status-live)]" : "text-[var(--text-muted)]",
            )}
          >
            {isEncrypted
              ? "Encrypted locally · $0 server"
              : isHolding
                ? "Keep holding — release snaps back in 200ms"
                : "IMG_4812.jpg → 8f9a...c3e1.enc"}
          </p>
        </div>

        {/* Hold-to-Encrypt Pill Button with Inverted Clip-Path Overlay */}
        <div className="mt-4">
          <button
            type="button"
            disabled={isEncrypted}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={cancelHold}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onBlur={cancelHold}
            onContextMenu={(e) => e.preventDefault()}
            style={{
              transform: !reducedMotion && isHolding ? "scale(0.97)" : "scale(1)",
              transitionProperty: "transform, border-color",
              transitionDuration: "160ms",
              transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
            }}
            className={cn(
              "relative flex h-11 w-full select-none items-center justify-center overflow-hidden rounded-[12px] border text-[13px] font-medium",
              isEncrypted
                ? "cursor-default border-[var(--status-live)]/35 bg-[var(--status-live-soft)] text-[var(--status-live)]"
                : "cursor-pointer border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]",
            )}
          >
            {/* Base Layer */}
            <span className="relative z-[1] flex items-center gap-2">
              {isEncrypted ? (
                <>
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vault locked locally</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <span>Hold to encrypt</span>
                </>
              )}
            </span>

            {/* Inverted Fill Layer clipped via asymmetric inset() */}
            {!isEncrypted && (
              <span
                aria-hidden="true"
                style={{
                  clipPath: overlayClipPath,
                  transition: overlayTransition,
                }}
                className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center gap-2 bg-[var(--accent-solid)] text-[var(--accent-foreground)]"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Encrypting locally…</span>
              </span>
            )}
          </button>

          <p className="type-mono-telemetry mt-2 text-center text-[11px] text-[var(--text-muted)]">
            {isEncrypted
              ? "Zero plaintext leaves Android RAM"
              : "Press & hold pointer, Space, or Enter"}
          </p>
        </div>
      </div>
    </div>
  );
}
