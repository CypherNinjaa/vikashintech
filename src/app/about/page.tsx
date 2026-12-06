import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText, MapPin, Terminal } from "lucide-react";
import { site, stackMatrix } from "@/lib/site";
import { CopyEmailInline } from "@/components/ui/CopyEmailInline";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Vikash (vikashintech) — Full-Stack Web & Mobile Developer based in Patna, India building encrypted Android apps, local-first web workspaces, and Next.js products.",
  openGraph: {
    title: "About — vikashintech",
    description:
      "About Vikash (vikashintech) — Full-Stack Web & Mobile Developer based in Patna, India.",
    url: `${site.url}/about/`,
  },
};

export default function AboutPage() {
  const socials = [
    site.socials.github,
    site.socials.linkedin,
    site.socials.x,
  ] as const;

  return (
    <div className="editorial-shell pt-24 pb-16 sm:pt-28 sm:pb-24">
      <header className="max-w-[64ch]">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h1 className="type-section text-[var(--text-primary)]">
            About {site.name}
          </h1>
          <span className="type-mono-telemetry text-[13px] text-[var(--text-muted)]">
            {site.brand}
          </span>
        </div>

        <p className="mt-5 text-[16px] leading-[1.7] text-[var(--text-secondary)]">
          I&apos;m {site.name} ({site.brand}), a {site.role.toLowerCase()} based in{" "}
          {site.location.label}. I build end-to-end web and Android software from scratch, caring equally about the systems underneath and the small interface details that make software feel responsive and honest.
        </p>

        <p className="mt-4 text-[16px] leading-[1.7] text-[var(--text-secondary)]">
          My recent builds focus on real constraints: running encrypted Android photo backup at $0 server cost with Kotlin TDLib and on-device AES-256 (Ambry), keeping student productivity data portable on local disk with IndexedDB and File System Access (Study Schedule), shipping visual-heavy Next.js 16 sites on Cloudflare Workers (Essencea Salon), and enforcing 4-role RBAC over PostgreSQL and Prisma (School Management).
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[var(--border-subtle)] py-4">
          <span className="type-mono-telemetry inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            {site.location.label} ({site.location.timezone})
          </span>
          <span className="type-mono-telemetry inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--status-live)]"
            />
            {site.availability.shortLabel}
          </span>
        </div>
      </header>

      {/* Stack Ledger */}
      <section aria-labelledby="stack-ledger-heading" className="mt-12">
        <h2
          id="stack-ledger-heading"
          className="font-hand text-[26px] leading-none text-[var(--text-primary)]"
        >
          stack
        </h2>

        <div className="mt-5 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
          {stackMatrix.map((row) => (
            <div key={row.id} className="py-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                  {row.layer}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  {row.proof.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="type-mono-telemetry text-[11.5px] text-[var(--accent)] transition-[opacity] duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-75"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <ul
                aria-label={`${row.layer} tools`}
                className="mt-3 flex flex-wrap gap-1.5"
              >
                {row.tools.map((tool) => (
                  <li
                    key={tool}
                    className="type-mono-telemetry rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-[11.5px] text-[var(--text-secondary)]"
                  >
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Reach out & links */}
      <section aria-labelledby="about-contact-heading" className="mt-12">
        <h2
          id="about-contact-heading"
          className="font-hand text-[26px] leading-none text-[var(--text-primary)]"
        >
          connect
        </h2>

        <p className="mt-4 text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
          {site.availability.detail} Email me directly at <CopyEmailInline /> or find my public code and updates below.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pressable inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
            >
              <span>{social.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>
          ))}

          <Link
            href="/resume"
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 text-sm font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>Resume</span>
          </Link>

          <Link
            href="/md"
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 text-sm font-medium text-[var(--text-primary)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface-hover)]"
          >
            <Terminal className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            <span>/md brief</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
