import {
  person,
  capabilities,
  projects,
  numbers,
  stack,
  services,
  credentials,
  process,
  experience,
  builds,
} from './data.js';

const capIcons = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  window: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 9z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>',
};

const socialIcons = {
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>',
  hashnode:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 9.5 9.5 4.5a3.5 3.5 0 0 1 5 0l5 5a3.5 3.5 0 0 1 0 5l-5 5a3.5 3.5 0 0 1-5 0l-5-5a3.5 3.5 0 0 1 0-5z"/><circle cx="12" cy="12" r="2.6"/></svg>',
};

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pad = (n) => String(n).padStart(2, '0');
export const caseHref = (id) => `/case/${encodeURIComponent(id)}/`;

export function renderArchSvg(arch, tint) {
  if (!arch?.nodes?.length) return '';
  const nodesHtml = arch.nodes
    .map(
      (n, i) => `<div class="arch-node" role="listitem">
        <strong>${pad(i + 1)} · ${esc(n.label)}</strong>
        <span>${esc(n.sub)}</span>
      </div>`,
    )
    .join('');
  return `<div class="arch-diagram" style="--tint:${esc(tint || '#2452e6')}">
    <div class="arch-diagram__nodes" role="list" aria-label="${esc(arch.caption)}">${nodesHtml}</div>
    <p class="arch-diagram__cap">${esc(arch.caption)}</p>
  </div>`;
}

export function renderBatterySim() {
  return `<div class="bp-sim" data-bp-sim>
    <div class="bp-taskbar">
      <div class="bp-taskbar__left">
        <span class="bp-taskbar__win" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span>Win11 Taskbar · 296 KB Rust</span>
      </div>
      <div class="bp-pills">
        <button type="button" class="bp-pill" data-bp-mode="separate" aria-pressed="true" title="Toggle separate or combined pill">
          <span>Mouse</span>
          <span class="bp-pill__bar"><span class="bp-pill__fill" data-bp-bar="mouse" style="width:82%"></span></span>
          <span data-bp-val="mouse">82%</span>
        </button>
        <button type="button" class="bp-pill" data-bp-extra title="Secondary BLE device">
          <span>Buds</span>
          <span class="bp-pill__bar"><span class="bp-pill__fill" data-bp-bar="buds" style="width:91%"></span></span>
          <span data-bp-val="buds">91%</span>
        </button>
      </div>
    </div>
    <div class="bp-controls">
      <button type="button" class="bp-btn" data-bp-charge>⚡ BLE Charge</button>
    </div>
  </div>`;
}

export function bindBatterySim(sim, onClick) {
  let single = false;
  let charging = false;
  let pct = 82;
  const pill = sim.querySelector('[data-bp-mode]');
  const extra = sim.querySelector('[data-bp-extra]');
  const chargeBtn = sim.querySelector('[data-bp-charge]');
  const valEl = sim.querySelector('[data-bp-val="mouse"]');
  const barEl = sim.querySelector('[data-bp-bar="mouse"]');

  pill?.addEventListener('click', () => {
    single = !single;
    pill.setAttribute('aria-pressed', String(!single));
    if (extra) extra.hidden = single;
    onClick?.();
  });

  chargeBtn?.addEventListener('click', () => {
    charging = !charging;
    pct = charging ? Math.min(100, pct + 14) : 82;
    if (valEl) valEl.textContent = `${charging ? '⚡' : ''}${pct}%`;
    if (barEl) barEl.style.width = `${pct}%`;
    pill?.classList.toggle('is-charging', charging);
    chargeBtn.classList.toggle('is-active', charging);
    chargeBtn.textContent = charging ? '⚡ Charging' : '⚡ BLE Charge';
    onClick?.();
  });
}

const tapeTones = ['tape--sky', 'tape--butter', 'tape--mint', 'tape--pink'];

export const renderers = {
  socialDots: () =>
    person.socials
      .slice(0, 4)
      .map(
        (s) =>
          `<a class="social-dot social-dot--${esc(s.color || 'ink')}" href="${esc(s.href)}" target="_blank" rel="noopener" aria-label="${esc(s.label)} (${esc(s.handle || '')})" title="${esc(s.label)}">${socialIcons[s.id] || esc(s.label[0])}</a>`,
      )
      .join(''),

  tickets: () =>
    capabilities
      .map(
        (c) =>
          `<li class="ticket-stamp ticket-stamp--${esc(c.tone || 'gold')}"><span>${esc(c.title)}</span></li><li class="ticket-stamp ticket-stamp--icon ticket-stamp--${esc(c.tone || 'gold')}" aria-hidden="true">${capIcons[c.icon] || ''}</li>`,
      )
      .join(''),

  capabilities: () =>
    capabilities
      .map(
        (c) => `<li class="ticket-stamp ticket-stamp--${esc(c.tone || 'gold')}"><span>${esc(c.title)}</span></li>`,
      )
      .join(''),

  experience: () =>
    experience
      .map(
        (e) => `<li class="exp-item">
          <span class="exp-item__role">${esc(e.role)}</span>
          <span class="exp-item__place">${esc(e.place)}</span>
          <span class="exp-item__years">${esc(e.years)}</span>
        </li>`,
      )
      .join(''),

  numbers: () =>
    numbers
      .map(
        (n) => `<li class="metric-pill">
          <strong class="metric-pill__val" data-count="${n.value}" data-decimals="${n.decimals}" data-suffix="${esc(n.suffix)}">${n.value.toFixed(n.decimals)}${esc(n.suffix)}</strong>
          <span class="metric-pill__lbl">${esc(n.label)}</span>
        </li>`,
      )
      .join(''),

  services: () =>
    services
      .map(
        (svc) => `<li class="service-mini">
          <div class="service-mini__top">
            <strong>${esc(svc.title)}</strong>
            <span class="service-mini__tag">${esc(svc.tag)}</span>
          </div>
          <p>${esc(svc.text)}</p>
        </li>`,
      )
      .join(''),

  stack: () =>
    stack
      .map(
        (s) =>
          `<li class="stack-tile" title="${esc(s.name)}"><span class="stack-tile__badge" aria-hidden="true">${esc(s.badge || s.name.slice(0, 2))}</span><span>${esc(s.name)}</span></li>`,
      )
      .join(''),

  workIndex: () =>
    projects
      .map(
        (p, i) => `<a class="work-index__btn" href="#project-${esc(p.id)}" data-theme="${esc(p.theme || 'obsidian')}" data-jump-project="${esc(p.id)}">
          <span class="work-index__num">${pad(i + 1)}</span>
          <strong class="work-index__name">${esc(p.title)}</strong>
          <span class="work-index__kind">${esc(p.kind)}</span>
        </a>`,
      )
      .join(''),

  projects: () =>
    projects
      .map((p, i) => {
        const tapeA = tapeTones[i % tapeTones.length];
        const tapeB = tapeTones[(i + 1) % tapeTones.length];
        const tabOffsets = ['0%', '10%', '20%', '30%', '40%', '50%', '60%', '70%'];
        const tabOffset = tabOffsets[i % tabOffsets.length];
        const styleAttr = i === 0 ? `--stack-i:${i}` : `--stack-i:${i};--tab-offset:${tabOffset}`;
        return `<span class="folder-anchor" id="project-${esc(p.id)}" aria-hidden="true"></span>
        <article class="folder-card" data-theme="${esc(p.theme || 'obsidian')}" style="${styleAttr}">
          <div class="folder-card__tab">PROJECT ${pad(i + 1)}</div>
          <div class="folder-card__body">
            <div class="folder-card__info">
              <p class="folder-card__date">${esc(p.date || p.year)} · ${esc(p.platform)}</p>
              <h3 class="folder-card__title">${esc(p.title)}</h3>
              <p class="folder-card__tagline">${esc(p.kind)}</p>
              <p class="folder-card__kpi">${esc(p.result)}</p>
              <ul class="folder-card__stack">${p.stack
                .slice(0, 5)
                .map((tech) => `<li>${esc(tech)}</li>`)
                .join('')}</ul>
              <div class="folder-card__links">
                <a class="folder-card__cta" href="${caseHref(p.id)}" aria-label="Read ${esc(p.title)} architecture case study">VIEW CASE STUDY →</a>
                <a class="folder-card__ext" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(p.cta || 'Live site')}: ${esc(p.title)}">${esc(p.cta || 'Live site')} ↗</a>
                ${p.repo ? `<a class="folder-card__ext" href="${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.secondaryCta || 'GitHub')}: ${esc(p.title)}">${esc(p.secondaryCta || 'GitHub')} ↗</a>` : ''}
              </div>
            </div>
            <a class="folder-card__shot" href="${caseHref(p.id)}" aria-label="Inspect ${esc(p.title)} case study">
              <span class="tape tape--tl ${tapeA}" aria-hidden="true"></span>
              <span class="tape tape--tr ${tapeB}" aria-hidden="true"></span>
              <img src="${esc(p.image)}"${p.imageSm ? ` srcset="${esc(p.imageSm)} ${p.widthSm}w, ${esc(p.image)} ${p.width}w" sizes="(max-width: 900px) 90vw, 520px"` : ''} width="${p.width}" height="${p.height}" alt="${esc(p.title)} — ${esc(p.kind)}" loading="lazy" decoding="async" />
              <span class="folder-card__shot-cap"><span>${esc(p.title)}</span><span>${esc(p.timeline || p.year)}</span></span>
            </a>
          </div>
        </article>`;
      })
      .join(''),

  builds: () =>
    builds
      .map((b, i) => {
        const tilt = [-1.1, 1.0, -0.9, 1.1][i % 4];
        const tapeTone = tapeTones[(i + 2) % tapeTones.length];
        return `<article class="lab-card build-card" data-tilt="${tilt}">
          <span class="tape tape--tr ${tapeTone}" aria-hidden="true"></span>
          <span class="sticker-tag sticker-tag--${esc(b.tone || 'butter')}">${esc(b.sticker || 'OPEN SOURCE')}</span>
          <h3 class="lab-card__title">${esc(b.name)}</h3>
          <p class="build-card__tag">${esc(b.tag)}</p>
          <p class="build-card__text">${esc(b.text)}</p>
          <a class="build-card__link" href="${esc(b.href)}" target="_blank" rel="noopener" aria-label="${esc(b.cta || 'View on GitHub')}: ${esc(b.name)}">${esc(b.cta || 'View on GitHub')} ↗</a>
        </article>`;
      })
      .join(''),

  credentials: () =>
    credentials
      .map(
        (c) =>
          `<li class="trust-tape trust-tape--${esc(c.tone || 'mint')}"><strong>${esc(c.name)}</strong><span>${esc(c.sub)}</span></li>`,
      )
      .join(''),

  process: () =>
    process
      .map((s, i) => `<li><strong>${pad(i + 1)} · ${esc(s.title)}</strong><p>${esc(s.text)}</p></li>`)
      .join(''),

  socials: () =>
    person.socials
      .map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`)
      .join(''),
};

export function renderAll() {
  document.querySelectorAll('[data-render]').forEach((el) => {
    if (el.children.length > 0) return;
    const fn = renderers[el.dataset.render];
    if (fn) el.innerHTML = fn();
  });
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const v = person[el.dataset.bind];
    if (v && !el.textContent.trim()) el.textContent = v;
  });
  document.querySelectorAll('[data-bind-href="mailto"]').forEach((el) => {
    el.href = `mailto:${person.email}`;
  });
  document.querySelectorAll('[data-bind-href="resume"]').forEach((el) => {
    el.href = person.resume;
  });
}

export { projects, person };
