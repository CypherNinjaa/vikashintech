import Link from "next/link";
import { ArrowLeft, FolderKanban, Terminal } from "lucide-react";

export default function NotFound() {
  return (
    <section className="container-shell section-rhythm">
      <div className="max-w-xl">
        <p className="type-mono-telemetry text-[var(--text-muted)]">HTTP 404</p>
        <h1 className="type-section mt-3 text-[var(--text-primary)]">
          This route does not exist.
        </h1>
        <p className="mt-4 text-base text-[var(--text-secondary)]">
          The page may have moved or the URL may be mistyped. Return to the main workbench or jump directly to selected case studies.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-5 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return home
          </Link>
          <Link
            href="/work"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
          >
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            Browse selected work
          </Link>
          <Link
            href="/md"
            className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
            Plain-text brief
          </Link>
        </div>
      </div>
    </section>
  );
}
