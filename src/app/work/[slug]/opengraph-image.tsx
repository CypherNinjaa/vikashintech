import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";
import { caseStudies, getProject } from "@/data/projects";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return caseStudies.map((project) => ({ slug: project.slug }));
}

export async function generateImageMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  return [
    {
      id: "card",
      alt: project ? `${project.name} — ${project.thesis}` : "Case study",
      size: OG_SIZE,
      contentType: OG_CONTENT_TYPE,
    },
  ];
}

// `params` is a Promise in this version — destructuring without awaiting
// yields undefined and renders a card with a blank title.
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);

  return renderOgCard({
    eyebrow: "Case study",
    lines: [project?.name ?? "Work"],
    meta: project?.stack.slice(0, 3).join(" · "),
  });
}
