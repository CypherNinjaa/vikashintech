import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from "@/lib/og";
import { site } from "@/data/site";

export const alt = `${site.name} — ${site.role}`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: `${site.roleShort} · ${site.location.label}`,
    // Broken so "paper." lands inline at the end of the last line.
    lines: ["I build systems for", "institutions that still run on"],
    italic: "paper.",
  });
}
