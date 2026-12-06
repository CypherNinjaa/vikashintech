import { site, stackMatrix } from "./site";
import { projects } from "./projects";

export function generatePlainTextBrief(): string {
  const lines: string[] = [
    `# ${site.name} (${site.brand})`,
    `> ${site.role} · ${site.location.label}`,
    "",
    `- Website: ${site.url}`,
    `- Email: ${site.email}`,
    `- GitHub: ${site.socials.github.url}`,
    `- LinkedIn: ${site.socials.linkedin.url}`,
    `- X: ${site.socials.x.url}`,
    `- Status: ${site.availability.detail}`,
    "",
    "## Selected Projects (Verified GitHub Commit History)",
    "",
  ];

  for (const p of projects) {
    lines.push(`### ${p.name} (${p.commitWindow} · ${p.status} · ${p.commitsLabel})`);
    lines.push(p.oneLiner);
    lines.push("");
    lines.push(p.summary);
    lines.push(`- Stack: ${p.stack.join(", ")}`);
    if (p.liveUrl) lines.push(`- Live: ${p.liveUrl}`);
    lines.push(`- Source: ${p.repoUrl}`);
    lines.push(`- Deep dive: ${site.url}/work/${p.slug}/`);
    lines.push("");
  }

  lines.push("## Core Stack", "");
  for (const row of stackMatrix) {
    lines.push(`- **${row.layer}:** ${row.tools.join(", ")}`);
  }

  return lines.join("\n");
}
