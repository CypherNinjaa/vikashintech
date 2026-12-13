import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { projects, person } from '../src/data.js';
import { renderers, renderArchSvg, esc, pad, caseHref } from '../src/render.js';

const SITE_URL = 'https://vikashin.tech';
const DATE_MODIFIED_ISO = '2026-12-13T00:00:00+05:30';

function trimDesc(text, max = 160) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\-—]+$/, '')}…`;
}

function replaceEmptyTag(html, attrPattern, innerHtml) {
  const re = new RegExp(`(<([a-z0-9]+)[^>]*${attrPattern}[^>]*>)\\s*(</\\2>)`, 'gi');
  return html.replace(re, `$1${innerHtml}$3`);
}

function prerenderIndexHtml(html) {
  let out = html.replace('<html lang="en">', '<html lang="en" data-prerendered="true">');

  // Pre-render all [data-render="..."] containers using the exact shared renderers
  for (const [key, fn] of Object.entries(renderers)) {
    out = replaceEmptyTag(out, `data-render="${key}"`, fn());
  }

  // Pre-render [data-bind="..."] text nodes
  for (const key of ['availability', 'location', 'email']) {
    if (person[key]) {
      out = replaceEmptyTag(out, `data-bind="${key}"`, esc(person[key]));
    }
  }

  // Replace placeholder href="#" on mailto links with the real mailto href
  out = out.replace(/href="#"\s+data-bind-href="mailto"/g, `href="mailto:${person.email}" data-bind-href="mailto"`);

  // Pre-populate the initial sticky work caption with project 0 (Ambry)
  const first = projects[0];
  if (first) {
    out = replaceEmptyTag(out, 'class="caption__title"', esc(first.title));
    out = replaceEmptyTag(out, 'class="caption__kind"', esc(first.kind));
    out = replaceEmptyTag(out, 'data-k="platform"', esc(first.platform));
    out = replaceEmptyTag(out, 'data-k="year"', esc(first.year));
    out = replaceEmptyTag(out, 'data-k="stack"', esc(first.stack.join(', ')));
    out = replaceEmptyTag(out, 'data-k="result"', esc(first.result));
    out = out.replace(
      /(<a class="btn btn--ink caption__open" href=")[^"]*(")/,
      `$1${caseHref(first.id)}$2 aria-label="Open ${esc(first.title)} engineering case study"`,
    );
    out = out.replace(
      /<a class="btn btn--outline caption__visit" href="#" target="_blank" rel="noopener">Live site<\/a>/,
      `<a class="btn btn--outline caption__visit" href="${esc(first.url)}" target="_blank" rel="noopener" aria-label="${esc(first.cta || 'Live site')}: ${esc(first.title)}">${esc(first.cta || 'Live site')}</a>`,
    );
  }

  return out;
}

function buildCaseStructuredData(p, canonicalUrl) {
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TechArticle',
          '@id': `${canonicalUrl}#article`,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
          headline: `${p.title} — ${p.kind}`,
          description: p.summary,
          url: canonicalUrl,
          image: `${SITE_URL}${p.image}`,
          datePublished: `${p.year}-01-01T00:00:00+05:30`,
          dateModified: DATE_MODIFIED_ISO,
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: person.fullName,
            alternateName: person.name,
            url: `${SITE_URL}/`,
          },
          publisher: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: person.fullName,
            url: `${SITE_URL}/`,
          },
          keywords: p.stack.join(', '),
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Vikashintech', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: p.title, item: canonicalUrl },
          ],
        },
      ],
    },
    null,
    2,
  );
}

function prerenderCaseHtml(templateHtml, p, idx) {
  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const canonicalUrl = `${SITE_URL}${caseHref(p.id)}`;
  const pageTitle = `${p.title} — Architecture Case Study | ${person.fullName}`;
  const pageDesc = trimDesc(`${p.title}: ${p.kind}. ${p.summary}`, 160);
  const ogAlt = `${p.title} — ${p.kind} by ${person.fullName} (${person.name})`;
  const jsonLd = buildCaseStructuredData(p, canonicalUrl);

  let out = templateHtml;

  // Root attributes + initial tint tokens (prevents color flash)
  out = out.replace(
    '<html lang="en">',
    `<html lang="en" data-project="${esc(p.id)}" data-prerendered="true" style="--tint:${p.tint};--art-bg:${p.artBg || '#14171a'};--sky-top:#6FB2E8;--sky-bot:#EDF5FC">`,
  );

  // Per-project <head> SEO metadata
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(pageTitle)}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/i,
    `<meta name="description" content="${esc(pageDesc)}" />`,
  );
  out = out.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/i,
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${esc(pageTitle)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:description" content="${esc(pageDesc)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:alt" content="${esc(ogAlt)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${esc(pageTitle)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:description" content="${esc(pageDesc)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:image:alt" content="${esc(ogAlt)}" />`,
  );

  // Inject article timestamps + static JSON-LD inside <head>
  const articleMetaAndLd = `    <meta property="article:published_time" content="${p.year}-01-01T00:00:00+05:30" />
    <meta property="article:modified_time" content="${DATE_MODIFIED_ISO}" />
    <meta property="article:author" content="${SITE_URL}/" />
    <script type="application/ld+json">
${jsonLd}
    </script>
  </head>`;
  out = out.replace(/<\/head>/i, articleMetaAndLd);

  // Fill body slots
  out = out.replace(
    /(<span class="pill pill--soft" data-cs="index">)[^<]*(<\/span>)/,
    `$1${pad(idx + 1)} / ${pad(projects.length)}$2`,
  );
  out = replaceEmptyTag(out, 'data-cs="platform"', esc(p.platform));
  out = replaceEmptyTag(out, 'data-cs="year"', esc(p.year));
  out = replaceEmptyTag(out, 'data-cs="title"', esc(p.title));
  out = replaceEmptyTag(out, 'data-cs="kind"', esc(p.kind));
  out = replaceEmptyTag(out, 'data-cs="summary"', esc(p.summary));
  out = replaceEmptyTag(out, 'data-cs="result"', esc(p.result));
  out = replaceEmptyTag(out, 'data-cs="problem"', esc(p.problem));
  out = replaceEmptyTag(out, 'data-cs="arch"', renderArchSvg(p.arch, p.tint));
  out = replaceEmptyTag(out, 'data-cs="tradeoff"', esc(p.tradeoff));
  out = replaceEmptyTag(out, 'data-cs="did"', p.did.map((d) => `<li>${esc(d)}</li>`).join(''));
  out = replaceEmptyTag(out, 'data-cs="stack"', p.stack.map((s) => `<li>${esc(s)}</li>`).join(''));

  const mediaHtml = `<div class="cs__frame"><img class="cs__img" src="${esc(p.image)}"${p.imageSm ? ` srcset="${esc(p.imageSm)} ${p.widthSm}w, ${esc(p.image)} ${p.width}w" sizes="(max-width: 900px) 94vw, 960px"` : ''} width="${p.width}" height="${p.height}" alt="${esc(p.title)} — ${esc(p.kind)}" decoding="async" /></div>`;
  out = replaceEmptyTag(out, 'data-cs="media"', mediaHtml);

  const pagerHtml = `<a class="cs__pager-card" href="${caseHref(prev.id)}"><span class="cs__pager-dir">← Previous project</span><strong>${esc(prev.title)}</strong><span>${esc(prev.kind)}</span></a><a class="cs__pager-card cs__pager-card--next" href="${caseHref(next.id)}"><span class="cs__pager-dir">Next project →</span><strong>${esc(next.title)}</strong><span>${esc(next.kind)}</span></a>`;
  out = replaceEmptyTag(out, 'data-cs="pager"', pagerHtml);
  out = replaceEmptyTag(out, 'data-render="socials"', renderers.socials());

  out = out.replace(
    /<a class="btn btn--ink" data-cs-href="live" href="#" target="_blank" rel="noopener">Live site<\/a>/,
    `<a class="btn btn--ink" data-cs-href="live" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.cta || 'Visit live site')}</a>`,
  );
  out = out.replace(
    /<a class="btn btn--outline" data-cs-href="repo" href="#" target="_blank" rel="noopener">Source on GitHub<\/a>/,
    `<a class="btn btn--outline" data-cs-href="repo" href="${esc(p.repo)}" target="_blank" rel="noopener">${esc(p.secondaryCta || 'Source on GitHub')}</a>`,
  );
  out = out.replace(
    /(<a class="dock__link" data-cs-href="next" href=")[^"]*(")/,
    `$1${caseHref(next.id)}$2`,
  );

  return out;
}

function buildLegacyCaseRedirectHtml() {
  const validIdsJson = JSON.stringify(projects.map((p) => p.id));
  const linksHtml = projects
    .map(
      (p) =>
        `          <li><a href="${caseHref(p.id)}"><strong>${esc(p.title)}</strong> — ${esc(p.kind)}</a></li>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Architecture Case Studies — Bikash Kumar (Vikashintech)</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <script>
      (function () {
        var valid = ${validIdsJson};
        var params = new URLSearchParams(window.location.search);
        var id = params.get('project');
        var target = valid.indexOf(id) !== -1 ? '/case/' + encodeURIComponent(id) + '/' : '/case/ambry/';
        window.location.replace(target);
      })();
    </script>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #0d1838; color: #eef4ff; margin: 0; padding: 48px 20px; line-height: 1.6; }
      main { max-width: 640px; margin: 0 auto; }
      a { color: #ffd27a; }
      ul { padding-left: 20px; }
      li { margin-bottom: 10px; }
    </style>
  </head>
  <body>
    <main>
      <h1>Architecture Case Studies</h1>
      <p>Case studies have moved to clean permanent URLs. Choose a project below or return to <a href="/">vikashin.tech</a>:</p>
      <ul>
${linksHtml}
      </ul>
    </main>
  </body>
</html>
`;
}

export function seoPrerenderPlugin() {
  let outDir = 'dist';
  let rootDir = process.cwd();

  return {
    name: 'vikashintech-seo-prerender',
    enforce: 'post',

    configResolved(config) {
      rootDir = config.root;
      outDir = config.build.outDir;
    },

    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url) {
          const match = req.url.match(/^\/case\/([a-z0-9-]+)\/?(?:\?.*)?$/i);
          if (match && projects.some((p) => p.id === match[1])) {
            req.url = `/case.html?project=${encodeURIComponent(match[1])}`;
          }
        }
        next();
      });
    },

    closeBundle() {
      const distPath = resolve(rootDir, outDir);
      const indexPath = join(distPath, 'index.html');
      const casePath = join(distPath, 'case.html');

      // 1. Pre-render dist/index.html in place
      if (existsSync(indexPath)) {
        const rawIndex = readFileSync(indexPath, 'utf8');
        writeFileSync(indexPath, prerenderIndexHtml(rawIndex), 'utf8');
      }

      // 2. Emit dedicated pre-rendered static HTML page per project at dist/case/<id>/index.html
      //    and replace legacy dist/case.html with a clean noindex redirector
      if (existsSync(casePath)) {
        const templateHtml = readFileSync(casePath, 'utf8');

        projects.forEach((p, idx) => {
          const projectDir = join(distPath, 'case', p.id);
          mkdirSync(projectDir, { recursive: true });
          writeFileSync(join(projectDir, 'index.html'), prerenderCaseHtml(templateHtml, p, idx), 'utf8');
        });

        writeFileSync(casePath, buildLegacyCaseRedirectHtml(), 'utf8');
      }
    },
  };
}
