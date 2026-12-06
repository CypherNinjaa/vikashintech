"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import { playClickSound } from "@/lib/sound";

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document === "undefined") return false;

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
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

export function CopyEmailInline({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    const ok = await copyTextWithFallback(site.email);
    if (!ok) return;

    playClickSound("confirm");
    setCopied(true);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 1800);
  }, []);

  return (
    <span className="inline-flex items-baseline">
      <button
        type="button"
        onClick={handleCopy}
        title={`Copy ${site.email}`}
        className={cn(
          "inline-trigger pressable relative inline-grid align-baseline font-medium focus-visible:rounded-[4px]",
          className,
        )}
      >
        <span
          aria-hidden={copied}
          className={cn(
            "col-start-1 row-start-1 transition-[opacity,filter,transform] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            copied
              ? "pointer-events-none select-none opacity-0 blur-[2px] scale-[0.97] motion-reduce:blur-none motion-reduce:scale-100"
              : "opacity-100 blur-0 scale-100",
          )}
        >
          {site.email}
        </span>

        <span
          aria-hidden={!copied}
          className={cn(
            "col-start-1 row-start-1 justify-self-center text-[var(--status-live)] transition-[opacity,filter,transform] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            copied
              ? "opacity-100 blur-0 scale-100"
              : "pointer-events-none select-none opacity-0 blur-[2px] scale-[0.97] motion-reduce:blur-none motion-reduce:scale-100",
          )}
        >
          copied!
        </span>
      </button>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `${site.email} copied to clipboard` : ""}
      </span>
    </span>
  );
}
