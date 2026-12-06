export type ThemeMode = "light" | "dark" | "blue";

export const THEME_ORDER: readonly ThemeMode[] = ["light", "dark", "blue"];

export const APPLE_SPRING_CRISP = {
  type: "spring" as const,
  duration: 0.36,
  bounce: 0,
};

export const APPLE_SPRING_MOMENTUM = {
  type: "spring" as const,
  duration: 0.44,
  bounce: 0.18,
};

export const EASE_OUT_STRONG: [number, number, number, number] = [0.23, 1, 0.32, 1];
export const EASE_DRAWER: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isFinePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/** Apple Designing Fluid Interfaces exponential momentum projection */
export function projectMomentum(velocityPxPerSec: number, decelerationRate = 0.998): number {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Apple rubber-band boundary damping */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

type DocumentWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export function readStoredTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "blue" || attr === "light") return attr;
  return "light";
}

export function applyThemeWithTransition(
  nextTheme: ThemeMode,
  origin?: { x: number; y: number },
) {
  if (typeof document === "undefined") return;

  const commit = () => {
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("vikashintech-theme", nextTheme);
    } catch {
      // Storage unavailable
    }
    window.dispatchEvent(new CustomEvent<ThemeMode>("vikash:theme-changed", { detail: nextTheme }));
  };

  if (prefersReducedMotion()) {
    commit();
    return;
  }

  const doc = document as DocumentWithVT;
  if (typeof doc.startViewTransition === "function") {
    if (origin) {
      document.documentElement.style.setProperty("--vt-x", `${origin.x}px`);
      document.documentElement.style.setProperty("--vt-y", `${origin.y}px`);
    }
    doc.startViewTransition(commit);
    return;
  }

  commit();
}
