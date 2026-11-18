import { ArrowUpRight, FileText, Mail } from "lucide-react";
import Link from "next/link";
import type { ComponentType, SVGProps } from "react";

import { GitHubMark, LinkedInMark } from "@/components/icons/brands";
import { Pad, SectionBand } from "@/components/primitives";
import { site } from "@/data/site";

/* ───────────────────────────────────────────────────────────────────────────
   Contact — four link cards in a row, as on the reference site.

   Three go off-site and open in a new tab; Resume is an internal route and so
   uses next/link with no target, which keeps the client-side transition and
   the prefetch.
   ─────────────────────────────────────────────────────────────────────────── */

type Destination = {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Off-site: rendered as a plain anchor that opens in a new tab. */
  external: boolean;
};

const destinations: readonly Destination[] = [
  {
    label: site.socials.github.label,
    href: site.socials.github.url,
    icon: GitHubMark,
    external: true,
  },
  {
    label: site.socials.linkedin.label,
    href: site.socials.linkedin.url,
    icon: LinkedInMark,
    external: true,
  },
  {
    label: "Mail",
    href: `mailto:${site.email}`,
    icon: Mail,
    external: true,
  },
  {
    label: "Resume",
    href: "/resume",
    icon: FileText,
    external: false,
  },
];

const card = [
  "group relative flex flex-col gap-3 rounded-xl border border-line bg-card p-4",
  "transition-all duration-300 hover:-translate-y-0.5 hover:border-soft",
].join(" ");

export function ContactSection() {
  return (
    <section>
      <SectionBand id="contact" title="Contact" />

      <Pad>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {destinations.map(({ label, href, icon: Icon, external }) => {
            /* The label is the accessible name; both icons are decorative. */
            const inner = (
              <>
                <Icon
                  aria-hidden
                  className="size-4 text-muted transition-colors group-hover:text-text"
                />
                <span className="text-sm text-text">{label}</span>
                <ArrowUpRight
                  aria-hidden
                  className="absolute top-3 right-3 size-3 text-faint transition-colors group-hover:text-muted"
                />
              </>
            );

            return (
              <li key={label}>
                {external ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className={card}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link href={href} className={card}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </Pad>
    </section>
  );
}
