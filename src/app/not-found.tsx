import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Container, Em, Label } from "@/components/primitives";

/** The two places worth sending someone who landed nowhere. */
const exits = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
] as const;

/**
 * The root 404. Next renders this for `notFound()` and for any unmatched URL
 * in the app, inside the root layout — so the header, footer and theme are
 * already here and this file only owns the message.
 */
export default function NotFound() {
  return (
    <section className="pt-20 pb-(--spacing-section) sm:pt-28">
      <Container>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <Label>404 · Not found</Label>

            {/* One word in the serif italic. Never two. */}
            <h1 className="mt-6 text-display-l text-balance text-ink">
              Nothing is filed under that <Em>address</Em>.
            </h1>

            <p className="mt-8 max-w-xl text-lede text-ink-muted">
              The link may be out of date, or the address mistyped. Either way,
              there is no page at it.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
              {exits.map((exit) => (
                <Link
                  key={exit.href}
                  href={exit.href}
                  className="group inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-ink"
                >
                  <span className="underline decoration-rule-strong underline-offset-[3px] transition-colors group-hover:decoration-accent">
                    {exit.label}
                  </span>
                  <ArrowRight
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
