import type { MDXComponents } from "mdx/types";

import {
  Decision,
  Decisions,
  Figure,
  HardPart,
  Metric,
  MetricGrid,
  Retro,
} from "@/components/work/case-study";

/**
 * Required by @next/mdx in the App Router — MDX will not render without it.
 *
 * Two version-specific details that are easy to get wrong here:
 *   1. With a `src/` directory this file must sit at `src/mdx-components.tsx`,
 *      as a sibling of `app/` — not at the repo root.
 *   2. `useMDXComponents` takes NO arguments in this version. The older
 *      `useMDXComponents(components)` merge signature is gone.
 *
 * Styling note: long-form MDX is wrapped in <Prose> by the page that renders
 * it, which already carries the typographic rules. Overrides here are limited
 * to elements Prose cannot reach or that need structural markup.
 */

const components: MDXComponents = {
  // Headings get an id from rehype-slug; make them anchor targets that clear
  // the sticky header.
  h2: ({ children, ...props }) => (
    <h2 {...props} className="scroll-mt-28 text-display-m text-ink">
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 {...props} className="scroll-mt-28 text-xl text-ink">
      {children}
    </h3>
  ),

  // Code blocks. No syntax-highlighting plugin: under Turbopack, rehype plugins
  // must take serializable options, and the highlighters worth using need
  // callbacks. Revisit if that constraint lifts.
  pre: ({ children, ...props }) => (
    <pre
      {...props}
      className="my-6 overflow-x-auto rounded border border-rule bg-code-bg p-4 text-sm leading-relaxed"
    >
      {children}
    </pre>
  ),

  // Tables — remark-gfm emits these; Prose does not style them.
  table: ({ children, ...props }) => (
    <div className="my-6 overflow-x-auto">
      <table {...props} className="w-full border-collapse text-sm">
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }) => (
    <th
      {...props}
      className="border-b border-rule-strong py-2 pr-4 text-left font-mono text-tag uppercase text-ink-muted"
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td {...props} className="border-b border-rule py-2 pr-4 align-top">
      {children}
    </td>
  ),

  hr: () => <hr className="my-12 h-px border-0 bg-rule" />,

  // Case-study blocks, available in every .mdx file without an import.
  Decision,
  Decisions,
  Figure,
  HardPart,
  Metric,
  MetricGrid,
  Retro,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
