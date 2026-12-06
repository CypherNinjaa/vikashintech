import { ArrowDown, Workflow } from "lucide-react";
import type { ArchitectureNode, ProjectCaseStudy } from "@/lib/projects";

interface ArchitectureDiagramProps {
  project: ProjectCaseStudy;
}

const TIERS: readonly {
  key: ArchitectureNode["tier"];
  label: string;
}[] = [
  { key: "client", label: "Client layer" },
  { key: "engine", label: "Core engine" },
  { key: "storage", label: "Storage & edge" },
];

interface PositionedNode {
  node: ArchitectureNode;
  x: number;
  y: number;
  centerY: number;
}

const SVG_WIDTH = 860;
const SVG_HEIGHT = 308;
const NODE_WIDTH = 236;
const NODE_HEIGHT = 82;
const COLUMN_X: readonly number[] = [24, 312, 600];
const STAGE_TOP = 64;
const STAGE_HEIGHT = 220;

function layoutTierNodes(
  nodes: readonly ArchitectureNode[],
  colIndex: number,
): PositionedNode[] {
  const x = COLUMN_X[colIndex];
  const count = nodes.length;
  if (count === 0) return [];

  if (count === 1) {
    const y = STAGE_TOP + (STAGE_HEIGHT - NODE_HEIGHT) / 2;
    return [{ node: nodes[0], x, y, centerY: y + NODE_HEIGHT / 2 }];
  }

  const totalNodesHeight = count * NODE_HEIGHT;
  const gap = Math.max(14, Math.min(24, (STAGE_HEIGHT - totalNodesHeight) / (count - 1)));
  const blockHeight = totalNodesHeight + gap * (count - 1);
  const startY = STAGE_TOP + (STAGE_HEIGHT - blockHeight) / 2;

  return nodes.map((node, index) => {
    const y = startY + index * (NODE_HEIGHT + gap);
    return {
      node,
      x,
      y,
      centerY: y + NODE_HEIGHT / 2,
    };
  });
}

function tierIndicatorColor(tier: ArchitectureNode["tier"]): string {
  if (tier === "engine") return "var(--accent)";
  if (tier === "storage") return "var(--status-live)";
  return "var(--text-muted)";
}

export function ArchitectureDiagram({ project }: ArchitectureDiagramProps) {
  const clientNodes = project.architecture.nodes.filter((n) => n.tier === "client");
  const engineNodes = project.architecture.nodes.filter((n) => n.tier === "engine");
  const storageNodes = project.architecture.nodes.filter((n) => n.tier === "storage");

  const positionedByTier: readonly PositionedNode[][] = [
    layoutTierNodes(clientNodes, 0),
    layoutTierNodes(engineNodes, 1),
    layoutTierNodes(storageNodes, 2),
  ];

  const connections: {
    id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    accent: boolean;
  }[] = [];

  for (let tierIdx = 0; tierIdx < 2; tierIdx += 1) {
    const fromNodes = positionedByTier[tierIdx];
    const toNodes = positionedByTier[tierIdx + 1];

    for (let i = 0; i < fromNodes.length; i += 1) {
      const src = fromNodes[i];
      for (let j = 0; j < toNodes.length; j += 1) {
        const dst = toNodes[j];
        connections.push({
          id: `${src.node.id}-${dst.node.id}`,
          x1: src.x + NODE_WIDTH,
          y1: src.centerY,
          x2: dst.x,
          y2: dst.centerY,
          accent: i === 0 && j === 0,
        });
      }
    }
  }

  const patternId = `arch-grid-${project.slug}`;
  const arrowMutedId = `arch-arrow-muted-${project.slug}`;
  const arrowAccentId = `arch-arrow-accent-${project.slug}`;

  const tierGroups = [
    { key: "client" as const, label: "Client layer", nodes: clientNodes },
    { key: "engine" as const, label: "Core engine", nodes: engineNodes },
    { key: "storage" as const, label: "Storage & edge", nodes: storageNodes },
  ];

  return (
    <figure
      aria-label={`${project.name} system architecture diagram`}
      className="border-y border-[var(--border-subtle)] py-6"
    >
      {/* Desktop schematic SVG (md and up) */}
      <div className="hidden md:block">
        <div className="surface-well overflow-hidden rounded-[16px]">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            role="img"
            aria-label={`Three-tier architecture flow for ${project.name}: Client layer to Core engine to Storage and edge`}
            className="block h-auto w-full select-none"
          >
            <defs>
              <pattern
                id={patternId}
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="1"
                  cy="1"
                  r="0.9"
                  fill="var(--border-strong)"
                  opacity="0.35"
                />
              </pattern>
              <marker
                id={arrowMutedId}
                viewBox="0 0 8 8"
                refX="6.5"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--border-strong)" />
              </marker>
              <marker
                id={arrowAccentId}
                viewBox="0 0 8 8"
                refX="6.5"
                refY="4"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent)" />
              </marker>
            </defs>

            <rect
              x="0"
              y="0"
              width={SVG_WIDTH}
              height={SVG_HEIGHT}
              fill={`url(#${patternId})`}
            />

            {/* Vertical tier separators */}
            <line
              x1="286"
              y1="20"
              x2="286"
              y2={SVG_HEIGHT - 20}
              stroke="var(--border-subtle)"
              strokeDasharray="3 4"
            />
            <line
              x1="574"
              y1="20"
              x2="574"
              y2={SVG_HEIGHT - 20}
              stroke="var(--border-subtle)"
              strokeDasharray="3 4"
            />

            {/* Tier column headings */}
            {TIERS.map((tier, idx) => {
              const colX = COLUMN_X[idx];
              return (
                <g key={tier.key}>
                  <circle
                    cx={colX + 6}
                    cy={31}
                    r="3.5"
                    fill={tierIndicatorColor(tier.key)}
                  />
                  <text
                    x={colX + 18}
                    y={35}
                    fill="var(--text-muted)"
                    fontSize="12"
                    fontFamily="var(--font-mono)"
                  >
                    {tier.label}
                  </text>
                  <line
                    x1={colX}
                    y1={48}
                    x2={colX + NODE_WIDTH}
                    y2={48}
                    stroke="var(--border-subtle)"
                  />
                </g>
              );
            })}

            {/* Data flow Bezier connectors */}
            {connections.map((edge) => {
              const midX = (edge.x1 + edge.x2) / 2;
              const d = `M ${edge.x1} ${edge.y1} C ${midX} ${edge.y1}, ${midX} ${edge.y2}, ${edge.x2 - 3} ${edge.y2}`;
              return (
                <path
                  key={edge.id}
                  d={d}
                  fill="none"
                  stroke={edge.accent ? "var(--accent)" : "var(--border-strong)"}
                  strokeWidth={edge.accent ? 1.6 : 1.2}
                  strokeOpacity={edge.accent ? 0.92 : 0.72}
                  markerEnd={`url(#${edge.accent ? arrowAccentId : arrowMutedId})`}
                />
              );
            })}

            {/* Architecture nodes */}
            {positionedByTier.flat().map(({ node, x, y, centerY }) => {
              const isEngine = node.tier === "engine";
              return (
                <g key={node.id}>
                  <rect
                    x={x}
                    y={y}
                    width={NODE_WIDTH}
                    height={NODE_HEIGHT}
                    rx="10"
                    fill="var(--bg-surface)"
                    stroke={isEngine ? "var(--accent)" : "var(--border-strong)"}
                    strokeWidth={isEngine ? 1.35 : 1}
                    strokeOpacity={isEngine ? 0.65 : 0.85}
                  />

                  {/* Connection anchor ports */}
                  {node.tier !== "client" && (
                    <circle
                      cx={x}
                      cy={centerY}
                      r="3"
                      fill="var(--bg-surface)"
                      stroke={isEngine ? "var(--accent)" : "var(--border-strong)"}
                      strokeWidth="1.25"
                    />
                  )}
                  {node.tier !== "storage" && (
                    <circle
                      cx={x + NODE_WIDTH}
                      cy={centerY}
                      r="3"
                      fill="var(--bg-surface)"
                      stroke={isEngine ? "var(--accent)" : "var(--border-strong)"}
                      strokeWidth="1.25"
                    />
                  )}

                  <circle
                    cx={x + 16}
                    cy={y + 28}
                    r="3.2"
                    fill={tierIndicatorColor(node.tier)}
                  />
                  <text
                    x={x + 28}
                    y={y + 32}
                    fill="var(--text-primary)"
                    fontSize="13.5"
                    fontWeight="500"
                    fontFamily="var(--font-sans)"
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + 16}
                    y={y + 58}
                    fill="var(--text-secondary)"
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                  >
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Mobile vertical schematic stack (down to 390px, zero nested rounded cards) */}
      <div className="space-y-4 md:hidden">
        {tierGroups.map((tier, idx) => (
          <div key={tier.key}>
            <div className="mb-2.5 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: tierIndicatorColor(tier.key) }}
              />
              <span className="type-mono-telemetry text-[var(--text-muted)]">
                {tier.label}
              </span>
            </div>

            <div className="space-y-2.5">
              {tier.nodes.map((node) => (
                <div
                  key={node.id}
                  className={
                    node.tier === "engine"
                      ? "surface-panel rounded-[10px] border-[var(--accent)]/50 px-4 py-3"
                      : "surface-panel rounded-[10px] px-4 py-3"
                  }
                >
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    {node.label}
                  </p>
                  <p className="type-mono-telemetry mt-0.5 text-xs text-[var(--text-secondary)]">
                    {node.sublabel}
                  </p>
                </div>
              ))}
            </div>

            {idx < tierGroups.length - 1 && (
              <div
                aria-hidden="true"
                className="flex justify-center py-2 text-[var(--accent)]"
              >
                <ArrowDown className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Monospace data-flow telemetry caption */}
      <figcaption className="mt-5 flex items-start gap-2.5 pt-1 text-[var(--text-secondary)]">
        <Workflow
          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]"
          aria-hidden="true"
        />
        <span className="type-mono-telemetry text-[var(--text-secondary)]">
          {project.architecture.flowSummary}
        </span>
      </figcaption>
    </figure>
  );
}
