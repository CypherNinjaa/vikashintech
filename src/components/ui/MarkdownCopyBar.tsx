"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

interface MarkdownCopyBarProps {
  content: string;
}

export function MarkdownCopyBar({ content }: MarkdownCopyBarProps) {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const downloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  async function handleCopy() {
    let success = false;
    try {
      await navigator.clipboard.writeText(content);
      success = true;
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = content;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2400);
    }
  }

  function handleDownload() {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vikash.md";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    downloadTimerRef.current = setTimeout(() => setDownloaded(false), 2400);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-4 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
      >
        {copied ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? "Copied Markdown" : "Copy raw Markdown"}</span>
      </button>

      <button
        type="button"
        onClick={handleDownload}
        className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
      >
        {downloaded ? (
          <Check className="h-4 w-4 text-[var(--status-live)]" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4 text-[var(--text-secondary)]" aria-hidden="true" />
        )}
        <span>{downloaded ? "Downloaded vikash.md" : "Download vikash.md"}</span>
      </button>

      <span className="sr-only" aria-live="polite" role="status">
        {copied
          ? "Raw Markdown brief copied to clipboard."
          : downloaded
            ? "Started download of vikash.md."
            : ""}
      </span>
    </div>
  );
}
