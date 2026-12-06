"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CheckCircle2,
  Circle,
  HardDriveUpload,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { prefersReducedMotion } from "@/lib/motion";

type PipelineMode = "backup" | "stream";

interface PipelineStage {
  id: string;
  step: number;
  title: string;
  shortLabel: string;
  subsystem: string;
  zone: "device" | "transport";
  payload: string;
  latencyMs: number;
  logLine: string;
}

const BACKUP_STAGES: readonly PipelineStage[] = [
  {
    id: "backup-1",
    step: 1,
    title: "1. Media Capture & SHA-256",
    shortLabel: "Media & SHA-256",
    subsystem: "Android MediaStore · Rust",
    zone: "device",
    payload: "412.6 MB · 4K HEVC",
    latencyMs: 14,
    logLine:
      "Hashed IMG_8421.MP4 (412.6 MB) -> sha256:9f4c...b2a8; deduplication miss, generated 256px WebP thumb on-device.",
  },
  {
    id: "backup-2",
    step: 2,
    title: "2. Per-File AES-GCM Key",
    shortLabel: "AES-GCM Key",
    subsystem: "On-Device Vault Crypto",
    zone: "device",
    payload: "256-bit DEK · 96-bit IV",
    latencyMs: 22,
    logLine:
      "Derived per-file AES-256-GCM key and wrapped DEK under Argon2id master vault key. Zero plaintext leaves RAM.",
  },
  {
    id: "backup-3",
    step: 3,
    title: "3. Drift SQLite Master Index",
    shortLabel: "Drift SQLite",
    subsystem: "Local Authoritative DB",
    zone: "device",
    payload: "EXIF + DEK Row · 1.4 KB",
    latencyMs: 3,
    logLine:
      "Committed asset hash, wrapped DEK, EXIF metadata, and timeline index row to local Drift SQLite database.",
  },
  {
    id: "backup-4",
    step: 4,
    title: "4. Kotlin TDLib Chunk Dispatch",
    shortLabel: "Kotlin TDLib",
    subsystem: "Native TDLib Transport",
    zone: "transport",
    payload: "412.6 MB ciphertext",
    latencyMs: 186,
    logLine:
      "Streamed encrypted payload via custom Kotlin TDLib bridge to private Telegram Vault channel (up to 2 GB native).",
  },
  {
    id: "backup-5",
    step: 5,
    title: "5. Pinned System Snapshot",
    shortLabel: "System Snapshot",
    subsystem: "Private Recovery Channel",
    zone: "transport",
    payload: "Encrypted DB Diff · 68 KB",
    latencyMs: 41,
    logLine:
      "Pinned encrypted SQLite snapshot delta to private System channel for deterministic passphrase-only phone restore.",
  },
];

const STREAM_STAGES: readonly PipelineStage[] = [
  {
    id: "stream-1",
    step: 1,
    title: "1. Native Video Player Range Request",
    shortLabel: "Range Request",
    subsystem: "Android ExoPlayer",
    zone: "device",
    payload: "bytes=148897792-150994943",
    latencyMs: 1,
    logLine:
      "Timeline scrub to 01:42 -> ExoPlayer issued GET /stream/8421 with HTTP Range: bytes=148897792-150994943.",
  },
  {
    id: "stream-2",
    step: 2,
    title: "2. Local 127.0.0.1 Proxy",
    shortLabel: "127.0.0.1 Proxy",
    subsystem: "In-Process Loopback HTTP",
    zone: "device",
    payload: "Block #2,272 · 2.0 MB",
    latencyMs: 2,
    logLine:
      "Loopback proxy aligned byte range to AES-GCM chunk offset and resolved wrapped DEK from Drift SQLite.",
  },
  {
    id: "stream-3",
    step: 3,
    title: "3. TDLib Byte-Range Fetch",
    shortLabel: "TDLib Range Fetch",
    subsystem: "Kotlin TDLib Offset Read",
    zone: "transport",
    payload: "2.0 MB ciphertext slice",
    latencyMs: 64,
    logLine:
      "Fetched only the requested 2.0 MB encrypted slice from private Vault channel without downloading full 412.6 MB clip.",
  },
  {
    id: "stream-4",
    step: 4,
    title: "4. On-the-Fly Decrypt & Render",
    shortLabel: "Decrypt & Render",
    subsystem: "Streaming Cipher -> Surface",
    zone: "device",
    payload: "206 Partial · 0 B temp disk",
    latencyMs: 11,
    logLine:
      "Verified GCM authentication tag and piped plaintext frames straight to hardware decoder. Temporary disk write: 0 B.",
  },
];

const NODE_WIDTH = 160;
const NODE_HEIGHT = 82;
const NODE_Y = 58;

function getNodeX(index: number, count: number): number {
  const viewWidth = 960;
  const sidePadding = count === 5 ? 28 : 54;
  const usable = viewWidth - sidePadding * 2 - NODE_WIDTH;
  if (count <= 1) return sidePadding;
  return sidePadding + (usable / (count - 1)) * index;
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  return prefersReducedMotion();
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function AmbryPipelineSim() {
  const [mode, setMode] = useState<PipelineMode>("backup");
  const [activeStageIdx, setActiveStageIdx] = useState<number>(-1);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [inspectedIdx, setInspectedIdx] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const timersRef = useRef<number[]>([]);

  const stages = mode === "backup" ? BACKUP_STAGES : STREAM_STAGES;

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const runPipeline = useCallback(
    (nextMode: PipelineMode) => {
      clearScheduledTimers();
      const targetStages =
        nextMode === "backup" ? BACKUP_STAGES : STREAM_STAGES;

      setMode(nextMode);

      if (prefersReducedMotion()) {
        setIsRunning(false);
        setCompletedCount(targetStages.length);
        setActiveStageIdx(targetStages.length - 1);
        setInspectedIdx(targetStages.length - 1);
        return;
      }

      setIsRunning(true);
      setCompletedCount(0);
      setActiveStageIdx(0);
      setInspectedIdx(0);

      const stepDurations =
        nextMode === "backup"
          ? [480, 520, 420, 740, 520]
          : [440, 460, 680, 480];

      let elapsed = 0;

      targetStages.forEach((_, idx) => {
        const startTimer = window.setTimeout(() => {
          setActiveStageIdx(idx);
          setInspectedIdx(idx);
        }, elapsed);
        timersRef.current.push(startTimer);

        elapsed += stepDurations[idx] ?? 500;

        const completeTimer = window.setTimeout(() => {
          setCompletedCount(idx + 1);
          if (idx === targetStages.length - 1) {
            setIsRunning(false);
          }
        }, elapsed);
        timersRef.current.push(completeTimer);
      });
    },
    [clearScheduledTimers],
  );

  const handleReset = useCallback(() => {
    clearScheduledTimers();
    setIsRunning(false);
    setActiveStageIdx(-1);
    setCompletedCount(0);
    setInspectedIdx(0);
  }, [clearScheduledTimers]);

  const displayStage = stages[inspectedIdx] ?? stages[0];
  const hasRun = completedCount > 0 || isRunning;
  const isComplete = !isRunning && completedCount === stages.length;

  const cumulativeLatency = stages
    .slice(0, Math.max(completedCount, isRunning ? activeStageIdx + 1 : 0))
    .reduce((acc, s) => acc + s.latencyMs, 0);

  const statusText = isRunning
    ? `Stage ${activeStageIdx + 1} / ${stages.length} · Transmitting`
    : isComplete
      ? `Verified · ${stages.length} stages complete`
      : "Idle · Ready to simulate";

  return (
    <div className="w-full">
      <style>{`
        @keyframes ambry-signal-flow {
          from { stroke-dashoffset: 140; }
          to { stroke-dashoffset: 0; }
        }
        .ambry-pulse-stroke {
          animation: ambry-signal-flow 900ms linear infinite;
        }
      `}</style>

      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => runPipeline("backup")}
            className={cn(
              "inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
              mode === "backup" || !hasRun
                ? "border-transparent bg-[var(--accent-solid)] text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]",
            )}
          >
            <HardDriveUpload className="h-4 w-4" aria-hidden="true" />
            Simulate 4K clip backup
          </button>

          <button
            type="button"
            onClick={() => runPipeline("stream")}
            className={cn(
              "inline-flex items-center gap-2 rounded-[10px] border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
              mode === "stream" && hasRun
                ? "border-transparent bg-[var(--accent-solid)] text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]",
            )}
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Stream decrypted video
          </button>

          {hasRun && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        <div
          className="type-mono-telemetry inline-flex items-center gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-[var(--text-secondary)]"
          role="status"
          aria-live="polite"
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              isRunning
                ? "bg-[var(--accent)]"
                : isComplete
                  ? "bg-[var(--status-live)]"
                  : "bg-[var(--text-muted)]",
            )}
            aria-hidden="true"
          />
          <span>{statusText}</span>
        </div>
      </div>

      {/* Geometric SVG Topology Diagram */}
      <div className="bg-[var(--bg-surface-subtle)] px-5 py-6 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
            <ShieldCheck
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span>
              {mode === "backup"
                ? "Zero-server backup topology (5 stages)"
                : "Local 127.0.0.1 HTTP Range decryption topology (4 stages)"}
            </span>
          </div>
          <span className="type-mono-telemetry text-[var(--text-muted)]">
            Repo: CypherNinjaa/free-storage
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          <svg
            viewBox="0 0 960 202"
            className="h-auto w-full min-w-[700px] select-none"
            role="img"
            aria-label={
              mode === "backup"
                ? "Ambry 5-stage encrypted backup pipeline from Android device to private Telegram TDLib vault with zero cloud server calls"
                : "Ambry 4-stage local 127.0.0.1 HTTP Range video streaming and on-the-fly decryption pipeline"
            }
          >
            {/* Architectural Trust Boundary Frames */}
            {mode === "backup" ? (
              <>
                <rect
                  x={14}
                  y={16}
                  width={554}
                  height={170}
                  rx={12}
                  fill="var(--bg-surface)"
                  fillOpacity={0.45}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <text
                  x={28}
                  y={37}
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  On-device Android sandbox · Plaintext stays in RAM
                </text>

                <rect
                  x={584}
                  y={16}
                  width={362}
                  height={170}
                  rx={12}
                  fill="var(--bg-surface)"
                  fillOpacity={0.25}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <text
                  x={598}
                  y={37}
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  Telegram TDLib vault · Ciphertext only
                </text>
              </>
            ) : (
              <>
                <rect
                  x={38}
                  y={16}
                  width={442}
                  height={170}
                  rx={12}
                  fill="var(--bg-surface)"
                  fillOpacity={0.45}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <text
                  x={54}
                  y={37}
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  Android loopback (127.0.0.1)
                </text>

                <rect
                  x={496}
                  y={16}
                  width={216}
                  height={170}
                  rx={12}
                  fill="var(--bg-surface)"
                  fillOpacity={0.25}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <text
                  x={510}
                  y={37}
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  TDLib ciphertext slice
                </text>

                <rect
                  x={728}
                  y={16}
                  width={194}
                  height={170}
                  rx={12}
                  fill="var(--bg-surface)"
                  fillOpacity={0.45}
                  stroke="var(--border-subtle)"
                  strokeDasharray="4 4"
                />
                <text
                  x={742}
                  y={37}
                  fill="var(--text-muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  Hardware decode
                </text>
              </>
            )}

            {/* Connectors with stroke-dashoffset signal pulse */}
            {stages.slice(0, -1).map((stage, idx) => {
              const x1 = getNodeX(idx, stages.length) + NODE_WIDTH;
              const x2 = getNodeX(idx + 1, stages.length);
              const cy = NODE_Y + NODE_HEIGHT / 2;
              const isCompletedLink = completedCount > idx;
              const isTransmittingLink =
                isRunning && (activeStageIdx === idx || activeStageIdx === idx + 1);
              const pathD = `M ${x1} ${cy} L ${x2} ${cy}`;

              return (
                <g key={`link-${stage.id}`}>
                  {/* Base hairline */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth={1.5}
                  />

                  {/* Highlighted completed / active rail */}
                  {(isCompletedLink || isTransmittingLink) && (
                    <path
                      d={pathD}
                      fill="none"
                      stroke={
                        isComplete
                          ? "var(--status-live)"
                          : "var(--accent)"
                      }
                      strokeWidth={2}
                      strokeOpacity={isTransmittingLink ? 0.55 : 0.9}
                    />
                  )}

                  {/* Signal pulse disabled cleanly under prefers-reduced-motion */}
                  {isTransmittingLink && !reducedMotion && (
                    <path
                      d={pathD}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeDasharray="14 126"
                      className="ambry-pulse-stroke"
                    />
                  )}

                  {/* Precision terminal port arrow */}
                  <polygon
                    points={`${x2 - 6},${cy - 4} ${x2},${cy} ${x2 - 6},${cy + 4}`}
                    fill={
                      isComplete
                        ? "var(--status-live)"
                        : isCompletedLink || isTransmittingLink
                          ? "var(--accent)"
                          : "var(--border-strong)"
                    }
                  />
                </g>
              );
            })}

            {/* Interactive Stage Nodes */}
            {stages.map((stage, idx) => {
              const x = getNodeX(idx, stages.length);
              const isStageCompleted = completedCount > idx;
              const isStageActive = isRunning && activeStageIdx === idx;
              const isInspected = inspectedIdx === idx;

              const strokeColor = isStageActive
                ? "var(--accent)"
                : isStageCompleted
                  ? "var(--status-live)"
                  : isInspected
                    ? "var(--accent)"
                    : "var(--border-subtle)";

              return (
                <g
                  key={stage.id}
                  transform={`translate(${x}, ${NODE_Y})`}
                  onClick={() => setInspectedIdx(idx)}
                  className="cursor-pointer"
                >
                  <rect
                    width={NODE_WIDTH}
                    height={NODE_HEIGHT}
                    rx={10}
                    fill="var(--bg-surface)"
                    stroke={strokeColor}
                    strokeWidth={isInspected || isStageActive ? 1.75 : 1}
                  />

                  {/* Step badge */}
                  <rect
                    x={10}
                    y={10}
                    width={22}
                    height={18}
                    rx={5}
                    fill={
                      isStageActive
                        ? "var(--accent-soft)"
                        : isStageCompleted
                          ? "var(--status-live-soft)"
                          : "var(--bg-surface-subtle)"
                    }
                  />
                  <text
                    x={21}
                    y={23}
                    textAnchor="middle"
                    fill={
                      isStageActive
                        ? "var(--accent)"
                        : isStageCompleted
                          ? "var(--status-live)"
                          : "var(--text-muted)"
                    }
                    fontSize="11"
                    fontWeight={500}
                    fontFamily="var(--font-mono)"
                  >
                    {stage.step}
                  </text>

                  {/* Latency telemetry top-right */}
                  <text
                    x={NODE_WIDTH - 10}
                    y={23}
                    textAnchor="end"
                    fill={
                      isStageActive
                        ? "var(--accent)"
                        : isStageCompleted
                          ? "var(--status-live)"
                          : "var(--text-muted)"
                    }
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    {stage.latencyMs} ms
                  </text>

                  {/* Stage title */}
                  <text
                    x={10}
                    y={48}
                    fill="var(--text-primary)"
                    fontSize="12.5"
                    fontWeight={500}
                    fontFamily="var(--font-sans)"
                  >
                    {stage.shortLabel}
                  </text>

                  {/* Subsystem subtitle */}
                  <text
                    x={10}
                    y={66}
                    fill="var(--text-muted)"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                  >
                    {stage.subsystem.length > 22
                      ? `${stage.subsystem.slice(0, 21)}…`
                      : stage.subsystem}
                  </text>

                  {/* Active inspection underline marker */}
                  {isInspected && (
                    <line
                      x1={10}
                      y1={NODE_HEIGHT - 1}
                      x2={NODE_WIDTH - 10}
                      y2={NODE_HEIGHT - 1}
                      stroke="var(--accent)"
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}

            {/* Bottom boundary annotation */}
            <text
              x={mode === "backup" ? 28 : 54}
              y={173}
              fill="var(--text-muted)"
              fontSize="11"
              fontFamily="var(--font-mono)"
            >
              {mode === "backup"
                ? "Zero custom VPS · Zero S3 egress · End-to-end encrypted before TDLib dispatch"
                : "Seek-ready playback · Decrypted bytes streamed strictly over 127.0.0.1"}
            </text>
          </svg>
        </div>
      </div>

      {/* Live Tabular Telemetry Strip */}
      <div className="grid grid-cols-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:grid-cols-4">
        <div className="border-r border-b border-[var(--border-subtle)] px-5 py-3.5 lg:border-b-0 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Cloud server calls</p>
          <p className="type-mono-telemetry mt-1 text-[0.95rem] font-medium text-[var(--status-live)]">
            0
          </p>
        </div>

        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5 lg:border-r lg:border-b-0 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Infrastructure cost</p>
          <p className="type-mono-telemetry mt-1 text-[0.95rem] font-medium text-[var(--status-live)]">
            $0/mo
          </p>
        </div>

        <div className="border-r border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">
            Stage {displayStage.step} payload
          </p>
          <p className="type-mono-telemetry mt-1 truncate text-[0.9rem] font-medium text-[var(--text-primary)]">
            {displayStage.payload}
          </p>
        </div>

        <div className="px-5 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Stage latency</p>
          <p className="type-mono-telemetry mt-1 text-[0.9rem] font-medium text-[var(--text-primary)]">
            {displayStage.latencyMs} ms{" "}
            <span className="text-[var(--text-muted)]">
              ({hasRun ? `${cumulativeLatency} ms total` : "idle"})
            </span>
          </p>
        </div>
      </div>

      {/* Real Step Execution Log */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-2.5 sm:px-6">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Pipeline step log (click any stage to inspect)
          </span>
          <span className="type-mono-telemetry text-xs text-[var(--text-muted)]">
            {completedCount}/{stages.length} verified
          </span>
        </div>

        <ol className="divide-y divide-[var(--border-subtle)]">
          {stages.map((stage, idx) => {
            const isStageCompleted = completedCount > idx;
            const isStageActive = isRunning && activeStageIdx === idx;
            const isInspected = inspectedIdx === idx;

            return (
              <li key={stage.id}>
                <button
                  type="button"
                  onClick={() => setInspectedIdx(idx)}
                  aria-current={isInspected ? "step" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-1.5 px-5 py-3 text-left transition-colors sm:px-6 cursor-pointer",
                    isInspected
                      ? "bg-[var(--bg-surface)]"
                      : "hover:bg-[var(--bg-surface-hover)]",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {isStageCompleted ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-[var(--status-live)]"
                          aria-hidden="true"
                        />
                      ) : isStageActive ? (
                        <Radio
                          className="h-4 w-4 shrink-0 text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={cn(
                          "text-sm font-medium",
                          isInspected || isStageActive
                            ? "text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)]",
                        )}
                      >
                        {stage.title}
                      </span>
                    </div>

                    <span className="type-mono-telemetry text-xs text-[var(--text-muted)]">
                      {stage.payload} · {stage.latencyMs} ms
                    </span>
                  </div>

                  <p className="type-mono-telemetry pl-6.5 text-xs text-[var(--text-secondary)]">
                    {stage.logLine}
                  </p>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
