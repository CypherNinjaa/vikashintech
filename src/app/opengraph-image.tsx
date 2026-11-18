import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";
import { site } from "@/data/site";

export const dynamic = "force-static";
export const alt = `${site.name} — ${site.role}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: `${site.role} · ${site.location.label}`,
    lines: ["Bikash Kumar"],
    italic: undefined,
    meta: "vikashin.tech",
  });
}
