import Link from "next/link";

import { Container, Label, Rule } from "@/components/primitives";
import { LocalTime } from "@/components/layout/local-time";
import { GitHubActivity } from "@/components/live/github-activity";
import { navigation, site, socialList } from "@/data/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-(--spacing-section)">
      <Rule />
      <Container as="div" className="py-12">
        <div className="flex flex-col gap-10 sm:flex-row sm:justify-between">
          <div className="max-w-xs">
            <Label as="h2">Elsewhere</Label>
            <ul className="mt-4 space-y-2">
              {socialList.map((social) => (
                <li key={social.url}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-baseline gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
                  >
                    <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                      {social.label}
                    </span>
                    <span className="font-mono text-tag text-ink-faint">
                      @{social.username}
                    </span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-block text-sm text-ink-muted underline decoration-rule-strong underline-offset-[3px] transition-colors hover:text-ink hover:decoration-accent"
                >
                  {site.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <Label as="h2">Pages</Label>
            <ul className="mt-4 space-y-2">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-muted underline decoration-rule-strong underline-offset-[3px] transition-colors hover:text-ink hover:decoration-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-rule pt-6">
          {/* Live, cached hourly. Proves the site is maintained rather than
              frozen — and every figure is verifiable by clicking through. */}
          <GitHubActivity />

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-tag text-ink-faint">
              © {year} {site.name}
            </p>
            <LocalTime />
          </div>
        </div>
      </Container>
    </footer>
  );
}
