import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { Container, Prose, Rule, TagList } from "@/components/primitives";
import { formatPostDate, getPost, posts } from "@/data/posts";
import { site } from "@/data/site";

/**
 * A post page. Metadata comes from `data/posts.ts`, the body from
 * `content/writing/[slug].mdx` — the same split the case studies use, and for
 * the same reason: @next/mdx parses no frontmatter.
 */

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

// Only the slugs above exist; anything else is a 404 rather than a runtime
// failure on the dynamic import below.
export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) return {};

  const title = post.title;
  const description = post.summary;

  return {
    title,
    description,
    alternates: { canonical: `/writing/${slug}` },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url: `${site.url}/writing/${slug}`,
      siteName: site.name,
      title: `${title} — ${site.name}`,
      description,
      publishedTime: post.publishedAt,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${site.name}`,
      description,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) notFound();

  // The `.mdx` extension is required — the dynamic import is resolved by the
  // bundler, not by Node's extension guessing.
  const { default: Body } = await import(`@/content/writing/${slug}.mdx`);

  /*
    `posts` is newest-first, so index-1 is the *newer* neighbour. Labelled
    "Newer"/"Older" rather than "Previous"/"Next" because for a reverse-
    chronological list those words point in opposite directions depending on
    whether you mean the array or the calendar.
  */
  const position = posts.findIndex((entry) => entry.slug === slug);
  const newer = position > 0 ? posts[position - 1] : null;
  const older = position < posts.length - 1 ? posts[position + 1] : null;

  return (
    <article>
      {/* ── MASTHEAD ──────────────────────────────────────────────────────── */}
      <header className="pt-16 pb-10 sm:pt-20">
        <Container>
          <Link
            href="/writing"
            className="group inline-flex items-center gap-2 font-mono text-tag uppercase text-ink-faint transition-colors hover:text-ink"
          >
            <ArrowLeft
              aria-hidden
              strokeWidth={1.5}
              className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            />
            All writing
          </Link>

          <h1 className="mt-8 max-w-(--container-prose) text-display-l text-balance text-ink">
            {post.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-tag uppercase text-ink-faint">
            <time dateTime={post.publishedAt}>
              {formatPostDate(post.publishedAt)}
            </time>
            <span aria-hidden className="text-rule-strong">
              ·
            </span>
            <span>{post.readingMinutes} min read</span>
            <span aria-hidden className="text-rule-strong">
              ·
            </span>
            <TagList items={post.tags} />
          </div>
        </Container>
      </header>

      <Container>
        <Rule />
      </Container>

      {/* ── BODY ──────────────────────────────────────────────────────────── */}
      <Container>
        <div className="py-10">
          <Prose>
            <Body />
          </Prose>
        </div>
      </Container>

      {/* ── NEWER / OLDER ─────────────────────────────────────────────────── */}
      <Container>
        <Rule />
        <nav
          aria-label="More writing"
          className="grid gap-6 py-10 sm:grid-cols-2"
        >
          {newer ? (
            <Link href={`/writing/${newer.slug}`} className="group">
              <span className="font-mono text-label uppercase text-ink-faint">
                Newer
              </span>
              <span className="mt-2 flex items-baseline gap-2 text-ink">
                <ArrowLeft
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 shrink-0 translate-y-0.5 text-ink-faint transition-transform duration-200 group-hover:-translate-x-0.5"
                />
                <span className="text-pretty">{newer.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}

          {older ? (
            <Link href={`/writing/${older.slug}`} className="group sm:text-right">
              <span className="font-mono text-label uppercase text-ink-faint">
                Older
              </span>
              <span className="mt-2 flex items-baseline gap-2 text-ink sm:justify-end">
                <span className="text-pretty">{older.title}</span>
                <ArrowRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="size-3.5 shrink-0 translate-y-0.5 text-ink-faint transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ) : null}
        </nav>
      </Container>
    </article>
  );
}
