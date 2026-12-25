import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { projects, person, capabilities, experience, services, stack, numbers, builds } from '../src/data.js';
import { blogPosts, getBlogPostBySlug } from '../src/blog-data.js';
import { renderers, renderArchSvg, esc, pad, caseHref } from '../src/render.js';

const SITE_URL = 'https://vikashin.tech';
const DATE_PUBLISHED_ISO = '2026-06-01T00:00:00+05:30';
const DATE_MODIFIED_ISO = '2026-12-25T00:00:00+05:30';
const EFFECTIVE_DATE_HUMAN = 'December 25, 2026';

const ADSENSE_META_TAG = '<meta name="google-adsense-account" content="ca-pub-9726297865902200" />';
const ADSENSE_SCRIPT_TAG = `<script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9726297865902200"
      crossorigin="anonymous"
    ></script>`;

const FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Caveat:wght@600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Silkscreen:wght@400;700&display=swap';

const CF_BEACON_SCRIPT = `<script>
      if (/(^|\\.)vikashin\\.tech$/.test(location.hostname)) {
        const s = document.createElement('script');
        s.defer = true;
        s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
        s.dataset.cfBeacon = '{"token":"86750f98e5d9407dbfe9ef35068dd93d"}';
        document.head.appendChild(s);
      }
    </script>`;

const LIVE_IST_SCRIPT = `<script>
      (function () {
        var el = document.querySelector('[data-live-ist]');
        if (!el) return;
        function tick() {
          try {
            var now = new Intl.DateTimeFormat('en-IN', {
              timeZone: 'Asia/Kolkata',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            }).format(new Date());
            el.textContent = 'Patna, IN · ' + now + ' IST';
          } catch (e) {
            el.textContent = 'Patna, IN · IST';
          }
        }
        tick();
        setInterval(tick, 30000);
      })();
    </script>`;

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

function replaceTagText(html, attrPattern, innerText) {
  const re = new RegExp(`(<([a-z0-9]+)[^>]*${attrPattern}[^>]*>)[^<]*(</\\2>)`, 'gi');
  return html.replace(re, `$1${innerText}$3`);
}

function extractStylesheetLinks(builtHtml) {
  const matches = builtHtml.match(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi) || [];
  return matches.filter((tag) => /href=["']\/assets\//i.test(tag)).join('\n    ');
}

/* ============================================================================
   1. HOMEPAGE PRERENDER
   ============================================================================ */
function prerenderIndexHtml(html) {
  let out = html.replace('<html lang="en">', '<html lang="en" data-prerendered="true">');

  // Pre-render all [data-render="..."] containers using the shared pure renderers
  for (const [key, fn] of Object.entries(renderers)) {
    if (typeof fn === 'function') {
      out = replaceEmptyTag(out, `data-render="${key}"`, fn());
    }
  }

  // Pre-render [data-bind="..."] text nodes
  for (const key of ['availability', 'location', 'shortLocation', 'email', 'responseTime', 'fullName', 'role']) {
    if (person[key]) {
      out = replaceEmptyTag(out, `data-bind="${key}"`, esc(person[key]));
    }
  }

  // Replace any placeholder href="#" on mailto / resume links
  out = out.replace(/href="#"(\s+[^>]*data-bind-href="mailto")/g, `href="mailto:${person.email}"$1`);
  out = out.replace(/href="#"(\s+[^>]*data-bind-href="resume")/g, `href="${person.resume}"$1`);

  return out;
}

/* ============================================================================
   2. CASE STUDY PRERENDER (/case/<id>/index.html)
   ============================================================================ */
function buildCaseStructuredData(p, canonicalUrl) {
  const articleText = [
    p.title,
    p.kind,
    p.summary,
    p.problem,
    p.tradeoff,
    ...(p.did || []),
    ...(p.deepDive || []),
    ...(p.metrics || []).map((m) => `${m.value} ${m.label}`),
  ].join(' ');
  const wordCount = articleText.trim().split(/\s+/).filter(Boolean).length;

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
          image: {
            '@type': 'ImageObject',
            url: `${SITE_URL}${p.image}`,
            width: p.width || 900,
            height: p.height || 600,
          },
          wordCount,
          inLanguage: 'en-US',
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

  out = out.replace(
    '<html lang="en">',
    `<html lang="en" data-project="${esc(p.id)}" data-prerendered="true" data-theme="${esc(p.theme || 'obsidian')}" style="--tint:${p.tint};--art-bg:${p.artBg || '#14171a'}">`,
  );

  // Per-project <head> SEO metadata
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(pageTitle)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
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
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${esc(pageDesc)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image" content="${SITE_URL}${esc(p.image)}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:width" content="${p.width || 900}" />`,
  );
  out = out.replace(
    /<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:height" content="${p.height || 600}" />`,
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
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${esc(pageDesc)}" />`,
  );
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:image" content="${SITE_URL}${esc(p.image)}" />`,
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
  out = replaceTagText(out, 'data-cs="date"', esc(p.date || p.year));
  out = replaceTagText(out, 'data-cs="index"', `${pad(idx + 1)} / ${pad(projects.length)}`);
  out = replaceEmptyTag(out, 'data-cs="platform"', esc(p.platform));
  out = replaceEmptyTag(out, 'data-cs="year"', esc(p.year));
  out = replaceEmptyTag(out, 'data-cs="title"', esc(p.title.toUpperCase()));
  out = replaceEmptyTag(out, 'data-cs="kind"', esc(p.kind));
  out = replaceEmptyTag(out, 'data-cs="summary"', esc(p.summary));
  out = replaceEmptyTag(out, 'data-cs="role"', esc(p.role || person.role));
  out = replaceEmptyTag(out, 'data-cs="timeline"', esc(p.timeline || p.year));
  out = replaceEmptyTag(out, 'data-cs="stack-short"', esc(p.stack.slice(0, 4).join(' · ')));
  out = replaceEmptyTag(out, 'data-cs="impact"', esc(p.result));
  out = replaceEmptyTag(out, 'data-cs="result"', esc(p.result));
  out = replaceEmptyTag(out, 'data-cs="problem"', esc(p.problem));
  out = replaceEmptyTag(out, 'data-cs="arch"', renderArchSvg(p.arch, p.tint));
  out = replaceEmptyTag(out, 'data-cs="tradeoff"', esc(p.tradeoff));
  out = replaceEmptyTag(out, 'data-cs="did"', p.did.map((d) => `<li>${esc(d)}</li>`).join(''));
  out = replaceEmptyTag(out, 'data-cs="stack"', p.stack.map((s) => `<li>${esc(s)}</li>`).join(''));
  out = replaceEmptyTag(out, 'data-cs="deep-dive"', (p.deepDive || []).map((para) => `<p>${esc(para)}</p>`).join(''));

  const metricsHtml = (p.metrics || [])
    .map(
      (m) =>
        `<article class="kpi-card kpi-card--${esc(m.tone || 'butter')}"><span class="kpi-card__val">${esc(m.value)}</span><p class="kpi-card__label">${esc(m.label)}</p></article>`,
    )
    .join('');
  out = replaceEmptyTag(out, 'data-cs="metrics"', metricsHtml);

  const mediaHtml = `<img class="cs-img" src="${esc(p.image)}"${p.imageSm ? ` srcset="${esc(p.imageSm)} ${p.widthSm}w, ${esc(p.image)} ${p.width}w" sizes="(max-width: 900px) 94vw, 960px"` : ''} width="${p.width}" height="${p.height}" alt="${esc(p.title)} — ${esc(p.kind)}" decoding="async" />`;
  out = replaceEmptyTag(out, 'data-cs="media"', mediaHtml);

  const pagerHtml = `<a class="cs-pager__card" data-theme="${esc(prev.theme || 'obsidian')}" href="${caseHref(prev.id)}"><span class="cs-pager__dir">← Previous project</span><strong>${esc(prev.title)}</strong><span>${esc(prev.kind)}</span></a><a class="cs-pager__card cs-pager__card--next" data-theme="${esc(next.theme || 'gold')}" href="${caseHref(next.id)}"><span class="cs-pager__dir">Next project →</span><strong>${esc(next.title)}</strong><span>${esc(next.kind)}</span></a>`;
  out = replaceEmptyTag(out, 'data-cs="pager"', pagerHtml);

  const relatedPost =
    blogPosts.find((b) => b.relatedCaseId === p.id) ||
    (p.id === 'oasis-restro' ? getBlogPostBySlug('edge-first-nextjs-cloudflare-workers-local-seo') : null);
  const relatedArticleHtml = relatedPost
    ? `<aside class="article-related-case" aria-label="Related engineering article"><div><strong>Companion technical article: ${esc(relatedPost.title)}</strong><span>${esc(relatedPost.category)} · ${relatedPost.readMinutes} min read — ${esc(relatedPost.summary)}</span></div><a class="btn-ink" href="/blog/${esc(relatedPost.slug)}/">Read article →</a></aside>`
    : `<aside class="article-related-case" aria-label="Engineering blog"><div><strong>More architecture write-ups</strong><span>Read 8 original engineering articles on Android cryptography, pure-Rust Win32 tools, local-first PWAs, RBAC backends, and edge SEO.</span></div><a class="btn-ink" href="/blog/">Browse blog →</a></aside>`;
  out = replaceEmptyTag(out, 'data-cs="related-article"', relatedArticleHtml);

  out = replaceEmptyTag(out, 'data-render="socials"', renderers.socials());
  out = replaceEmptyTag(out, 'data-render="socialDots"', renderers.socialDots());

  // Update action hrefs and labels
  out = out.replace(
    /(<a[^>]*data-cs-href="live"[^>]*href=")[^"]*("[^>]*>[\s\S]*?<span[^>]*data-cs="cta-label"[^>]*>)[^<]*(<\/span>)/i,
    `$1${esc(p.url)}$2${esc(p.cta || 'Visit live site')}$3`,
  );
  out = out.replace(
    /(<a[^>]*data-cs-href="repo"[^>]*href=")[^"]*("[^>]*>)[^<]*(<\/a>)/i,
    `$1${esc(p.repo)}$2${esc(p.secondaryCta || 'Source on GitHub')}$3`,
  );
  out = out.replace(
    /(<a[^>]*data-cs-href="next"[^>]*href=")[^"]*(")/i,
    `$1${caseHref(next.id)}$2`,
  );

  return out;
}

/* ============================================================================
   3. LEGACY /case.html REDIRECTOR (noindex, follow)
   ============================================================================ */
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
    <meta name="theme-color" content="#F8F7F2" />
    ${ADSENSE_META_TAG}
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
      body { font-family: system-ui, -apple-system, sans-serif; background: #F8F7F2; color: #161618; margin: 0; padding: 48px 20px; line-height: 1.6; }
      main { max-width: 640px; margin: 0 auto; background: #fff; border: 1.5px solid #161618; border-radius: 14px; padding: 32px; box-shadow: 4px 4px 0 #161618; }
      a { color: #2452E6; }
      ul { padding-left: 20px; }
      li { margin-bottom: 10px; }
    </style>
  </head>
  <body>
    <main>
      <h1>Architecture Case Studies</h1>
      <p>Case studies live at permanent URLs. Choose a project below or return to <a href="/">vikashin.tech</a>:</p>
      <ul>
${linksHtml}
      </ul>
    </main>
  </body>
</html>
`;
}

/* ============================================================================
   4. SHARED SHELL FOR ALL 5 STANDALONE / ADSENSE PAGES
   ============================================================================ */
function renderStudioNav(activeRoute) {
  const navIcons = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" /></svg>',
    about: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 20a7 7 0 0 1 14 0" /></svg>',
    work: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="7" rx="1" /><rect x="14" y="4" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>',
    blog: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M8 7h8M8 11h8M8 15h5" /></svg>',
    lab: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6m-5 0v5.5L5.2 17a2.5 2.5 0 0 0 2.1 3.8h9.4a2.5 2.5 0 0 0 2.1-3.8L14 8.5V3" /></svg>',
  };
  const tab = (href, label, key) => {
    const isActive = activeRoute === key;
    return `<a class="studio-nav__tab${isActive ? ' is-active' : ''}" href="${href}"${isActive ? ' aria-current="page"' : ''}>${navIcons[key] || ''}<span>${label}</span></a>`;
  };
  return `<header class="studio-nav">
      <div class="studio-nav__inner">
        <div class="studio-nav__left">
          <a class="studio-nav__brand" href="/" aria-label="Vikashintech Home">
            <span class="studio-nav__brand-dot" aria-hidden="true"></span>
            <span>VIKASH</span>
          </a>
          <nav class="studio-nav__tabs" aria-label="Primary navigation">
            ${tab('/', 'HOME', 'home')}
            ${tab('/about/', 'ABOUT', 'about')}
            ${tab('/#work', 'WORK', 'work')}
            ${tab('/blog/', 'BLOG', 'blog')}
            ${tab('/#lab', 'LAB', 'lab')}
          </nav>
        </div>
        <div class="studio-nav__right">
          <div class="social-dots" aria-label="Social links">${renderers.socialDots()}</div>
          <a class="studio-nav__resume" href="${esc(person.resume)}" target="_blank" rel="noopener">RESUME</a>
          <a class="studio-nav__cta" href="/contact/"${activeRoute === 'contact' ? ' aria-current="page"' : ''}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.6 13.4a5.2 5.2 0 0 1 7.4-7.4 5.2 5.2 0 0 1 7.4 7.4z" /></svg>
            <span>CONTACT</span>
          </a>
        </div>
      </div>
    </header>`;
}

function renderStudioFooter() {
  const socialItems = person.socials
    .map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`)
    .join('');

  return `<footer class="studio-footer">
      <div class="studio-footer__inner">
        <div class="studio-footer__cols">
          <div>
            <a class="studio-footer__brand" href="/">VIKASH</a>
            <p class="studio-footer__bio">
              Bikash Kumar (Vikashintech). Full-Stack, Android, and Systems Engineer building web, mobile, and native software from Patna, India.
            </p>
            <div class="studio-footer__status-row">
              <span class="presence-pill">
                <span class="dot" aria-hidden="true"></span>
                <span data-live-ist>Patna, IN · IST</span>
              </span>
            </div>
          </div>

          <div>
            <h2 class="studio-footer__heading">Navigate</h2>
            <ul class="studio-footer__list">
              <li><a href="/">Home</a></li>
              <li><a href="/about/">About</a></li>
              <li><a href="/#work">Case Studies</a></li>
              <li><a href="/blog/">Blog &amp; Articles</a></li>
              <li><a href="/#lab">Interactive Lab</a></li>
              <li><a href="/contact/">Contact</a></li>
              <li><a href="${esc(person.resume)}" target="_blank" rel="noopener">Resume (PDF)</a></li>
            </ul>
          </div>

          <div>
            <h2 class="studio-footer__heading">Policies &amp; Legal</h2>
            <ul class="studio-footer__list">
              <li><a href="/privacy-policy/">Privacy Policy</a></li>
              <li><a href="/terms/">Terms of Service</a></li>
              <li><a href="/disclaimer/">Disclaimer</a></li>
              <li><a href="mailto:${esc(person.email)}">${esc(person.email)}</a></li>
            </ul>
          </div>

          <div>
            <h2 class="studio-footer__heading">Profiles</h2>
            <ul class="studio-footer__list">${socialItems}</ul>
          </div>
        </div>

        <div class="studio-footer__bottom">
          <span>© 2026 Bikash Kumar · Vikashintech</span>
          <span>Patna, Bihar, India · <a href="/privacy-policy/">Privacy</a> · <a href="/terms/">Terms</a> · <a href="/disclaimer/">Disclaimer</a></span>
        </div>
      </div>
    </footer>`;
}

function renderMobileDock(activeRoute) {
  return `<nav class="mobile-dock" aria-label="Mobile navigation">
      <a class="mobile-dock__link" href="/">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>
        <span>Home</span>
      </a>
      <a class="mobile-dock__link" href="/about/"${activeRoute === 'about' ? ' aria-current="page"' : ''}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M5 20a7 7 0 0 1 14 0" /></svg>
        <span>About</span>
      </a>
      <a class="mobile-dock__link" href="/#work">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M3 10h18" /></svg>
        <span>Work</span>
      </a>
      <a class="mobile-dock__link" href="/blog/"${activeRoute === 'blog' ? ' aria-current="page"' : ''}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M8 7h8M8 11h8" /></svg>
        <span>Blog</span>
      </a>
      <a class="mobile-dock__link" href="/contact/"${activeRoute === 'contact' ? ' aria-current="page"' : ''}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m4 7 8 6 8-6" /></svg>
        <span>Contact</span>
      </a>
    </nav>`;
}

function renderStandalonePage({
  slug,
  activeRoute,
  title,
  description,
  breadcrumbName,
  schemaType = 'WebPage',
  ogType = 'website',
  articleMeta = '',
  extraBreadcrumbs = [],
  extraGraph = [],
  bodyClass = 'page-studio',
  mainHtml,
  extraScripts = '',
  stylesheetTags = '',
  includeAdSenseScript = false,
}) {
  const canonicalUrl = `${SITE_URL}/${slug}/`;
  const trimmedDesc = trimDesc(description, 160);
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Vikashintech', item: `${SITE_URL}/` },
    ...extraBreadcrumbs.map((b, i) => ({ '@type': 'ListItem', position: 2 + i, name: b.name, item: b.item })),
    { '@type': 'ListItem', position: 2 + extraBreadcrumbs.length, name: breadcrumbName, item: canonicalUrl },
  ];
  const jsonLd = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': schemaType,
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: title,
          description: trimmedDesc,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          datePublished: DATE_PUBLISHED_ISO,
          dateModified: DATE_MODIFIED_ISO,
          inLanguage: 'en-US',
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: person.fullName,
            alternateName: person.name,
            url: `${SITE_URL}/`,
          },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: breadcrumbItems,
        },
        ...extraGraph,
      ],
    },
    null,
    2,
  );

  return `<!doctype html>
<html lang="en" data-prerendered="true">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(trimmedDesc)}" />
    <meta name="author" content="Bikash Kumar (Vikashintech)" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="${canonicalUrl}" />
    <link rel="manifest" href="/site.webmanifest" />
    <link rel="sitemap" type="application/xml" title="Sitemap" href="/sitemap.xml" />
    <link rel="alternate" type="application/rss+xml" title="Vikashintech Engineering Blog" href="${SITE_URL}/rss.xml" />
    <meta property="og:type" content="${esc(ogType)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:site_name" content="Vikashintech" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(trimmedDesc)}" />
    <meta property="og:image" content="${SITE_URL}/images/og-image.jpg?v=3" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(title)}" />
    ${articleMeta}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:site" content="@vikasintech" />
    <meta name="twitter:creator" content="@vikasintech" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(trimmedDesc)}" />
    <meta name="twitter:image" content="${SITE_URL}/images/og-image.jpg?v=3" />
    <meta name="twitter:image:alt" content="${esc(title)}" />
    <meta name="theme-color" content="#F8F7F2" />
    ${ADSENSE_META_TAG}
    ${includeAdSenseScript ? ADSENSE_SCRIPT_TAG : ''}
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="preload"
      as="style"
      href="${FONTS_URL}"
      onload="this.onload=null;this.rel='stylesheet'"
    />
    <noscript><link href="${FONTS_URL}" rel="stylesheet" /></noscript>
    ${stylesheetTags}
    <script type="application/ld+json">
${jsonLd}
    </script>
  </head>
  <body class="${esc(bodyClass)}">
    <a class="skip" href="#main-content">Skip to main content</a>
    ${renderStudioNav(activeRoute)}
    <main id="main-content" class="page-main">
      ${mainHtml}
    </main>
    ${renderStudioFooter()}
    ${renderMobileDock(activeRoute)}
    ${LIVE_IST_SCRIPT}
    ${extraScripts}
    ${CF_BEACON_SCRIPT}
  </body>
</html>
`;
}

/* ============================================================================
   5. INDIVIDUAL STANDALONE / ADSENSE PAGES
   ============================================================================ */
function buildAboutPage(stylesheetTags) {
  const expHtml = experience
    .map(
      (e) => `<article class="about-exp-card">
        <div class="about-exp-card__top">
          <h3>${esc(e.role)}</h3>
          <span class="about-exp-card__years">${esc(e.years)}</span>
        </div>
        <p class="about-exp-card__place">${esc(e.place)}</p>
        <p>${esc(e.detail)}</p>
      </article>`,
    )
    .join('');

  const projectCardsHtml = projects
    .map(
      (p) => `<a class="about-project-card" href="${caseHref(p.id)}">
        <strong>${esc(p.title)}</strong>
        <span>${esc(p.kind)} — ${esc(p.result)}</span>
        <small>Read Case Study (${esc(p.date || p.year)}) →</small>
      </a>`,
    )
    .join('');

  const servicesHtml = services
    .map(
      (s) => `<article class="service-mini">
        <div class="service-mini__top">
          <strong>${esc(s.title)}</strong>
          <span class="service-mini__tag">${esc(s.tag)}</span>
        </div>
        <p>${esc(s.text)} Deliverables: ${esc(s.deliverables.join(' · '))}.</p>
      </article>`,
    )
    .join('');

  const capsHtml = capabilities
    .map(
      (c) => `<span class="ticket-stamp ticket-stamp--${esc(c.tone || 'gold')}">
        ${esc(c.title)} · ${esc(c.text)}
      </span>`,
    )
    .join('');

  const stackHtml = renderers.stack();

  const numbersHtml = numbers
    .map(
      (n) => `<div class="metric-pill">
        <span class="metric-pill__val">${n.value}${esc(n.suffix)}</span>
        <span class="metric-pill__lbl">${esc(n.label)}</span>
      </div>`,
    )
    .join('');

  const buildsHtml = builds
    .map(
      (b) => `<li>
        <strong><a href="${esc(b.href)}" target="_blank" rel="noopener">${esc(b.name)}</a></strong>
        (${esc(b.tag)}) — ${esc(b.text)}
      </li>`,
    )
    .join('');

  const mainHtml = `
      <div class="shell">
        <header class="page-hero">
          <p class="page-hero__crumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>About</span></p>
          <h1 class="page-hero__title">ABOUT BIKASH KUMAR</h1>
          <p class="page-hero__sub">
            Full-Stack, Android, and Systems Engineer in Patna, Bihar, India. I build Next.js sites, Google Play Android
            apps, offline-first tools, and native Rust utilities under <strong>Vikashintech</strong>.
          </p>
          <div class="page-hero__meta">
            <span class="page-meta-pill page-meta-pill--gold">${esc(person.availability)}</span>
            <span class="page-meta-pill">Patna, Bihar, India (IST)</span>
            <a class="page-meta-pill" href="${esc(person.resume)}" target="_blank" rel="noopener">Resume (PDF) ↗</a>
          </div>
        </header>

        <section class="about-page-grid" aria-label="Engineering story">
          <div class="about-story-card">
            <p class="about-story-card__lead">
              I enjoy taking messy real-world problems and turning them into software that loads fast on mobile, works
              offline when networks drop, and holds up in production.
            </p>
            <p>
              I’m <strong>Bikash Kumar (Vikashintech)</strong>. Most of my work sits across full-stack web apps,
              Android clients, and small systems tools. At <strong>AIIMS Patna</strong>, I built a 46-route role-based
              residency logbook for doctors. On the side, I forked Immich’s Flutter client into <strong>Ambry</strong>
              so photos encrypt locally with Argon2id and AES-256-GCM without a storage server, and wrote
              <strong>BatteryPulse</strong>, a Windows 11 Bluetooth battery monitor that compiles down to a 296 KB
              pure-Rust executable.
            </p>
            <p>
              Before coding, I map out the database tables, access rules, and failure cases. Before shipping, I test
              memory usage, Core Web Vitals, and mobile layouts on real hardware. Alongside my BCA degree and serving as
              Tech Head of the Technocrats Club at <strong>Amity University Patna</strong>, I build production web and
              mobile software for teams and founders.
            </p>

            <div class="callout-note callout-note--butter">
              <strong>Open to Roles &amp; Projects:</strong> Looking for full-time Software Engineer / Full-Stack Engineer
              opportunities and select freelance builds. <a href="/contact/">Send a message</a> or
              <a href="${esc(person.resume)}" target="_blank" rel="noopener">download my Resume (PDF)</a>.
            </div>

            <div class="ticket-stamps" style="margin-top: 1.25rem; justify-content: flex-start;">${capsHtml}</div>
          </div>

          <figure class="polaroid polaroid--right">
            <span class="tape tape--tl tape--mint" aria-hidden="true"></span>
            <span class="tape tape--tr tape--butter" aria-hidden="true"></span>
            <img
              class="polaroid__img"
              src="${esc(person.portrait)}"
              srcset="${esc(person.portraitSm)} 560w, ${esc(person.portrait)} 1000w"
              sizes="(max-width: 900px) 240px, 260px"
              width="1000"
              height="800"
              alt="Bikash Kumar (Vikashintech), Full-Stack, Android and Systems Engineer"
              decoding="async"
            />
            <figcaption class="polaroid__cap">Bikash Kumar · Patna, IN</figcaption>
          </figure>
        </section>

        <section class="about-section-block" aria-labelledby="impact-heading">
          <h2 id="impact-heading">Production Impact at a Glance</h2>
          <div class="metric-pills">${numbersHtml}</div>
        </section>

        <section class="about-section-block" aria-labelledby="exp-heading">
          <h2 id="exp-heading">Experience &amp; Education</h2>
          <div class="about-exp-grid">${expHtml}</div>
        </section>

        <section class="about-section-block" aria-labelledby="projects-heading">
          <h2 id="projects-heading">Flagship Architecture Case Studies</h2>
          <div class="about-projects-grid">${projectCardsHtml}</div>
        </section>

        <section class="about-section-block" aria-labelledby="services-heading">
          <h2 id="services-heading">Client &amp; Engineering Services</h2>
          <div class="service-mini-list">${servicesHtml}</div>
          <div style="margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.75rem;">
            <a class="btn-ink" href="/contact/">Start a Conversation</a>
            <a class="btn-paper" href="${esc(person.resume)}" target="_blank" rel="noopener">Download Resume (PDF)</a>
          </div>
        </section>

        <section class="about-section-block" aria-labelledby="stack-heading">
          <h2 id="stack-heading">Core Technology Stack</h2>
          <ul class="stack-tiles">${stackHtml}</ul>
        </section>

        <section class="about-section-block legal-body" aria-labelledby="more-builds-heading">
          <h2 id="more-builds-heading">Additional Production &amp; Open-Source Systems</h2>
          <ul>${buildsHtml}</ul>
        </section>
      </div>
  `;

  return renderStandalonePage({
    slug: 'about',
    activeRoute: 'about',
    title: 'About Bikash Kumar — Full-Stack & Systems Engineer',
    description:
      'About Bikash Kumar (Vikashintech): engineering story, AIIMS Patna & C-DAC experience, flagship architecture case studies, client services, and resume.',
    breadcrumbName: 'About',
    schemaType: 'AboutPage',
    bodyClass: 'page-studio about-page',
    mainHtml,
    stylesheetTags,
    includeAdSenseScript: true,
  });
}

function buildContactPage(stylesheetTags) {
  const socialsLinks = person.socials
    .map(
      (s) =>
        `<a class="toc-pill" href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)} (${esc(s.handle || '')})</a>`,
    )
    .join('');

  const contactFormScript = `<script>
      (function () {
        var form = document.querySelector('[data-contact-form]');
        var note = document.querySelector('[data-contact-status]');
        if (!form || !note) return;

        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          var btn = form.querySelector('button[type="submit"]');
          var name = (form.elements.name && form.elements.name.value || '').trim();
          var email = (form.elements.email && form.elements.email.value || '').trim();
          var inquiryType = (form.elements.inquiryType && form.elements.inquiryType.value || 'General').trim();
          var message = (form.elements.message && form.elements.message.value || '').trim();
          var company = (form.elements.company && form.elements.company.value || '').trim();

          note.classList.remove('is-error', 'is-ok');

          if (!email || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
            note.textContent = 'Please enter a valid email address so I can reply.';
            note.classList.add('is-error');
            form.elements.email.focus();
            return;
          }
          if (!message || message.length < 8) {
            note.textContent = 'Please add a short message (at least 8 characters) about your role or project.';
            note.classList.add('is-error');
            form.elements.message.focus();
            return;
          }

          if (btn) btn.disabled = true;
          note.textContent = 'Sending message…';

          try {
            var res = await fetch('${esc(person.contactEndpoint)}', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({
                name: name || 'Portfolio Visitor',
                email: email,
                inquiryType: inquiryType,
                message: '[' + inquiryType + '] ' + (name ? name + ': ' : '') + message,
                company: company,
                source: 'vikashin.tech/contact/'
              })
            });
            if (!res.ok) throw new Error('HTTP ' + res.status);
            form.reset();
            note.textContent = 'Thanks! Your message has been sent to Bikash Kumar. Expect a reply within 24 hours (IST).';
            note.classList.add('is-ok');
          } catch (err) {
            note.innerHTML = 'Could not reach the form endpoint right now. Please email directly at <a href="mailto:${esc(person.email)}">${esc(person.email)}</a>.';
            note.classList.add('is-error');
          } finally {
            if (btn) btn.disabled = false;
          }
        });
      })();
    </script>`;

  const mainHtml = `
      <div class="shell">
        <header class="page-hero">
          <p class="page-hero__crumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Contact</span></p>
          <h1 class="page-hero__title">LET'S TALK</h1>
          <p class="page-hero__sub">
            Hiring for a Software Engineer role, planning a web or Android project, or asking about an open-source repo?
            Send a message below or email me directly.
          </p>
          <div class="page-hero__meta">
            <span class="page-meta-pill page-meta-pill--gold">Replies within 24 hours (IST)</span>
            <span class="page-meta-pill">Patna, Bihar, India (UTC+05:30)</span>
            <a class="page-meta-pill" href="mailto:${esc(person.email)}">${esc(person.email)}</a>
          </div>
        </header>

        <section class="contact-grid" aria-label="Contact form and details">
          <div class="sticky-form">
            <span class="tape tape--top tape--sky" aria-hidden="true"></span>
            <p class="sticky-form__lead">Direct note · Routed via Cloudflare Workers to vikashkelly@gmail.com</p>

            <form class="sticky-form__fields" data-contact-form novalidate>
              <input type="text" name="company" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true" />

              <div class="sticky-form__field">
                <label for="contact-name">Your Name</label>
                <input id="contact-name" name="name" type="text" placeholder="e.g. Priya Sharma or Acme Engineering" autocomplete="name" />
              </div>

              <div class="sticky-form__field">
                <label for="contact-email">Email Address *</label>
                <input id="contact-email" name="email" type="email" placeholder="you@company.com" autocomplete="email" required />
              </div>

              <div class="sticky-form__field">
                <label for="contact-type">Inquiry Type</label>
                <select id="contact-type" name="inquiryType">
                  <option value="Recruiter / SWE Role">Recruiter / Full-Time SWE Role</option>
                  <option value="Client Project">Client / Freelance Project</option>
                  <option value="General / Open-Source">General / Open-Source Question</option>
                </select>
              </div>

              <div class="sticky-form__field">
                <label for="contact-message">Message *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows="5"
                  placeholder="Share a quick overview of the role, project scope, timeline, or question…"
                  required
                ></textarea>
              </div>

              <button class="btn-ink sticky-form__submit" type="submit">
                <span class="btn-ink__icon btn-ink__icon--gold" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
                </span>
                <span>Send Message</span>
              </button>

              <p class="form-note" data-contact-status role="status" aria-live="polite"></p>
            </form>
          </div>

          <aside class="contact-info-stack">
            <div class="contact-info-card">
              <h2>Direct Email</h2>
              <a class="contact-info-card__val" href="mailto:${esc(person.email)}">${esc(person.email)}</a>
              <p>Best for hiring teams, interview scheduling, architecture reviews, and client proposals.</p>
            </div>

            <div class="contact-info-card">
              <h2>Location &amp; Response Time</h2>
              <p class="contact-info-card__val">${esc(person.location)}</p>
              <p>Indian Standard Time (IST, UTC+05:30). Typical reply within 24 hours, Monday through Saturday.</p>
            </div>

            <div class="contact-info-card">
              <h2>Resume &amp; Profiles</h2>
              <p style="margin-top: 0; margin-bottom: 0.75rem;">
                <a class="btn-paper" href="${esc(person.resume)}" target="_blank" rel="noopener">Download Resume (PDF)</a>
              </p>
              <div class="toc-pills" style="margin-bottom: 0;">${socialsLinks}</div>
            </div>

            <div class="callout-note callout-note--mint" style="margin: 0;">
              <strong>Privacy First:</strong> Contact form submissions are used exclusively to respond to your inquiry and
              are never sold or shared with third parties. See our <a href="/privacy-policy/">Privacy Policy</a>.
            </div>
          </aside>
        </section>
      </div>
  `;

  return renderStandalonePage({
    slug: 'contact',
    activeRoute: 'contact',
    title: 'Contact Bikash Kumar — SWE Roles & Projects',
    description:
      'Contact Bikash Kumar (Vikashintech) for Software Engineer roles, freelance full-stack or Android projects, or open-source collaboration. Replies within 24 hours IST.',
    breadcrumbName: 'Contact',
    schemaType: 'ContactPage',
    bodyClass: 'page-studio contact-page',
    mainHtml,
    extraScripts: contactFormScript,
    stylesheetTags,
  });
}

function buildPrivacyPolicyPage(stylesheetTags) {
  const mainHtml = `
      <div class="shell shell--narrow">
        <header class="page-hero">
          <p class="page-hero__crumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Privacy Policy</span></p>
          <h1 class="page-hero__title">PRIVACY POLICY</h1>
          <p class="page-hero__sub">
            How <strong>vikashin.tech</strong> handles analytics, advertising cookies (including Google AdSense), contact form
            messages, and your privacy rights.
          </p>
          <div class="page-hero__meta">
            <span class="page-meta-pill page-meta-pill--gold">Effective &amp; Last Updated: ${EFFECTIVE_DATE_HUMAN}</span>
            <span class="page-meta-pill">Operator: Bikash Kumar (Vikashintech)</span>
          </div>
        </header>

        <nav class="toc-pills" aria-label="Privacy policy sections">
          <a class="toc-pill" href="#operator">1. Operator</a>
          <a class="toc-pill" href="#adsense">2. Google AdSense &amp; Cookies</a>
          <a class="toc-pill" href="#analytics">3. Analytics</a>
          <a class="toc-pill" href="#contact-data">4. Contact Form</a>
          <a class="toc-pill" href="#hosting">5. Server Logs</a>
          <a class="toc-pill" href="#external">6. External Links</a>
          <a class="toc-pill" href="#rights">7. Your Rights</a>
          <a class="toc-pill" href="#children">8. Children</a>
          <a class="toc-pill" href="#updates">9. Updates &amp; Contact</a>
        </nav>

        <article class="legal-body">
          <div class="callout-note callout-note--sky">
            <strong>Plain-English Summary:</strong> This site has no user accounts and never sells personal data. It uses
            cookie-free Cloudflare Web Analytics for traffic and speed metrics, and may show ads served by Google AdSense
            (which uses advertising cookies you can turn off at any time).
          </div>

          <h2 id="operator">1. Site Operator &amp; Scope</h2>
          <p>
            This Privacy Policy describes how <strong>Bikash Kumar</strong>, operating under the personal studio name
            <strong>Vikashintech</strong> (“we”, “us”, or “our”), collects, uses, and protects information when you visit
            <a href="https://vikashin.tech/">https://vikashin.tech</a> (the “Site”) and its static documentation or case study
            subpages.
          </p>
          <ul>
            <li><strong>Operator:</strong> Bikash Kumar (Vikashintech)</li>
            <li><strong>Website:</strong> <a href="https://vikashin.tech/">https://vikashin.tech</a></li>
            <li><strong>Location:</strong> Patna, Bihar, India</li>
            <li><strong>Privacy Contact:</strong> <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a></li>
          </ul>

          <h2 id="adsense">2. Google AdSense, Third-Party Cookies, Web Beacons &amp; Consent</h2>
          <p>
            To help support hosting, domain, and open-source maintenance costs, this Site may display advertisements served
            by <strong>Google AdSense</strong> and Google-certified third-party ad networks.
          </p>
          <ul>
            <li>
              <strong>Cookies, Web Beacons, IP Addresses &amp; Identifiers:</strong> Third-party vendors, including Google,
              may place and read cookies on your browser (including the DoubleClick / DART cookie), or use web beacons,
              IP addresses, and other device or advertising identifiers to collect information and serve or measure ads
              based on your prior visits to <strong>vikashin.tech</strong> and other websites across the Internet.
            </li>
            <li>
              <strong>Personalized &amp; Non-Personalized Advertising:</strong> Google’s use of advertising cookies and
              identifiers enables Google and its partners to serve personalized advertisements to visitors based on their
              visits to this Site and/or other sites on the Internet, or non-personalized advertisements where required
              by regional consent choices or browser settings.
            </li>
            <li>
              <strong>EEA, UK &amp; Switzerland Consent Controls (CMP):</strong> For visitors in the European Economic Area
              (EEA), the United Kingdom, and Switzerland, this Site follows Google’s EU User Consent Policy using Google’s
              certified Consent Management Platform (CMP) via AdSense Privacy &amp; Messaging when advertising is active.
              You can grant, customize, or withdraw consent for cookies and personalized ads through the consent prompt at
              any time.
            </li>
            <li>
              <strong>Opting Out of Personalized Ads:</strong> You may opt out of personalized advertising by Google at any
              time by visiting
              <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings (adssettings.google.com)</a>.
              You may also opt out of a third-party vendor’s use of cookies for personalized advertising by visiting the
              Digital Advertising Alliance opt-out portal at
              <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">optout.aboutads.info</a>.
            </li>
            <li>
              <strong>Further Information:</strong> To learn more about how Google collects, shares, and uses data from
              sites that use its advertising products, please review
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses information from sites or apps that use our services</a>.
            </li>
          </ul>
          <p>
            You can also configure your browser to block or delete cookies. Blocking or declining advertising cookies will
            not prevent you from reading any portfolio pages, engineering articles, or case studies on this Site.
          </p>

          <h2 id="analytics">3. Cookie-Free Web Analytics (Cloudflare Web Analytics)</h2>
          <p>
            On the production domain (<code>vikashin.tech</code>), we use <strong>Cloudflare Web Analytics</strong> to
            understand aggregate traffic, page load performance (Core Web Vitals), and referral sources. Cloudflare Web
            Analytics is privacy-first and <strong>does not use client-side cookies or localStorage</strong> to track
            individual visitors across sites, nor does it build cross-site user profiles.
          </p>

          <h2 id="contact-data">4. Contact Form Data Collection, Purpose &amp; Retention</h2>
          <p>
            When you send a message through the contact forms on the homepage or on
            <a href="/contact/">/contact/</a>, we collect only what you type into the form: your name, email address,
            inquiry type, and message.
          </p>
          <ul>
            <li>
              <strong>Processing &amp; Delivery:</strong> Form submissions are transmitted over HTTPS to a dedicated
              Cloudflare Worker endpoint (<code>https://contact.vikashin.tech</code>) and routed directly to
              <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a> via Cloudflare Email Routing.
            </li>
            <li>
              <strong>Purpose:</strong> We use this information solely to respond to hiring inquiries, client project
              requests, technical questions, or open-source collaboration messages.
            </li>
            <li>
              <strong>No Sale or Spam:</strong> We never sell, rent, trade, or share your contact details with data brokers
              or third-party marketing lists.
            </li>
            <li>
              <strong>Retention:</strong> Email correspondence is retained only for as long as reasonably necessary to
              communicate with you or maintain active project records. You may request deletion of your prior messages at any
              time by emailing <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a>.
            </li>
          </ul>

          <h2 id="hosting">5. Hosting &amp; Infrastructure Server Logs</h2>
          <p>
            This Site is served as static HTML, CSS, JavaScript, and media files hosted on <strong>Cloudflare Pages</strong>
            and delivered through <strong>Cloudflare</strong> DNS and edge infrastructure. Like standard web hosts,
            Cloudflare automatically processes basic HTTP request logs (IP address, browser user agent, requested URL,
            referring page, and timestamp) strictly for security, abuse prevention, DDoS protection, and uptime.
          </p>

          <h2 id="external">6. External Links, Interactive Demos &amp; Third-Party Platforms</h2>
          <p>
            Case studies and profile links on this Site point to external platforms and independent project domains,
            including GitHub, Google Play, LinkedIn, X (Twitter), Instagram, Hashnode, <code>ambry.vikashin.tech</code>,
            <code>bca.vikashin.tech</code>, <code>study.vikashin.tech</code>, <code>admin.mysranchi.in</code>,
            <code>essencea.in</code>, <code>oasisrestro.in</code>, and <code>amitypatnaevents.in</code>. Those external
            services operate under their own privacy policies and terms. The interactive demos on the homepage (the
            BatteryPulse taskbar simulator and the Ambry Web Crypto cipher workbench) run locally inside your browser
            and never send your typed text to a server.
          </p>

          <h2 id="rights">7. Your Privacy Rights (GDPR, CCPA &amp; Indian DPDP Act)</h2>
          <p>
            Depending on where you live, including the EEA and UK under the <strong>GDPR / UK GDPR</strong>, California
            under the <strong>CCPA / CPRA</strong>, and India under the <strong>Digital Personal Data Protection (DPDP) Act</strong>,
            you have the right to:
          </p>
          <ul>
            <li>Request confirmation of whether we hold personal information about you and request a copy of that data.</li>
            <li>Request correction of inaccurate personal information you have sent us.</li>
            <li>Request deletion of contact messages or email correspondence you have submitted to us.</li>
            <li>Grant, customize, or withdraw consent for advertising cookies and personalized ads (including EEA/UK/Switzerland consent controls) via our consent prompt, <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>, or <a href="https://optout.aboutads.info/" target="_blank" rel="noopener noreferrer">optout.aboutads.info</a>.</li>
          </ul>
          <p>
            To exercise any data access, correction, or deletion request, email
            <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a> with the subject line “Privacy Request”. We
            respond to verified requests promptly and within statutory timeframes.
          </p>

          <h2 id="children">8. Children’s Privacy</h2>
          <p>
            This Site is a professional software engineering portfolio intended for general, technical, and business
            audiences. We do not knowingly collect personal information from children under the age of 13 (or under 16 in
            the EEA/UK). If you believe a child has submitted personal data via our contact form, please email
            <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a> and we will delete it promptly.
          </p>

          <h2 id="updates">9. Changes to This Policy &amp; Contact Details</h2>
          <p>
            We may update this Privacy Policy periodically to reflect changes in technology, advertising disclosures, or
            applicable law. Whenever updates are made, the “Effective &amp; Last Updated” date at the top of this page will
            be revised accordingly.
          </p>
          <p>
            If you have any questions about this Privacy Policy, please reach out via email at
            <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a> or through our
            <a href="/contact/">Contact page</a>.
          </p>
        </article>
      </div>
  `;

  return renderStandalonePage({
    slug: 'privacy-policy',
    activeRoute: 'privacy-policy',
    title: 'Privacy Policy — Bikash Kumar (Vikashintech)',
    description:
      'Privacy Policy for vikashin.tech covering Google AdSense & DoubleClick cookies, opt-out links, Cloudflare Web Analytics, contact form data handling, and GDPR/CCPA/DPDP rights.',
    breadcrumbName: 'Privacy Policy',
    schemaType: 'WebPage',
    bodyClass: 'page-studio legal-page',
    mainHtml,
    stylesheetTags,
  });
}

function buildTermsPage(stylesheetTags) {
  const mainHtml = `
      <div class="shell shell--narrow">
        <header class="page-hero">
          <p class="page-hero__crumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Terms of Service</span></p>
          <h1 class="page-hero__title">TERMS OF SERVICE</h1>
          <p class="page-hero__sub">
            Terms governing your use of <strong>vikashin.tech</strong>, its engineering case studies, open-source references,
            and contact endpoints.
          </p>
          <div class="page-hero__meta">
            <span class="page-meta-pill page-meta-pill--gold">Effective &amp; Last Updated: ${EFFECTIVE_DATE_HUMAN}</span>
            <span class="page-meta-pill">Operator: Bikash Kumar (Vikashintech)</span>
          </div>
        </header>

        <nav class="toc-pills" aria-label="Terms of service sections">
          <a class="toc-pill" href="#acceptance">1. Acceptance</a>
          <a class="toc-pill" href="#ip">2. Intellectual Property</a>
          <a class="toc-pill" href="#acceptable-use">3. Acceptable Use</a>
          <a class="toc-pill" href="#third-party">4. Third-Party Links &amp; Ads</a>
          <a class="toc-pill" href="#warranties">5. No Warranties</a>
          <a class="toc-pill" href="#liability">6. Liability</a>
          <a class="toc-pill" href="#changes">7. Modifications</a>
          <a class="toc-pill" href="#law">8. Governing Law</a>
        </nav>

        <article class="legal-body">
          <h2 id="acceptance">1. Acceptance of Terms</h2>
          <p>
            By accessing or using <a href="https://vikashin.tech/">https://vikashin.tech</a> (the “Site”), operated by
            <strong>Bikash Kumar (Vikashintech)</strong>, you agree to be bound by these Terms of Service and our
            <a href="/privacy-policy/">Privacy Policy</a>. If you do not agree with these terms, please discontinue use of
            the Site.
          </p>

          <h2 id="ip">2. Intellectual Property &amp; Open-Source Licenses</h2>
          <p>
            Unless explicitly stated otherwise, all original written content, portfolio visual design, studio graphics,
            architecture diagrams, copy, and photography published on this Site are the intellectual property of
            <strong>Bikash Kumar (Vikashintech)</strong>. You may share links to pages on this Site and quote short excerpts
            with clear attribution and a link back to the original URL. You may not republish the Site’s full design,
            case study articles, or personal branding as your own work without prior written permission.
          </p>
          <div class="callout-note callout-note--mint">
            <strong>Open-Source Software Notice:</strong> Public repositories linked from this Site follow the open-source
            license in each repo. For example, <strong>Ambry</strong> uses <strong>GNU AGPL v3</strong> and
            <strong>BatteryPulse</strong> uses the <strong>MIT License</strong>. Nothing on this website limits your rights
            under those licenses.
          </div>

          <h2 id="acceptable-use">3. Acceptable Use</h2>
          <p>When interacting with this Site and its associated services, you agree not to:</p>
          <ul>
            <li>Send automated spam, abusive messages, phishing payloads, or unsolicited bulk solicitations to the contact endpoint (<code>contact.vikashin.tech</code>) or email address.</li>
            <li>Attempt to probe, disrupt, overload, or bypass security controls on the Site, its hosting infrastructure, or linked demonstration applications.</li>
            <li>Impersonate Bikash Kumar or Vikashintech, or misrepresent your affiliation with any project listed on this Site.</li>
            <li>Use automated scraping tools in a manner that degrades availability for other visitors.</li>
          </ul>

          <h2 id="third-party">4. Third-Party Links, Live Demos &amp; Advertising</h2>
          <p>
            This Site contains links to external websites, repositories, app stores (such as Google Play and GitHub), and
            live project deployments. It may also display third-party advertisements delivered via <strong>Google AdSense</strong>.
            We do not control and are not responsible for the content, uptime, privacy practices, or policies of third-party
            sites or advertisers. Your interactions with external sites or advertised services are solely between you and
            those third parties.
          </p>

          <h2 id="warranties">5. Disclaimer of Warranties</h2>
          <p>
            This Site and all technical notes, interactive browser widgets, and case studies on it are provided
            <strong>“AS IS”</strong> and <strong>“AS AVAILABLE”</strong>, without express, implied, or statutory warranties
            of merchantability, fitness for a particular purpose, accuracy, or non-infringement. Any client or consulting
            work by Bikash Kumar is covered by its own separate written agreement.
          </p>

          <h2 id="liability">6. Limitation of Liability</h2>
          <p>
            To the extent allowed by applicable law, Bikash Kumar (Vikashintech) is not liable for indirect, incidental,
            consequential, special, or punitive damages (including lost data, revenue, or profits) resulting from your use
            of, or inability to use, this Site, its case studies, or external resources linked from it.
          </p>

          <h2 id="changes">7. Modifications to the Site &amp; Terms</h2>
          <p>
            We reserve the right to modify, update, or discontinue any portion of this Site or revise these Terms of Service
            at any time without prior notice. Continued use of the Site after updated terms are posted constitutes acceptance
            of the revised terms.
          </p>

          <h2 id="law">8. Governing Law &amp; Contact</h2>
          <p>
            These Terms of Service are governed by and construed in accordance with the laws of <strong>India</strong>,
            without regard to conflict-of-law principles. Any disputes arising from these terms shall be subject to the
            competent courts located in <strong>Patna, Bihar, India</strong>.
          </p>
          <p>
            Questions regarding these Terms of Service may be sent to
            <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a> or submitted through our
            <a href="/contact/">Contact page</a>.
          </p>
        </article>
      </div>
  `;

  return renderStandalonePage({
    slug: 'terms',
    activeRoute: 'terms',
    title: 'Terms of Service — Bikash Kumar (Vikashintech)',
    description:
      'Terms of Service for vikashin.tech covering intellectual property, open-source repository licenses (AGPL v3 / MIT), acceptable use, third-party links, and governing law.',
    breadcrumbName: 'Terms of Service',
    schemaType: 'WebPage',
    bodyClass: 'page-studio legal-page',
    mainHtml,
    stylesheetTags,
  });
}

function buildDisclaimerPage(stylesheetTags) {
  const mainHtml = `
      <div class="shell shell--narrow">
        <header class="page-hero">
          <p class="page-hero__crumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Disclaimer</span></p>
          <h1 class="page-hero__title">DISCLAIMER</h1>
          <p class="page-hero__sub">
            Important disclosures regarding portfolio information, engineering benchmarks, third-party trademarks, and
            Google AdSense advertising on <strong>vikashin.tech</strong>.
          </p>
          <div class="page-hero__meta">
            <span class="page-meta-pill page-meta-pill--gold">Effective &amp; Last Updated: ${EFFECTIVE_DATE_HUMAN}</span>
            <span class="page-meta-pill">Operator: Bikash Kumar (Vikashintech)</span>
          </div>
        </header>

        <nav class="toc-pills" aria-label="Disclaimer sections">
          <a class="toc-pill" href="#informational">1. Informational Purpose</a>
          <a class="toc-pill" href="#benchmarks">2. Benchmarks &amp; Metrics</a>
          <a class="toc-pill" href="#trademarks">3. Trademarks &amp; Links</a>
          <a class="toc-pill" href="#advertising">4. Advertising &amp; Independence</a>
          <a class="toc-pill" href="#demos">5. Interactive Demos</a>
          <a class="toc-pill" href="#contact">6. Contact</a>
        </nav>

        <article class="legal-body">
          <h2 id="informational">1. General &amp; Educational Portfolio Information</h2>
          <p>
            Everything published on <a href="https://vikashin.tech/">https://vikashin.tech</a>, including architecture case
            studies, cryptography notes, performance benchmarks, and project write-ups, is shared for general informational,
            educational, and portfolio purposes. Nothing here is legal advice, a third-party security audit, a compliance
            certification, or a binding service agreement.
          </p>

          <h2 id="benchmarks">2. Engineering Benchmarks &amp; Reported Metrics</h2>
          <p>
            Numbers cited in case studies (such as BatteryPulse’s ~296 KB release binary and ~0.35 MB idle RAM, Study
            Schedule’s 60 fps WebGL rendering, MYS Connect’s 500+ verified members, and AIIMS Patna’s 46-route RBAC
            internship logbook) come from real builds measured on specific test hardware and versions at publication time.
            Binary size, memory usage, frame rates, and load speed can vary across OS versions, devices, networks, and
            later updates.
          </p>

          <h2 id="trademarks">3. External Links &amp; Third-Party Trademarks</h2>
          <p>
            Mentions of organizations, platforms, and tools on this Site (including AIIMS Patna, C-DAC Patna, Amity
            University Patna, IEEE Student Branch, Maheshwari Yuva Sangathan Ranchi, Essencea, Oasis Cafe &amp; Restro,
            Study With Ritesh, Google Play, Android, Windows 11, Cloudflare, GitHub, Telegram / TDLib, Next.js, React,
            Flutter, Kotlin, and Rust) simply describe projects built, internships completed, or technologies used. All
            product names, logos, and trademarks belong to their respective owners and do not imply endorsement.
          </p>
          <p>
            External links are provided for convenience and verification. We do not guarantee the ongoing accuracy, security,
            or availability of third-party websites once you leave <code>vikashin.tech</code>.
          </p>

          <h2 id="advertising">4. Google AdSense Advertising &amp; Editorial Independence</h2>
          <div class="callout-note callout-note--butter">
            <strong>Advertising Disclosure:</strong> This Site may display third-party advertisements served through
            <strong>Google AdSense</strong> to help fund hosting, domain renewals, and ongoing open-source maintenance.
          </div>
          <p>
            Advertisements displayed through Google AdSense are selected and served automatically by Google’s ad network;
            the presence of an advertisement on this Site does not constitute an endorsement, recommendation, or warranty
            by Bikash Kumar (Vikashintech) of the advertised product or service. All engineering write-ups, architecture
            tradeoffs, and technical opinions on this Site remain strictly independent. For details on advertising cookies
            and opt-out controls, please review our <a href="/privacy-policy/#adsense">Privacy Policy</a>.
          </p>

          <h2 id="demos">5. Client-Side Interactive Widgets</h2>
          <p>
            Interactive demos on the homepage (the BatteryPulse taskbar simulator and the Ambry Web Crypto SHA-256 / AES-GCM
            cipher bench) run locally inside your browser to show how those features work. Do not paste real production
            secrets or passwords into demo fields.
          </p>

          <h2 id="contact">6. Questions &amp; Corrections</h2>
          <p>
            If you spot an outdated metric, broken link, or have any questions regarding this Disclaimer, please contact
            Bikash Kumar at <a href="mailto:vikashkelly@gmail.com">vikashkelly@gmail.com</a> or visit our
            <a href="/contact/">Contact page</a>.
          </p>
        </article>
      </div>
  `;

  return renderStandalonePage({
    slug: 'disclaimer',
    activeRoute: 'disclaimer',
    title: 'Disclaimer — Bikash Kumar (Vikashintech)',
    description:
      'Disclaimer for vikashin.tech covering portfolio information, measured engineering benchmarks, third-party trademarks, and Google AdSense advertising independence.',
    breadcrumbName: 'Disclaimer',
    schemaType: 'WebPage',
    bodyClass: 'page-studio legal-page',
    mainHtml,
    stylesheetTags,
  });
}

function buildBlogIndexPage(stylesheetTags) {
  const cardsHtml = blogPosts
    .map(
      (post) => `<a class="blog-card" href="/blog/${esc(post.slug)}/">
          <div class="blog-card__top">
            <span class="blog-card__cat blog-card__cat--${esc(post.tone || 'butter')}">${esc(post.category)}</span>
            <span class="blog-card__meta">${esc(post.publishedHuman)} · ${post.readMinutes} min read</span>
          </div>
          <h2 class="blog-card__title">${esc(post.title)}</h2>
          <p class="blog-card__excerpt">${esc(post.summary)}</p>
          <ul class="blog-card__tags">${post.tags.slice(0, 4).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <span class="blog-card__cta">Read article →</span>
        </a>`,
    )
    .join('\n');

  const mainHtml = `
      <div class="shell">
        <header class="page-hero">
          <p class="page-hero__crumb"><a href="/">Home</a> <span aria-hidden="true">/</span> <span>Blog</span></p>
          <h1 class="page-hero__title">ENGINEERING BLOG</h1>
          <p class="page-hero__sub">
            Long-form notes on real software I built and shipped: zero-server Android encryption, pure-Rust Win32
            utilities, local-first React PWAs, PostgreSQL RBAC backends, and edge web performance.
          </p>
          <div class="page-hero__meta">
            <span class="page-meta-pill page-meta-pill--gold">${blogPosts.length} original articles</span>
            <span class="page-meta-pill">Written by Bikash Kumar</span>
            <a class="page-meta-pill" href="/#work">View case studies →</a>
          </div>
        </header>

        <section class="blog-grid" aria-label="All engineering articles">
          ${cardsHtml}
        </section>
      </div>
  `;

  const blogGraph = [
    {
      '@type': 'Blog',
      '@id': `${SITE_URL}/blog/#blog`,
      url: `${SITE_URL}/blog/`,
      name: 'Vikashintech Engineering Blog',
      description: 'Technical articles and architecture notes by Bikash Kumar.',
      author: { '@id': `${SITE_URL}/#person` },
      blogPost: blogPosts.map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        url: `${SITE_URL}/blog/${p.slug}/`,
        datePublished: p.publishedIso,
        dateModified: p.updatedIso,
      })),
    },
  ];

  return renderStandalonePage({
    slug: 'blog',
    activeRoute: 'blog',
    title: 'Engineering Blog — Bikash Kumar (Vikashintech)',
    description:
      'Original technical articles by Bikash Kumar on Android cryptography, pure-Rust Win32 tools, local-first React PWAs, Next.js RBAC backends, and Cloudflare Pages SEO.',
    breadcrumbName: 'Blog',
    schemaType: 'CollectionPage',
    extraGraph: blogGraph,
    bodyClass: 'page-studio blog-page',
    mainHtml,
    stylesheetTags,
    includeAdSenseScript: false,
  });
}

function buildBlogPostPage(post, idx, stylesheetTags) {
  const prev = blogPosts[(idx - 1 + blogPosts.length) % blogPosts.length];
  const next = blogPosts[(idx + 1) % blogPosts.length];
  const relatedProject = post.relatedCaseId ? projects.find((pr) => pr.id === post.relatedCaseId) : null;
  const canonicalUrl = `${SITE_URL}/blog/${post.slug}/`;

  const tocHtml = post.sections
    .map((sec, i) => `<a class="toc-pill" href="#${esc(sec.id)}">${i + 1}. ${esc(sec.heading)}</a>`)
    .join('\n          ');

  const sectionsHtml = post.sections
    .map((sec) => {
      const parasBefore = (sec.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('\n          ');
      const codeHtml = sec.code
        ? `<figure class="article-code">
            <figcaption class="article-code__head"><span>${esc(sec.code.caption)}</span><span>${esc(sec.code.lang)}</span></figcaption>
            <pre><code>${esc(sec.code.content)}</code></pre>
          </figure>`
        : '';
      const parasAfter = (sec.paragraphsAfter || []).map((p) => `<p>${esc(p)}</p>`).join('\n          ');
      const bulletsHtml = sec.bullets?.length
        ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
        : '';
      const calloutHtml = sec.callout
        ? `<div class="callout-note callout-note--${esc(sec.callout.tone || 'butter')}"><strong>${esc(sec.callout.title)}:</strong> ${esc(sec.callout.text)}</div>`
        : '';

      return `<h2 id="${esc(sec.id)}">${esc(sec.heading)}</h2>
          ${parasBefore}
          ${codeHtml}
          ${parasAfter}
          ${bulletsHtml}
          ${calloutHtml}`;
    })
    .join('\n\n          ');

  const relatedCaseHtml = relatedProject
    ? `<aside class="article-related-case" aria-label="Related case study">
            <div>
              <strong>Related case study: ${esc(relatedProject.title)}</strong>
              <span>${esc(relatedProject.kind)} (${esc(relatedProject.result)})</span>
            </div>
            <a class="btn-ink" href="${caseHref(relatedProject.id)}">Read case study →</a>
          </aside>`
    : '';

  const wordText = [
    post.title,
    post.subtitle,
    post.summary,
    ...post.sections.flatMap((s) => [
      s.heading,
      ...(s.paragraphs || []),
      ...(s.paragraphsAfter || []),
      ...(s.bullets || []),
      s.callout?.text || '',
    ]),
  ].join(' ');
  const wordCount = wordText.trim().split(/\s+/).filter(Boolean).length;

  const extraGraph = [
    {
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      headline: post.title,
      description: post.summary,
      url: canonicalUrl,
      image: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/images/og-image.jpg?v=3`,
        width: 1200,
        height: 630,
      },
      wordCount,
      inLanguage: 'en-US',
      datePublished: post.publishedIso,
      dateModified: post.updatedIso,
      keywords: post.tags.join(', '),
      articleSection: post.category,
      ...(relatedProject
        ? {
            about: {
              '@type': 'SoftwareApplication',
              name: relatedProject.title,
              url: `${SITE_URL}${caseHref(relatedProject.id)}`,
            },
          }
        : {}),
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
    },
  ];

  const mainHtml = `
      <div class="shell shell--narrow">
        <header class="page-hero">
          <p class="page-hero__crumb">
            <a href="/">Home</a> <span aria-hidden="true">/</span>
            <a href="/blog/">Blog</a> <span aria-hidden="true">/</span>
            <span>${esc(post.category)}</span>
          </p>
          <h1 class="page-hero__title" style="font-family: var(--font-display); text-transform: none; letter-spacing: -0.03em; font-size: clamp(1.9rem, 4.2vw, 3rem); line-height: 1.12;">${esc(post.title)}</h1>
          <p class="page-hero__sub">${esc(post.subtitle)}</p>
          <div class="article-byline">
            <span>By <strong>${esc(person.fullName)}</strong></span>
            <span aria-hidden="true">·</span>
            <time datetime="${esc(post.publishedIso)}">${esc(post.publishedHuman)}</time>
            <span aria-hidden="true">·</span>
            <span>${post.readMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>${wordCount} words</span>
          </div>
          <div class="page-hero__meta">
            ${post.tags.map((t) => `<span class="page-meta-pill">${esc(t)}</span>`).join('')}
          </div>
        </header>

        <nav class="toc-pills" aria-label="Article sections">
          ${tocHtml}
        </nav>

        <article class="legal-body">
          <div class="callout-note callout-note--butter">
            <strong>TL;DR:</strong> ${esc(post.summary)}
          </div>

          ${sectionsHtml}

          ${relatedCaseHtml}

          <div class="article-author-box">
            <img src="${esc(person.portraitSm)}" width="64" height="64" alt="${esc(person.fullName)}" loading="lazy" />
            <div>
              <strong>Written by ${esc(person.fullName)} (${esc(person.name)})</strong>
              <p>
                Full-Stack, Android, and Systems Engineer in Patna, Bihar, India. Previously SWE Intern at AIIMS Patna
                and Tech Head at Amity University Patna. <a href="/about/">More about me</a> or
                <a href="/contact/">get in touch</a>.
              </p>
            </div>
          </div>
        </article>

        <nav class="article-pager" aria-label="More engineering articles">
          <a class="article-pager__card" href="/blog/${esc(prev.slug)}/">
            <span class="article-pager__dir">← Previous article</span>
            <strong>${esc(prev.title)}</strong>
          </a>
          <a class="article-pager__card article-pager__card--next" href="/blog/${esc(next.slug)}/">
            <span class="article-pager__dir">Next article →</span>
            <strong>${esc(next.title)}</strong>
          </a>
        </nav>
      </div>
  `;

  return renderStandalonePage({
    slug: `blog/${post.slug}`,
    activeRoute: 'blog',
    title: post.seoTitle || `${post.title} | Bikash Kumar`,
    description: post.summary,
    breadcrumbName: post.title,
    extraBreadcrumbs: [{ name: 'Blog', item: `${SITE_URL}/blog/` }],
    schemaType: 'WebPage',
    ogType: 'article',
    articleMeta: `<meta property="article:published_time" content="${esc(post.publishedIso)}" />
    <meta property="article:modified_time" content="${esc(post.updatedIso)}" />
    <meta property="article:author" content="${SITE_URL}/" />`,
    extraGraph,
    bodyClass: 'page-studio blog-post-page',
    mainHtml,
    stylesheetTags,
    includeAdSenseScript: true,
  });
}

const STANDALONE_PAGES = {
  about: buildAboutPage,
  blog: buildBlogIndexPage,
  contact: buildContactPage,
  'privacy-policy': buildPrivacyPolicyPage,
  terms: buildTermsPage,
  disclaimer: buildDisclaimerPage,
};

function buildRssXml() {
  const xmlEsc = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const sorted = [...blogPosts].sort((a, b) => new Date(b.publishedIso) - new Date(a.publishedIso));
  const lastBuild = new Date(sorted[0]?.updatedIso || DATE_MODIFIED_ISO).toUTCString();

  const items = sorted
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}/`;
      const pubDate = new Date(post.publishedIso).toUTCString();
      const cats = [post.category, ...(post.tags || [])]
        .map((c) => `      <category>${xmlEsc(c)}</category>`)
        .join('\n');
      return `    <item>
      <title>${xmlEsc(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>${xmlEsc(person.email)} (${xmlEsc(person.fullName)})</author>
      <description>${xmlEsc(post.summary)}</description>
${cats}
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Vikashintech Engineering Blog — Bikash Kumar</title>
    <link>${SITE_URL}/blog/</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>Original technical articles on Android cryptography, pure-Rust Win32 utilities, local-first React PWAs, PostgreSQL RBAC backends, and Cloudflare Pages SEO.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

function buildLlmsFullTxt() {
  const lines = [
    `# ${person.fullName} (${person.name}) — Full Site Corpus`,
    '',
    `> ${person.role} in ${person.location}. Website: ${SITE_URL}/ | Email: ${person.email}`,
    '',
    '## Summary Index',
    `- Concise index: ${SITE_URL}/llms.txt`,
    `- RSS feed: ${SITE_URL}/rss.xml`,
    `- Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
    '## Flagship Architecture Case Studies',
    '',
  ];

  for (const p of projects) {
    lines.push(`### ${p.title} — ${p.kind}`);
    lines.push(`- URL: ${SITE_URL}${caseHref(p.id)}`);
    lines.push(`- Live: ${p.url} | Repo: ${p.repo}`);
    lines.push(`- Stack: ${p.stack.join(', ')}`);
    lines.push(`- Result: ${p.result}`);
    lines.push('');
    lines.push(p.summary);
    lines.push('');
    lines.push(`Problem: ${p.problem}`);
    lines.push('');
    lines.push(`Tradeoff: ${p.tradeoff}`);
    for (const para of p.deepDive || []) {
      lines.push('');
      lines.push(para);
    }
    lines.push('');
  }

  lines.push('## Engineering Blog Articles');
  lines.push('');

  for (const post of blogPosts) {
    lines.push(`### ${post.title}`);
    lines.push(`- URL: ${SITE_URL}/blog/${post.slug}/`);
    lines.push(`- Published: ${post.publishedHuman} | Category: ${post.category} | Tags: ${post.tags.join(', ')}`);
    lines.push('');
    lines.push(`TL;DR: ${post.summary}`);
    for (const sec of post.sections) {
      lines.push('');
      lines.push(`#### ${sec.heading}`);
      for (const p of sec.paragraphs || []) {
        lines.push('');
        lines.push(p);
      }
      for (const p of sec.paragraphsAfter || []) {
        lines.push('');
        lines.push(p);
      }
      if (sec.bullets?.length) {
        lines.push('');
        for (const b of sec.bullets) lines.push(`- ${b}`);
      }
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

/* ============================================================================
   6. VITE PLUGIN (DEV MIDDLEWARE + BUILD STATIC PRERENDER)
   ============================================================================ */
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
      server.middlewares.use(async (req, res, next) => {
        if (!req.url) return next();

        const cleanPath = req.url.split('?')[0];

        // Dev route rewrite for /case/<id>/ -> /case.html?project=<id>
        const caseMatch = cleanPath.match(/^\/case\/([a-z0-9-]+)\/?$/i);
        if (caseMatch && projects.some((p) => p.id === caseMatch[1])) {
          req.url = `/case.html?project=${encodeURIComponent(caseMatch[1])}`;
          return next();
        }

        // Dev server support for /blog/<slug>/ articles
        const blogPostMatch = cleanPath.match(/^\/blog\/([a-z0-9-]+)\/?$/i);
        if (blogPostMatch) {
          const postIdx = blogPosts.findIndex((p) => p.slug === blogPostMatch[1]);
          if (postIdx !== -1) {
            try {
              const devStyleTag = '<link rel="stylesheet" href="/src/styles/main.css" />';
              const rawHtml = buildBlogPostPage(blogPosts[postIdx], postIdx, devStyleTag);
              const transformed = await server.transformIndexHtml(req.url, rawHtml);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(transformed);
              return;
            } catch (err) {
              return next(err);
            }
          }
        }

        // Dev server support for all standalone pages (/about/, /blog/, /contact/, legal pages)
        const pageMatch = cleanPath.match(/^\/(about|blog|contact|privacy-policy|terms|disclaimer)\/?$/i);
        if (pageMatch) {
          const key = pageMatch[1].toLowerCase();
          const builder = STANDALONE_PAGES[key];
          if (builder) {
            try {
              const devStyleTag = '<link rel="stylesheet" href="/src/styles/main.css" />';
              const rawHtml = builder(devStyleTag);
              const transformed = await server.transformIndexHtml(req.url, rawHtml);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.end(transformed);
              return;
            } catch (err) {
              return next(err);
            }
          }
        }

        next();
      });
    },

    closeBundle() {
      const distPath = resolve(rootDir, outDir);
      const indexPath = join(distPath, 'index.html');
      const casePath = join(distPath, 'case.html');

      let stylesheetTags = '';

      // 1. Pre-render dist/index.html in place & extract compiled stylesheet link(s)
      if (existsSync(indexPath)) {
        const rawIndex = readFileSync(indexPath, 'utf8');
        stylesheetTags = extractStylesheetLinks(rawIndex);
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

      // 3. Emit all statically pre-rendered standalone pages (/about/, /blog/, /contact/, legal)
      for (const [slug, builder] of Object.entries(STANDALONE_PAGES)) {
        const pageDir = join(distPath, slug);
        mkdirSync(pageDir, { recursive: true });
        writeFileSync(join(pageDir, 'index.html'), builder(stylesheetTags), 'utf8');
      }

      // 4. Emit all statically pre-rendered long-form engineering articles at dist/blog/<slug>/index.html
      blogPosts.forEach((post, idx) => {
        const postDir = join(distPath, 'blog', post.slug);
        mkdirSync(postDir, { recursive: true });
        writeFileSync(join(postDir, 'index.html'), buildBlogPostPage(post, idx, stylesheetTags), 'utf8');
      });

      // 5. Emit RSS 2.0 feed and full-text llms-full.txt corpus for readers and AI search engines
      writeFileSync(join(distPath, 'rss.xml'), buildRssXml(), 'utf8');
      writeFileSync(join(distPath, 'llms-full.txt'), buildLlmsFullTxt(), 'utf8');
    },
  };
}
