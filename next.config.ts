import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `md` is deliberately absent: @next/mdx's `extension` option for .md files is
  // documented as a webpack-only path, and this project builds with Turbopack.
  // All content is authored as .mdx.
  pageExtensions: ["ts", "tsx", "mdx"],
};

const withMDX = createMDX({
  options: {
    /**
     * Plugins must be STRINGS with serializable options under Turbopack —
     * imported plugin functions cannot cross the JS/Rust boundary and are
     * silently ignored. That silence is the trap: the build succeeds and the
     * plugin simply never runs.
     *
     * Consequence: any plugin whose config needs a callback cannot be used here
     * at all. Nothing below takes one.
     */
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: ["rehype-slug"],
  },
});

export default withMDX(nextConfig);
