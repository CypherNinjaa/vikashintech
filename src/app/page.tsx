import Link from "next/link";
import { ArrowRight } from "lucide-react";

import {
  Container,
  Em,
  Label,
  Rule,
  Section,
  StatusDot,
} from "@/components/primitives";
import { WorkRow } from "@/components/work/work-row";
import { featuredProjects } from "@/data/projects";
import { site } from "@/data/site";

export default function Home() {
  return (
    <>
      {/* ── HERO ───────────────────────────────────────────────────────────
          Asymmetric: text sits in columns 1–9, leaving 10–12 as deliberate
          negative space rather than centring everything. */}
      <section className="pt-20 pb-(--spacing-section) sm:pt-28">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <Label className="animate-rise">
                {site.roleShort} · {site.location.label}
              </Label>

              {/*
                The signature move: exactly one word in the serif italic.
                Never two.
              */}
              <h1
                className="mt-6 text-display-xl text-balance text-ink animate-rise"
                style={{ animationDelay: "80ms" }}
              >
                I build systems for institutions that still run on{" "}
                <Em>paper</Em>.
              </h1>

              <p
                className="mt-8 max-w-xl text-lede text-ink-muted animate-rise"
                style={{ animationDelay: "160ms" }}
              >
                Hospitals, universities and NGOs with real workflows, real
                hierarchies and real paperwork. I turn those into
                role-based software that holds up on the day it matters.
              </p>

              <div
                className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 animate-rise"
                style={{ animationDelay: "240ms" }}
              >
                {site.availability.open ? (
                  <span className="inline-flex items-center gap-2.5">
                    <StatusDot />
                    <span className="font-mono text-tag uppercase text-ink">
                      {site.availability.label}
                    </span>
                  </span>
                ) : null}

                <a
                  href={`mailto:${site.email}`}
                  className="group inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-ink"
                >
                  <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                    {site.email}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <Container>
        <Rule />
      </Container>

      {/* ── SELECTED WORK ─────────────────────────────────────────────────── */}
      <Section index="01" label="Selected work">
        <ul>
          {featuredProjects.map((project, i) => (
            <WorkRow key={project.slug} project={project} index={i + 1} />
          ))}
        </ul>

        <Link
          href="/work"
          className="group mt-8 inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
        >
          <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
            All projects
          </span>
          <ArrowRight
            aria-hidden
            strokeWidth={1.5}
            className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </Section>

      <Container>
        <Rule />
      </Container>

      {/* ── ABOUT PRÉCIS ──────────────────────────────────────────────────── */}
      <Section index="02" label="About">
        <div className="max-w-(--container-prose)">
          <p className="text-display-m text-balance text-ink">
            BCA student at {site.education.institution}, and the <Em>sole</Em>{" "}
            developer on a 45-model clinical training system for an emergency
            medicine department.
          </p>

          <p className="mt-6 leading-[1.7] text-ink-muted">
            Most of what I build has a hierarchy in it — a student submits, a
            faculty member reviews, a head of department signs off. That turns
            out to be the hard part: not the UI, but modelling who may see
            what, and what happens when someone is on leave. I work mostly in
            TypeScript, Next.js, PostgreSQL and Prisma, and I ship to Railway
            and Vercel.
          </p>

          <Link
            href="/about"
            className="group mt-8 inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
          >
            <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
              More about me
            </span>
            <ArrowRight
              aria-hidden
              strokeWidth={1.5}
              className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </Section>
    </>
  );
}
