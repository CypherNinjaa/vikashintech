import './styles/main.css';
import './styles/case.css';
import { projects, person } from './data.js';
import { esc, pad, caseHref, renderArchSvg, renderers } from './render.js';
import { initResponsiveLayout } from './responsive.js';

initResponsiveLayout();

const $ = (s, r = document) => r.querySelector(s);

const pathMatch = window.location.pathname.match(/\/case\/([a-z0-9-]+)\/?$/i);
const params = new URLSearchParams(window.location.search);
const reqId = document.documentElement.dataset.project || pathMatch?.[1] || params.get('project') || projects[0].id;
const idx = Math.max(0, projects.findIndex((p) => p.id === reqId));
const p = projects[idx];
const prev = projects[(idx - 1 + projects.length) % projects.length];
const next = projects[(idx + 1) % projects.length];

const isPrerendered = document.documentElement.dataset.prerendered === 'true';

if (!isPrerendered) {
  const canonicalUrl = `https://vikashin.tech${caseHref(p.id)}`;
  const pageTitle = `${p.title} — Architecture Case Study | ${person.fullName}`;
  const pageDesc = `${p.title}: ${p.kind}. ${p.summary}`;

  document.title = pageTitle;
  document.querySelector('meta[name="description"]')?.setAttribute('content', pageDesc);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', pageDesc);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', pageTitle);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', pageDesc);

  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${canonicalUrl}#article`,
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
        headline: `${p.title} — ${p.kind}`,
        description: p.summary,
        url: canonicalUrl,
        image: `https://vikashin.tech${p.image}`,
        datePublished: `${p.year}-01-01T00:00:00+05:30`,
        dateModified: '2026-12-17T00:00:00+05:30',
        author: {
          '@type': 'Person',
          '@id': 'https://vikashin.tech/#person',
          name: person.fullName,
          alternateName: person.name,
          url: 'https://vikashin.tech/',
        },
        publisher: {
          '@type': 'Person',
          '@id': 'https://vikashin.tech/#person',
          name: person.fullName,
          url: 'https://vikashin.tech/',
        },
        keywords: p.stack.join(', '),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Vikashintech', item: 'https://vikashin.tech/' },
          { '@type': 'ListItem', position: 2, name: p.title, item: canonicalUrl },
        ],
      },
    ],
  });
  document.head.appendChild(ld);

  document.documentElement.style.setProperty('--tint', p.tint);
  document.documentElement.style.setProperty('--art-bg', p.artBg || '#14171a');
  if (p.theme) document.documentElement.dataset.theme = p.theme;

  const setText = (key, val) => {
    const el = $(`[data-cs="${key}"]`);
    if (el) el.textContent = val;
  };
  const setHtml = (key, val) => {
    const el = $(`[data-cs="${key}"]`);
    if (el) el.innerHTML = val;
  };

  setText('date', p.date || p.year);
  setText('index', `${pad(idx + 1)} / ${pad(projects.length)}`);
  setText('platform', p.platform);
  setText('year', p.year);
  setText('title', p.title.toUpperCase());
  setText('kind', p.kind);
  setText('summary', p.summary);
  setText('role', p.role || person.role);
  setText('timeline', p.timeline || p.year);
  setText('stack-short', p.stack.slice(0, 4).join(' · '));
  setText('impact', p.result);
  setText('result', p.result);
  setText('problem', p.problem);
  setHtml('arch', renderArchSvg(p.arch, p.tint));
  setText('tradeoff', p.tradeoff);
  setHtml('did', p.did.map((d) => `<li>${esc(d)}</li>`).join(''));
  setHtml('stack', p.stack.map((s) => `<li>${esc(s)}</li>`).join(''));
  setHtml('deep-dive', (p.deepDive || []).map((para) => `<p>${esc(para)}</p>`).join(''));

  const metricsHtml = (p.metrics || [])
    .map(
      (m) => `<article class="kpi-card kpi-card--${esc(m.tone || 'butter')}">
        <span class="kpi-card__val">${esc(m.value)}</span>
        <p class="kpi-card__label">${esc(m.label)}</p>
      </article>`,
    )
    .join('');
  setHtml('metrics', metricsHtml);

  const liveBtn = $('[data-cs-href="live"]');
  if (liveBtn) {
    liveBtn.href = p.url;
    const label = $('[data-cs="cta-label"]', liveBtn);
    if (label) label.textContent = p.cta || 'Visit live site';
    else liveBtn.textContent = p.cta || 'Visit live site';
  }

  const repoBtn = $('[data-cs-href="repo"]');
  if (repoBtn) {
    repoBtn.href = p.repo;
    repoBtn.textContent = p.secondaryCta || 'Source on GitHub';
  }

  const nextDock = $('[data-cs-href="next"]');
  if (nextDock) nextDock.href = caseHref(next.id);

  setHtml(
    'media',
    `<img class="cs-img" src="${esc(p.image)}"${p.imageSm ? ` srcset="${esc(p.imageSm)} ${p.widthSm}w, ${esc(p.image)} ${p.width}w" sizes="(max-width: 900px) 94vw, 960px"` : ''} width="${p.width}" height="${p.height}" alt="${esc(p.title)} — ${esc(p.kind)}" decoding="async" />`,
  );

  setHtml(
    'pager',
    `<a class="cs-pager__card" data-theme="${esc(prev.theme || 'obsidian')}" href="${caseHref(prev.id)}">
      <span class="cs-pager__dir">← Previous project</span>
      <strong>${esc(prev.title)}</strong>
      <span>${esc(prev.kind)}</span>
    </a>
    <a class="cs-pager__card cs-pager__card--next" data-theme="${esc(next.theme || 'gold')}" href="${caseHref(next.id)}">
      <span class="cs-pager__dir">Next project →</span>
      <strong>${esc(next.title)}</strong>
      <span>${esc(next.kind)}</span>
    </a>`,
  );

  const soc = $('[data-render="socials"]');
  if (soc && !soc.children.length) {
    soc.innerHTML = renderers.socials();
  }
  const dots = $('[data-render="socialDots"]');
  if (dots && !dots.children.length) {
    dots.innerHTML = renderers.socialDots();
  }
}

// Live IST clock in footer
const istEl = $('[data-live-ist]');
if (istEl) {
  const updateIst = () => {
    try {
      const now = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      istEl.textContent = `Patna, IN · ${now} IST`;
    } catch {
      istEl.textContent = 'Patna, IN · IST';
    }
  };
  updateIst();
  setInterval(updateIst, 30000);
}

// Auto-hide mobile dock on scroll down
const dock = $('.mobile-dock');
let lastY = 0;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    const nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 120;
    if (dock) {
      if (y > lastY + 4 && y > 180 && !nearBottom) dock.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 120 || nearBottom) dock.classList.remove('is-hidden');
    }
    lastY = y;
  },
  { passive: true },
);
