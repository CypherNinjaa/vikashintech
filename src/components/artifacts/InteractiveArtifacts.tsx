"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, Box, HardDrive, SlidersHorizontal, Sparkles } from "lucide-react";
import { DraggableCardDeck } from "@/components/artifacts/DraggableCardDeck";
import { HoldToEncryptPill } from "@/components/artifacts/HoldToEncryptPill";
import { LocalFirstBench } from "@/components/lab/LocalFirstBench";
import { playClickSound } from "@/lib/sound";

const ThreeFlipbookCanvas = dynamic(
  () =>
    import("@/components/lab/ThreeFlipbookCanvas").then(
      (mod) => mod.ThreeFlipbookCanvas,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] w-full items-center justify-center bg-[var(--bg-surface-subtle)] px-6">
        <span className="type-mono-telemetry text-xs text-[var(--text-muted)]">
          Loading Three.js GLSL shader sheet…
        </span>
      </div>
    ),
  },
);

export interface InteractiveArtifactsProps {
  expanded?: boolean;
}

export function InteractiveArtifacts({ expanded = false }: InteractiveArtifactsProps) {
  const [shaderLaunched, setShaderLaunched] = useState(expanded);

  const handleLaunchShader = () => {
    playClickSound("soft");
    setShaderLaunched(true);
  };

  return (
    <section id="artifacts" aria-labelledby="artifacts-heading">
      {/* Section Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal
            className="h-[18px] w-[18px] stroke-[1.7] text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <h2
            id="artifacts-heading"
            className="font-hand text-[26px] leading-none text-[var(--text-primary)]"
          >
            artifacts
          </h2>
        </div>

        {!expanded && (
          <Link
            href="/lab"
            className="inline-flex items-center gap-1 text-sm text-[var(--text-secondary)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
          >
            <span>Open full playground</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          </Link>
        )}
      </div>

      <p className="mt-2 text-[15px] leading-relaxed text-[var(--text-secondary)]">
        Playable interfaces and system sandboxes distilled from my shipped builds — drag physics, asymmetric clip-path timing, local-first writes, and a lazy-loaded GLSL shader.
      </p>

      {/* Playable Bento Stack */}
      <div className="mt-6 space-y-5">
        {/* Row 1: Two tactile micro-interactions */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DraggableCardDeck />
          <HoldToEncryptPill />
        </div>

        {/* Row 2: Study OS Local-First Storage Sandbox */}
        <div className="surface-panel overflow-hidden rounded-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <HardDrive className="h-3.5 w-3.5 text-[var(--status-live)]" aria-hidden="true" />
              <span className="text-[13px] font-medium text-[var(--text-primary)]">
                Study OS · Local-first persistence
              </span>
            </div>
            <span className="type-mono-telemetry text-[11px] text-[var(--text-muted)]">
              IndexedDB + File System Access JSON
            </span>
          </div>
          <LocalFirstBench />
        </div>

        {/* Row 3: Lazy-Loaded Three.js 3D Shader Sheet */}
        <div className="surface-panel overflow-hidden rounded-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/70 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <Box className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span className="text-[13px] font-medium text-[var(--text-primary)]">
                Three.js · 3D GLSL shader sheet
              </span>
            </div>
            <span className="type-mono-telemetry text-[11px] text-[var(--text-muted)]">
              {shaderLaunched ? "WebGL active · code-split" : "0 KB WebGL until launched"}
            </span>
          </div>

          {shaderLaunched ? (
            <ThreeFlipbookCanvas />
          ) : (
            <div className="flex flex-col items-start justify-between gap-5 bg-[var(--bg-surface)] px-5 py-6 sm:flex-row sm:items-center sm:px-6">
              <div className="max-w-md">
                <p className="text-[15px] font-medium text-[var(--text-primary)]">
                  Cylindrical page-curl shader from Study Schedule
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Custom GLSL vertex displacement with analytical normals and theme-synced blueprint sheets. Code-split behind a manual trigger so initial page loads stay fast.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLaunchShader}
                className="pressable inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-4 text-sm font-medium text-[var(--accent-foreground)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--accent-hover)]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Launch 3D shader sheet</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
