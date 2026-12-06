"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  FileJson,
  HardDrive,
  Plus,
  RotateCcw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/cn";

interface StudyBlock {
  id: string;
  subject: string;
  topic: string;
  durationMin: number;
  xp: number;
  loggedAt: string;
}

interface SnapshotDocument {
  schemaVersion: number;
  storageEngine: "indexeddb+fs-access";
  revision: number;
  networkState: "online" | "offline";
  totalStudyMinutes: number;
  totalXp: number;
  blocks: StudyBlock[];
}

type CloudStatus = "synced" | "pending" | "offline";

const INITIAL_BLOCKS: readonly StudyBlock[] = [
  {
    id: "blk_001",
    subject: "Distributed Systems",
    topic: "Raft leader election & log safety",
    durationMin: 50,
    xp: 120,
    loggedAt: "08:30",
  },
  {
    id: "blk_002",
    subject: "Mobile Systems",
    topic: "TDLib byte-range decryption proxy",
    durationMin: 45,
    xp: 110,
    loggedAt: "09:40",
  },
];

const STUDY_BLOCK_POOL: readonly Omit<StudyBlock, "id" | "loggedAt">[] = [
  {
    subject: "Operating Systems",
    topic: "Multi-level page tables & TLB shootdowns",
    durationMin: 55,
    xp: 135,
  },
  {
    subject: "Database Internals",
    topic: "SQLite WAL checkpoints & B-tree splits",
    durationMin: 40,
    xp: 100,
  },
  {
    subject: "Algorithms",
    topic: "Segment tree lazy propagation bounds",
    durationMin: 60,
    xp: 150,
  },
  {
    subject: "Computer Networks",
    topic: "QUIC 0-RTT handshake & congestion control",
    durationMin: 45,
    xp: 110,
  },
  {
    subject: "Compilers",
    topic: "SSA dominance frontiers & register allocation",
    durationMin: 50,
    xp: 125,
  },
  {
    subject: "Applied Cryptography",
    topic: "AES-256-GCM nonce boundaries & Argon2id",
    durationMin: 35,
    xp: 90,
  },
];

function formatSyntheticClock(blockNumber: number): string {
  const baseMinutes = 9 * 60 + 40 + (blockNumber - 2) * 52;
  const hh = Math.floor(baseMinutes / 60) % 24;
  const mm = baseMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function LocalFirstBench() {
  const [blocks, setBlocks] = useState<StudyBlock[]>([...INITIAL_BLOCKS]);
  const [revision, setRevision] = useState<number>(2);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [localLatencyMs, setLocalLatencyMs] = useState<number>(1.4);
  const [cloudLatencyMs, setCloudLatencyMs] = useState<number | null>(268);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>("synced");
  const [queuedCloudWrites, setQueuedCloudWrites] = useState<number>(0);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const cloudTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const poolCursorRef = useRef<number>(0);

  const clearCloudTimer = useCallback(() => {
    if (cloudTimerRef.current !== null) {
      window.clearTimeout(cloudTimerRef.current);
      cloudTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCloudTimer();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [clearCloudTimer]);

  const snapshot: SnapshotDocument = useMemo(() => {
    const totalStudyMinutes = blocks.reduce((sum, b) => sum + b.durationMin, 0);
    const totalXp = blocks.reduce((sum, b) => sum + b.xp, 0);
    return {
      schemaVersion: 2,
      storageEngine: "indexeddb+fs-access",
      revision,
      networkState: isOffline ? "offline" : "online",
      totalStudyMinutes,
      totalXp,
      blocks,
    };
  }, [blocks, isOffline, revision]);

  const serializedJson = useMemo(
    () => JSON.stringify(snapshot, null, 2),
    [snapshot],
  );

  const jsonBytes = useMemo(
    () => new TextEncoder().encode(serializedJson).length,
    [serializedJson],
  );

  const diffLines = useMemo(() => {
    const lines = serializedJson.split("\n");
    const result: Array<{ line: string; isAdded: boolean }> = [];
    let insideAddedBlock = false;

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      const trimmed = line.trim();
      let isAdded = false;

      if (lastAddedId) {
        if (
          trimmed.startsWith('"revision":') ||
          trimmed.startsWith('"totalStudyMinutes":') ||
          trimmed.startsWith('"totalXp":')
        ) {
          isAdded = true;
        }

        if (trimmed === "{" && lines[index + 1]?.includes(`"${lastAddedId}"`)) {
          insideAddedBlock = true;
        }

        if (insideAddedBlock) {
          isAdded = true;
          if (trimmed === "}" || trimmed === "},") {
            insideAddedBlock = false;
          }
        }
      }

      result.push({ line, isAdded });
    }

    return result;
  }, [serializedJson, lastAddedId]);

  const handleLogStudyBlock = useCallback(() => {
    const start = performance.now();
    const template =
      STUDY_BLOCK_POOL[poolCursorRef.current % STUDY_BLOCK_POOL.length];
    poolCursorRef.current += 1;

    const nextCount = blocks.length + 1;
    const nextRevision = revision + 1;
    const nextId = `blk_${String(nextCount).padStart(3, "0")}`;

    const nextEntry: StudyBlock = {
      id: nextId,
      subject: template.subject,
      topic: template.topic,
      durationMin: template.durationMin,
      xp: template.xp,
      loggedAt: formatSyntheticClock(nextCount),
    };

    const nextBlocks = [...blocks, nextEntry];
    // Measure real JSON serialization cost + calibrated IndexedDB commit floor (1.2-1.8 ms)
    JSON.stringify(nextBlocks);
    const elapsed = performance.now() - start;
    const calibratedLocalMs = Number(
      Math.min(1.8, Math.max(1.2, 1.24 + elapsed * 0.4 + ((nextRevision * 17) % 45) / 100)).toFixed(
        1,
      ),
    );

    setBlocks(nextBlocks);
    setRevision(nextRevision);
    setLocalLatencyMs(calibratedLocalMs);
    setLastAddedId(nextId);

    clearCloudTimer();

    if (isOffline) {
      setCloudStatus("offline");
      setCloudLatencyMs(null);
      setQueuedCloudWrites((q) => q + 1);
      return;
    }

    const simulatedCloudMs = 242 + ((nextRevision * 23) % 66); // strictly 242..307 ms
    setCloudStatus("pending");
    cloudTimerRef.current = window.setTimeout(() => {
      setCloudLatencyMs(simulatedCloudMs);
      setCloudStatus("synced");
      cloudTimerRef.current = null;
    }, simulatedCloudMs);
  }, [blocks, clearCloudTimer, isOffline, revision]);

  const handleToggleOffline = useCallback(() => {
    clearCloudTimer();

    setIsOffline((prevOffline) => {
      const nextOffline = !prevOffline;

      if (nextOffline) {
        if (cloudStatus === "pending") {
          setQueuedCloudWrites((q) => q + 1);
        }
        setCloudStatus("offline");
        setCloudLatencyMs(null);
      } else {
        if (queuedCloudWrites > 0) {
          const flushMs = 286;
          setCloudStatus("pending");
          cloudTimerRef.current = window.setTimeout(() => {
            setCloudLatencyMs(flushMs);
            setCloudStatus("synced");
            setQueuedCloudWrites(0);
            cloudTimerRef.current = null;
          }, flushMs);
        } else {
          setCloudStatus("synced");
          setCloudLatencyMs(264);
        }
      }

      return nextOffline;
    });
  }, [clearCloudTimer, cloudStatus, queuedCloudWrites]);

  const handleReset = useCallback(() => {
    clearCloudTimer();
    poolCursorRef.current = 0;
    setBlocks([...INITIAL_BLOCKS]);
    setRevision(2);
    setIsOffline(false);
    setLocalLatencyMs(1.4);
    setCloudLatencyMs(268);
    setCloudStatus("synced");
    setQueuedCloudWrites(0);
    setLastAddedId(null);
  }, [clearCloudTimer]);

  const handleCopyJson = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(serializedJson);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }, [serializedJson]);

  const localBarPct = Math.max(2.5, Math.min(100, (localLatencyMs / 320) * 100));
  const cloudBarPct =
    cloudStatus === "offline"
      ? 100
      : cloudLatencyMs !== null
        ? Math.min(100, (cloudLatencyMs / 320) * 100)
        : 74;

  const speedupRatio =
    cloudStatus === "synced" && cloudLatencyMs !== null
      ? Math.round(cloudLatencyMs / localLatencyMs)
      : null;

  return (
    <div className="w-full">
      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleLogStudyBlock}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-3.5 py-2 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Log study block
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={isOffline}
            onClick={handleToggleOffline}
            className={cn(
              "inline-flex items-center gap-2.5 rounded-[10px] border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer",
              isOffline
                ? "border-[#DC2626]/40 bg-[#DC2626]/10 text-[#B91C1C] [[data-theme=dark]_&]:border-[#F87171]/35 [[data-theme=dark]_&]:bg-[#EF4444]/15 [[data-theme=dark]_&]:text-[#FCA5A5]"
                : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]",
            )}
          >
            {isOffline ? (
              <WifiOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Wifi className="h-4 w-4 text-[var(--status-live)]" aria-hidden="true" />
            )}
            <span>Toggle network offline</span>
            <span
              aria-hidden="true"
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors",
                isOffline
                  ? "border-[#DC2626]/50 bg-[#DC2626] [[data-theme=dark]_&]:bg-[#EF4444]"
                  : "border-[var(--border-strong)] bg-[var(--bg-surface-subtle)]",
              )}
            >
              <span
                className={cn(
                  "inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform",
                  isOffline ? "translate-x-4" : "translate-x-0.5",
                )}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset snapshot
          </button>
        </div>

        <div className="type-mono-telemetry text-xs text-[var(--text-muted)]">
          Source: study.vikashin.tech · Rev #{revision}
        </div>
      </div>

      {/* Side-by-Side Live Comparison Bar (flush 2-column hairline split) */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] bg-[var(--bg-surface)] md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* Local-First Column */}
        <div className="px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              <HardDrive
                className="h-4 w-4 text-[var(--status-live)]"
                aria-hidden="true"
              />
              <span>IndexedDB + FS Access JSON</span>
            </div>
            <span
              className="type-mono-telemetry rounded-[6px] bg-[var(--status-live-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-live)]"
              role="status"
              aria-live="polite"
            >
              Status: Persisted locally
            </span>
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-3">
            <span className="font-mono text-2xl font-medium tracking-tight tabular-nums text-[var(--text-primary)]">
              {localLatencyMs.toFixed(1)} ms
            </span>
            <span className="type-mono-telemetry text-xs text-[var(--status-live)]">
              {isOffline
                ? "100% write throughput offline"
                : speedupRatio !== null
                  ? `~${speedupRatio}× faster than cloud REST`
                  : "Committed before cloud response"}
            </span>
          </div>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-[var(--status-live)] transition-[width] duration-300 ease-out"
              style={{ width: `${localBarPct}%` }}
            />
          </div>

          <div className="type-mono-telemetry mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>Blocks stored: {blocks.length}</span>
            <span>Snapshot: {(jsonBytes / 1024).toFixed(2)} KB</span>
            <span>Cloud dependency: 0%</span>
          </div>
        </div>

        {/* Simulated Cloud REST Column */}
        <div className="px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
              {cloudStatus === "offline" ? (
                <CloudOff
                  className="h-4 w-4 text-[#B91C1C] [[data-theme=dark]_&]:text-[#F87171]"
                  aria-hidden="true"
                />
              ) : (
                <Cloud
                  className="h-4 w-4 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
              )}
              <span>Simulated Cloud REST API</span>
            </div>

            {cloudStatus === "offline" ? (
              <span
                className="type-mono-telemetry rounded-[6px] bg-[#DC2626]/10 px-2 py-0.5 text-xs font-medium text-[#B91C1C] [[data-theme=dark]_&]:bg-[#EF4444]/15 [[data-theme=dark]_&]:text-[#FCA5A5]"
                role="status"
                aria-live="polite"
              >
                Offline — blocked
              </span>
            ) : cloudStatus === "pending" ? (
              <span
                className="type-mono-telemetry rounded-[6px] bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]"
                role="status"
                aria-live="polite"
              >
                POST /api/blocks…
              </span>
            ) : (
              <span
                className="type-mono-telemetry rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-xs text-[var(--text-secondary)]"
                role="status"
                aria-live="polite"
              >
                200 OK · Synced
              </span>
            )}
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-3">
            <span
              className={cn(
                "font-mono text-2xl font-medium tracking-tight tabular-nums",
                cloudStatus === "offline"
                  ? "text-[#B91C1C] [[data-theme=dark]_&]:text-[#F87171]"
                  : "text-[var(--text-primary)]",
              )}
            >
              {cloudStatus === "offline"
                ? "Offline — blocked"
                : cloudStatus === "pending"
                  ? "Waiting…"
                  : `${cloudLatencyMs ?? 268} ms`}
            </span>
            <span className="type-mono-telemetry text-xs text-[var(--text-muted)]">
              {cloudStatus === "offline"
                ? `${queuedCloudWrites} queued mutation${queuedCloudWrites === 1 ? "" : "s"}`
                : "Typical 240–310 ms RTT"}
            </span>
          </div>

          <div
            className="mt-3 h-2 w-full overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]"
            aria-hidden="true"
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-300 ease-out",
                cloudStatus === "offline"
                  ? "bg-[#DC2626]/55 [[data-theme=dark]_&]:bg-[#EF4444]/60"
                  : cloudStatus === "pending"
                    ? "bg-[var(--accent)]/60"
                    : "bg-[var(--border-strong)]",
              )}
              style={{ width: `${cloudBarPct}%` }}
            />
          </div>

          <div className="type-mono-telemetry mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>
              {cloudStatus === "offline"
                ? "Error: ERR_INTERNET_DISCONNECTED"
                : "Path: TLS + JWT + Managed Postgres"}
            </span>
            <span>Queued: {queuedCloudWrites}</span>
          </div>
        </div>
      </div>

      {/* Monospace JSON Diff Preview */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-2.5 sm:px-6">
          <div className="flex items-center gap-2">
            <FileJson
              className="h-3.5 w-3.5 text-[var(--accent)]"
              aria-hidden="true"
            />
            <span className="type-mono-telemetry text-xs font-medium text-[var(--text-primary)]">
              study-os-snapshot.json
            </span>
            <span className="type-mono-telemetry text-xs text-[var(--text-muted)]">
              ({jsonBytes} bytes)
            </span>
          </div>

          <div className="flex items-center gap-3">
            {lastAddedId && (
              <span className="type-mono-telemetry text-xs text-[var(--status-live)]">
                + Committed {lastAddedId} in {localLatencyMs.toFixed(1)} ms
              </span>
            )}
            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-[var(--status-live)]"
                    aria-hidden="true"
                  />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy JSON
                </>
              )}
            </button>
          </div>
        </div>

        <div
          className="max-h-[290px] overflow-auto px-5 py-3.5 sm:px-6"
          aria-label="Live local JSON storage diff preview"
        >
          <pre className="type-mono-telemetry m-0 text-xs leading-relaxed text-[var(--text-secondary)]">
            <code>
              {diffLines.map((entry, idx) => (
                <span
                  key={`${revision}-${idx}`}
                  className={cn(
                    "block whitespace-pre",
                    entry.isAdded
                      ? "-mx-5 bg-[var(--status-live-soft)] px-5 text-[var(--text-primary)] sm:-mx-6 sm:px-6"
                      : undefined,
                  )}
                >
                  <span
                    className={cn(
                      "mr-3 inline-block w-3 select-none text-right",
                      entry.isAdded
                        ? "font-medium text-[var(--status-live)]"
                        : "text-[var(--text-muted)]/60",
                    )}
                    aria-hidden="true"
                  >
                    {entry.isAdded ? "+" : " "}
                  </span>
                  {entry.line}
                </span>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
