"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export function CaseStudyProgressRail() {
  const railRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const bar = barRef.current;
      if (!bar) return;

      const reduced = prefersReducedMotion();

      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: reduced ? true : 0.4,
            invalidateOnRefresh: true,
          },
        },
      );
    },
    { scope: railRef },
  );

  return (
    <div
      ref={railRef}
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 right-0 left-0 z-40 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left scale-x-0 bg-[var(--accent)] will-change-transform"
      />
    </div>
  );
}
