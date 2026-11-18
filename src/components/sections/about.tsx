import type { ReactNode } from "react";

import { Label, Pad, SectionBand } from "@/components/primitives";
import { site } from "@/data/site";

/* ───────────────────────────────────────────────────────────────────────────
   About — three bullets, then the DEVELOPER SNAPSHOT box.

   The reference site does not write an about *paragraph*; it writes bullets
   with a small diamond marker, so a reader skims three claims instead of
   parsing a block. Same here.

   Framing: this section is about the developer, not the places he has worked.
   No employer is named — roles belong in <ExperienceSection />.
   ─────────────────────────────────────────────────────────────────────────── */

/** One bulleted claim. Diamond marker, hanging indent, muted body. */
function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden className="mt-2.5 size-1 shrink-0 rotate-45 bg-faint" />
      <p className="text-sm leading-relaxed text-muted">{children}</p>
    </li>
  );
}

export function AboutSection() {
  return (
    <section>
      <SectionBand id="about" title="About" />

      <Pad>
        <ul className="space-y-3.5">
          <Bullet>
            I&rsquo;m a{" "}
            <strong className="font-medium text-text">{site.role}</strong> based
            in {site.location.label}, and a{" "}
            <strong className="font-medium text-text">
              {site.education.degree} student at {site.education.institution}
            </strong>{" "}
            ({site.education.years}). I build{" "}
            <strong className="font-medium text-text">
              web and Android applications
            </strong>
            .
          </Bullet>

          <Bullet>
            Day to day I work with{" "}
            <strong className="font-medium text-text">
              React, Next.js and TypeScript
            </strong>{" "}
            on the front end and{" "}
            <strong className="font-medium text-text">
              Node.js, PostgreSQL, Prisma and Supabase
            </strong>{" "}
            behind it, and I take projects the whole way from concept to a{" "}
            <strong className="font-medium text-text">deployed product</strong>{" "}
            rather than stopping at a prototype.
          </Bullet>

          <Bullet>
            Things I&rsquo;ve built:{" "}
            <strong className="font-medium text-text">
              role-based access control
            </strong>
            , authentication, REST APIs, real-time features,{" "}
            <strong className="font-medium text-text">QR and OCR flows</strong>,
            PDF reporting and database-backed workflows. My interest keeps
            pulling towards{" "}
            <strong className="font-medium text-text">
              backend engineering and system design
            </strong>
            .
          </Bullet>
        </ul>

        {/* Four one-line claims, mono, green-dotted — the reference's snapshot
            box. Content lives in site.ts so the resume can reuse it. */}
        <div className="mt-7 rounded-xl border border-line bg-card p-5">
          <Label as="h3">Developer Snapshot</Label>

          <ul className="mt-3.5 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {site.snapshot.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 font-mono text-chip text-muted"
              >
                <span
                  aria-hidden
                  className="size-1 shrink-0 rounded-full bg-current text-live"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Pad>
    </section>
  );
}
