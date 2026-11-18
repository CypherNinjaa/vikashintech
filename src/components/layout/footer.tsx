import { site } from "@/data/site";
import { LocalTime } from "@/components/layout/local-time";

/**
 * Footer, matching the reference: attribution, rights line, and the live local
 * clock beside the location.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line px-5 py-10 text-center sm:px-6">
      <p className="text-sm text-muted">
        Designed &amp; Developed by{" "}
        <span className="font-medium text-text">{site.name}</span>
      </p>
      <p className="mt-1.5 font-mono text-meta text-faint">
        © {year} All rights reserved.
      </p>
      <div className="mt-3">
        <LocalTime />
      </div>
    </footer>
  );
}
