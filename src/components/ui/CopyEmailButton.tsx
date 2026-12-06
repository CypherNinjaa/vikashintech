"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/cn";

export interface CopyEmailButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  label?: string;
  className?: string;
}

async function copyTextSafely(value: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  if (typeof document === "undefined") return false;

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  try {
    textarea.focus();
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

const variantClasses: Record<
  NonNullable<CopyEmailButtonProps["variant"]>,
  string
> = {
  primary:
    "h-11 px-5 bg-[var(--accent-solid)] text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
  secondary:
    "h-11 px-4 bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]",
  ghost:
    "h-10 px-3 bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]",
};

export function CopyEmailButton({
  variant = "secondary",
  label = "Copy email",
  className,
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    const ok = await copyTextSafely(site.email);
    if (!ok) return;

    setCopied(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => {
      setCopied(false);
      timeoutRef.current = null;
    }, 1800);
  }, []);

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `${site.email} copied to clipboard` : `${label} (${site.email})`}
      className={cn(
        "inline-flex cursor-pointer select-none items-center justify-center gap-2 rounded-[10px] text-sm font-medium transition-colors duration-150",
        variantClasses[variant],
        className,
      )}
    >
      {copied ? (
        <Check
          className={cn(
            "h-4 w-4 shrink-0",
            variant === "primary"
              ? "text-[var(--accent-foreground)]"
              : "text-[var(--status-live)]",
          )}
          strokeWidth={2}
          aria-hidden="true"
        />
      ) : (
        <Copy
          className={cn(
            "h-4 w-4 shrink-0",
            variant === "primary"
              ? "text-[var(--accent-foreground)]"
              : "text-[var(--text-muted)]",
          )}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
      <span>{copied ? "Copied" : label}</span>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `${site.email} copied to clipboard` : ""}
      </span>
    </button>
  );
}
