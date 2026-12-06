"use client";

import { Printer } from "lucide-react";

export function PrintResumeButton() {
  function handlePrint() {
    if (typeof window !== "undefined") {
      window.print();
    }
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-4 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>Print / Save PDF</span>
    </button>
  );
}
