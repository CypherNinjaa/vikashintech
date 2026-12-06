import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { site } from "@/lib/site";
import { InteractiveArtifacts } from "@/components/artifacts/InteractiveArtifacts";
import { AmbryPipelineSim } from "@/components/lab/AmbryPipelineSim";

export const metadata: Metadata = {
  title: "Interactive lab",
  description:
    "Playable UI artifacts and architecture sandboxes by Vikash (vikashintech) — fluid card physics, asymmetric clip-path timing, local-first storage, Three.js GLSL shader, and Ambry TDLib pipeline.",
  openGraph: {
    title: "Interactive lab — vikashintech",
    description:
      "Playable UI artifacts and architecture sandboxes distilled from shipped builds.",
    url: `${site.url}/lab/`,
  },
};

export default function LabPage() {
  return (
    <div className="editorial-shell pt-24 pb-16 sm:pt-28 sm:pb-24">
      <header className="max-w-[60ch]">
        <h1 className="type-section text-[var(--text-primary)]">
          Interactive lab
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
          Live interfaces and architecture sandboxes extracted directly from my shipped builds — touch physics, asymmetric timing, local-first writes, a GLSL page-curl shader, and Ambry&apos;s zero-server encryption flow.
        </p>
      </header>

      <div className="mt-10 sm:mt-12">
        <InteractiveArtifacts expanded />
      </div>

      {/* Ambry Zero-Server Pipeline Simulator */}
      <section
        aria-labelledby="ambry-sim-heading"
        className="mt-10 space-y-3"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 text-[var(--status-live)]"
              aria-hidden="true"
            />
            <h2
              id="ambry-sim-heading"
              className="text-[15px] font-medium text-[var(--text-primary)]"
            >
              Ambry · Zero-server TDLib pipeline
            </h2>
          </div>

          <Link
            href="/work/ambry"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
          >
            <span>Read Ambry case study</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          </Link>
        </div>

        <div className="surface-panel overflow-hidden rounded-[18px]">
          <AmbryPipelineSim />
        </div>
      </section>
    </div>
  );
}
