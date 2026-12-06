import type { Metadata } from "next";
import { site } from "@/lib/site";
import { ProjectsShowcase } from "@/components/home/ProjectsShowcase";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Four verified builds by Vikash (vikashintech) across encrypted Android systems, local-first web apps, and full-stack TypeScript.",
  openGraph: {
    title: "Projects — vikashintech",
    description:
      "Four builds across Android systems, local-first web apps, and full-stack TypeScript.",
    url: `${site.url}/work/`,
  },
};

export default function WorkPage() {
  return (
    <div className="editorial-shell pt-24 pb-16 sm:pt-28 sm:pb-24">
      <header className="max-w-[60ch]">
        <h1 className="type-section text-[var(--text-primary)]">Projects</h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
          Four builds across Android systems, local-first web apps, and full-stack TypeScript.
        </p>
      </header>

      <div className="mt-10 sm:mt-12">
        <ProjectsShowcase showHeader={false} />
      </div>
    </div>
  );
}
