import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Column, Pad } from "@/components/primitives";

export default function NotFound() {
  return (
    <Column className="min-h-[70vh] bg-bg">
      <Pad className="py-20 text-center">
        <p className="font-mono text-badge uppercase tracking-[0.14em] text-faint">
          404
        </p>
        <h1 className="mt-4 text-section text-text">
          Nothing is filed under that address.
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          The page you were after does not exist. Everything on this site lives
          on one page.
        </p>
        <Link
          href="/"
          className="group mt-7 inline-flex items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm text-text transition-all hover:-translate-y-0.5 hover:border-soft"
        >
          <ArrowLeft
            aria-hidden
            strokeWidth={1.5}
            className="size-3.5 text-faint transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          Back home
        </Link>
      </Pad>
    </Column>
  );
}
