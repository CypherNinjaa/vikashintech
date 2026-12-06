"use client";

/**
 * Synthesized Web Audio micro-ticks (opt-in sound toggle, muted by default).
 * Follows Apple's Causality + Harmony + Utility rules — zero audio asset downloads.
 */

const SOUND_KEY = "vikashintech-sound";

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function setSoundEnabled(next: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SOUND_KEY, next ? "on" : "off");
  } catch {
    // Ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<boolean>("vikash:sound-changed", { detail: next }));
  if (next) {
    playClickSound("soft");
  }
}

export function playClickSound(kind: "tick" | "soft" | "confirm" = "tick"): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === "confirm") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.065);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.095);
    return;
  }

  osc.type = "triangle";
  const freq = kind === "soft" ? 420 : 620;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.024);
  gain.gain.setValueAtTime(kind === "soft" ? 0.035 : 0.03, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

  osc.start(now);
  osc.stop(now + 0.03);
}
