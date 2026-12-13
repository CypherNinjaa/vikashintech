import './styles/main.css';
import './styles/case.css';
import { projects, person } from './data.js';
import { esc, pad, caseHref, renderArchSvg } from './render.js';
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
        dateModified: '2026-12-13T00:00:00+05:30',
        author: { '@type': 'Person', '@id': 'https://vikashin.tech/#person', name: person.fullName, alternateName: person.name, url: 'https://vikashin.tech/' },
        publisher: { '@type': 'Person', '@id': 'https://vikashin.tech/#person', name: person.fullName, url: 'https://vikashin.tech/' },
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
  document.documentElement.style.setProperty('--sky-top', '#6FB2E8');
  document.documentElement.style.setProperty('--sky-bot', '#EDF5FC');

  $('[data-cs="index"]').textContent = `${pad(idx + 1)} / ${pad(projects.length)}`;
  $('[data-cs="platform"]').textContent = p.platform;
  $('[data-cs="year"]').textContent = p.year;
  $('[data-cs="title"]').textContent = p.title;
  $('[data-cs="kind"]').textContent = p.kind;
  $('[data-cs="summary"]').textContent = p.summary;
  $('[data-cs="result"]').textContent = p.result;
  $('[data-cs="problem"]').textContent = p.problem;
  $('[data-cs="arch"]').innerHTML = renderArchSvg(p.arch, p.tint);
  $('[data-cs="tradeoff"]').textContent = p.tradeoff;
  $('[data-cs="did"]').innerHTML = p.did.map((d) => `<li>${esc(d)}</li>`).join('');
  $('[data-cs="stack"]').innerHTML = p.stack.map((s) => `<li>${esc(s)}</li>`).join('');

  const liveBtn = $('[data-cs-href="live"]');
  liveBtn.href = p.url;
  liveBtn.textContent = p.cta || 'Visit live site';

  const repoBtn = $('[data-cs-href="repo"]');
  repoBtn.href = p.repo;
  repoBtn.textContent = p.secondaryCta || 'Source on GitHub';

  const nextDock = $('[data-cs-href="next"]');
  if (nextDock) nextDock.href = caseHref(next.id);

  const media = $('[data-cs="media"]');
  media.innerHTML = `
    <div class="cs__frame">
      <img class="cs__img" src="${p.image}"${p.imageSm ? ` srcset="${p.imageSm} ${p.widthSm}w, ${p.image} ${p.width}w" sizes="(max-width: 900px) 94vw, 960px"` : ''} width="${p.width}" height="${p.height}" alt="${esc(p.title)} — ${esc(p.kind)}" decoding="async" />
    </div>
  `;

  $('[data-cs="pager"]').innerHTML = `
    <a class="cs__pager-card" href="${caseHref(prev.id)}">
      <span class="cs__pager-dir">← Previous project</span>
      <strong>${esc(prev.title)}</strong>
      <span>${esc(prev.kind)}</span>
    </a>
    <a class="cs__pager-card cs__pager-card--next" href="${caseHref(next.id)}">
      <span class="cs__pager-dir">Next project →</span>
      <strong>${esc(next.title)}</strong>
      <span>${esc(next.kind)}</span>
    </a>
  `;

  const soc = $('[data-render="socials"]');
  if (soc) {
    soc.innerHTML = person.socials.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
  }
}

// Auto-hide mobile dock on scroll down
const dock = $('.dock');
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
