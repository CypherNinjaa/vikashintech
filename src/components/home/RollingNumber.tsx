"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return prefersReducedMotion();
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function RollingNumber({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
}) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const [entered, setEntered] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  useEffect(() => {
    if (reducedMotion || entered) return;
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: "80px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [entered, reducedMotion]);

  const formatted = String(Math.max(0, Math.floor(value)));

  if (reducedMotion) {
    return (
      <span className="inline-flex items-center tabular-nums">
        {formatted}
        {suffix}
      </span>
    );
  }

  return (
    <span
      ref={rootRef}
      className="inline-flex items-center tabular-nums"
    >
      <span className="sr-only">
        {formatted}
        {suffix}
      </span>
      <span className="inline-flex items-center" aria-hidden="true">
        {formatted.split("").map((char, index) => {
          const digit = Number(char);
          if (Number.isNaN(digit)) {
            return <span key={`${index}-${char}`}>{char}</span>;
          }
          const targetDigit = entered ? digit : 0;
          return (
            <span
              key={`${index}-${char}`}
              className="relative inline-block h-[1.25em] overflow-hidden leading-[1.25em]"
            >
              <span
                className="block"
                style={{
                  transform: `translateY(-${targetDigit * 1.25}em)`,
                  transitionProperty: "transform",
                  transitionDuration: "550ms",
                  transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
                  transitionDelay: `${index * 45}ms`,
                }}
              >
                {DIGITS.map((n) => (
                  <span
                    key={n}
                    className="block h-[1.25em] text-center leading-[1.25em]"
                  >
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
        {suffix ? <span className="leading-[1.25em]">{suffix}</span> : null}
      </span>
    </span>
  );
}
