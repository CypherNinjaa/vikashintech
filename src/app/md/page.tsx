import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText, Terminal } from "lucide-react";
import { generatePlainTextBrief } from "@/lib/markdown";
import { site } from "@/lib/site";
import { MarkdownCopyBar } from "@/components/ui/MarkdownCopyBar";

export const metadata: Metadata = {
  title: "Plain-text brief",
  description:
    "Machine-readable Markdown brief for Vikash (vikashintech) — verified projects, architecture summaries, and core stack.",
  openGraph: {
    title: "Plain-text brief — vikashintech",
    description:
      "Machine-readable Markdown brief for Vikash (vikashintech).",
    url: `${site.url}/md/`,
  },
};

export default function MarkdownBriefPage() {
  const brief = generatePlainTextBrief();
  const lineCount = brief.split("\n").length;

  return (
    <section className="editorial-shell pt-24 pb-16 sm:pt-28 sm:pb-24">
      <header className="max-w-[60ch]">
        <h1 className="type-section text-[var(--text-primary)]">
          Plain-text brief
        </h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
          Structured Markdown generated from the same data layer as this portfolio — ready to copy into notes or an LLM context window.
        </p>
      </header>

      <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <MarkdownCopyBar content={brief} />

        <div className="inline-flex max-w-full items-center gap-2 overflow-x-auto rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2">
          <Terminal
            className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
            aria-hidden="true"
          />
          <code className="type-mono-telemetry whitespace-nowrap text-xs text-[var(--text-secondary)]">
            curl https://vikashin.tech/vikash.md
          </code>
        </div>
      </div>

      <div className="surface-panel mt-7 rounded-[16px] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
          <span className="type-mono-telemetry text-xs text-[var(--text-muted)]">
            vikash.md · {lineCount} lines · UTF-8
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/resume"
              className="type-mono-telemetry inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] transition-[color] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Printable resume</span>
            </Link>
            <a
              href="/vikash.md"
              className="type-mono-telemetry inline-flex items-center gap-1 text-xs text-[var(--accent)] transition-[opacity] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
            >
              <span>Raw file</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <pre
          aria-label="Raw Markdown portfolio brief"
          className="overflow-x-auto font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-primary)]"
        >
          {brief}
        </pre>
      </div>
    </section>
  );
}
