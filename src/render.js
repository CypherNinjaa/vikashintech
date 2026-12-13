import { person, capabilities, projects, numbers, stack, process, experience, builds } from './data.js';

const icons = {
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  window: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01"/></svg>',
  cloud: '<svg viewBox="0 0 24 24"><path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 9z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>',
};

const techIcons = {
  react:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.1" fill="#087EA4" stroke="none"/><g fill="none" stroke="#087EA4" stroke-width="1.35"><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/></g></svg>',
  nextjs:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none"/><path d="M8.6 16.4V8.2l8.5 10.6M15.4 8.2v5.4" fill="none" stroke="var(--cloud)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  typescript:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="3.5" fill="#3178C6" stroke="none"/><path d="M6.5 11.2h5.2M9.1 11.2v6.6M17.6 12.1c-.5-.6-1.3-.9-2.2-.9-1.2 0-2 .6-2 1.6 0 1 .7 1.4 2 1.8 1.5.4 2.4.9 2.4 2.1 0 1.2-1 2-2.6 2-1.1 0-2-.4-2.6-1.1" fill="none" stroke="#fff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  flutter:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.8 2.5 4.2 12l3 3 12.6-12.5h-6z" fill="#47C5FB" stroke="none"/><path d="M13.8 11.4 8.7 16.5l3 3 8.1-8.1h-6z" fill="#00B5F8" stroke="none"/><path d="m8.7 16.5 3-3 3 3-3 3z" fill="#00569E" stroke="none"/><path d="m11.7 19.5 2.1 2h6l-5.1-5z" fill="#00569E" stroke="none"/></svg>',
  kotlin:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 3.5h17L12 12l8.5 8.5h-17z" fill="#7F52FF" stroke="none"/><path d="M3.5 3.5h9L3.5 12.5z" fill="#C711E1" stroke="none"/><path d="M3.5 12.5 12.5 3.5h8L3.5 20.5z" fill="#E44857" stroke="none" opacity=".75"/></svg>',
  reactnative:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2" fill="#0284C7" stroke="none"/><g fill="none" stroke="#0284C7" stroke-width="1.35"><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(90 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(150 12 12)"/></g></svg>',
  nodejs:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4 20.2 7.2v9.6L12 21.6 3.8 16.8V7.2z" fill="#539E43" stroke="none"/><path d="M9.4 14.9V9.1l5.2 5.8V9.1" fill="none" stroke="#fff" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  postgresql:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4C7.6 4 4.5 6.4 4.5 10.6c0 3.2 1.8 5.2 4 6.1l.4 3.4 2.7-1.6c.4.1.9.1 1.4.1 3.7 0 6.5-2.6 6.5-6.9C19.5 6.8 16.6 4 12 4z" fill="none" stroke="#336791" stroke-width="1.75"/><circle cx="9.6" cy="9.7" r="1" fill="#336791" stroke="none"/><path d="M13.5 12.2c1.2.4 2 1.6 1.8 3.2-.2 1.4.6 2.6 2 2.4" fill="none" stroke="#336791" stroke-width="1.6" stroke-linecap="round"/></svg>',
  prisma:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.3 2.8a1.1 1.1 0 0 0-1.9.1L4.6 15.8a1.1 1.1 0 0 0 .3 1.4l4.1 3.3a1.2 1.2 0 0 0 1.2.2l9-2.7a1.1 1.1 0 0 0 .7-1.5z" fill="none" stroke="#2D3748" stroke-width="1.7" stroke-linejoin="round"/><path d="M11.6 4.4 9.7 19.6" fill="none" stroke="#2D3748" stroke-width="1.5" stroke-linecap="round"/></svg>',
  supabase:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.4 21.1c-.5.6-1.6.3-1.6-.5v-7.1h7.6c1 0 1.6 1.1 1 1.9l-7 5.7z" fill="#3ECF8E" stroke="none"/><path d="M10.6 2.9c.5-.6 1.6-.3 1.6.5v7.1H4.6c-1 0-1.6-1.1-1-1.9l7-5.7z" fill="#249361" stroke="none"/></svg>',
  rust:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.4" fill="none" stroke="#C65122" stroke-width="1.7" stroke-dasharray="2.4 1.5"/><path d="M9.2 15.5v-7h3.8a2.1 2.1 0 0 1 0 4.2H9.2m3.4 0 2.4 2.8" fill="none" stroke="#C65122" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  threejs:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 5.2 20 9.6 8.4 20.2z" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/><path d="M12.1 7.4 6.3 12.7l7.9 2.2z" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>',
  gsap:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.8" fill="#0AE448" stroke="none"/><path d="M15.2 9.4A4.3 4.3 0 1 0 16 13.5h-3.6" fill="none" stroke="#0B1910" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cloudflare:
    '<svg class="tech-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.2 17.6H6.6a3.4 3.4 0 0 1-.4-6.8A5.2 5.2 0 0 1 16 9.5a3.7 3.7 0 0 1 1.2 8.1z" fill="#F38020" stroke="none"/><path d="M17.6 17.6h2.2a2.1 2.1 0 0 0 .2-4.2 3 3 0 0 0-2.8-1.4" fill="none" stroke="#FAAD3F" stroke-width="1.7" stroke-linecap="round"/></svg>',
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pad = (n) => String(n).padStart(2, '0');
export const caseHref = (id) => `/case/${encodeURIComponent(id)}/`;

export function renderArchSvg(arch, tint) {
  if (!arch?.nodes?.length) return '';
  const nodes = arch.nodes;
  const w = 148;
  const gap = 24;
  const totalW = nodes.length * w + (nodes.length - 1) * gap;
  const boxes = nodes
    .map((n, i) => {
      const x = i * (w + gap);
      const arrow =
        i < nodes.length - 1
          ? `<path class="arch-svg__line" d="M${x + w + 4} 40h${gap - 8}m-5-4 4 4-4 4" />`
          : '';
      return `<g transform="translate(${x}, 6)">
        <rect class="arch-svg__box" width="${w}" height="68" rx="14" />
        <text class="arch-svg__title" x="${w / 2}" y="30" text-anchor="middle">${esc(n.label)}</text>
        <text class="arch-svg__sub" x="${w / 2}" y="49" text-anchor="middle">${esc(n.sub)}</text>
      </g>${arrow}`;
    })
    .join('');
  return `<div class="arch-diagram" style="--tint:${tint}">
    <svg viewBox="0 0 ${totalW} 80" role="img" aria-label="${esc(arch.caption)}">${boxes}</svg>
    <p class="arch-diagram__cap">${esc(arch.caption)}</p>
  </div>`;
}

export function renderBatterySim() {
  return `<div class="bp-sim" data-bp-sim>
    <div class="bp-sim__head">
      <span class="bp-sim__dot"></span>
      <span>Interactive BatteryPulse taskbar pill</span>
      <span class="bp-sim__ram">296 KB Rust · 0.35 MB RAM</span>
    </div>
    <div class="bp-sim__bar">
      <button type="button" class="bp-pill" data-bp-mode="separate" aria-pressed="true" title="Toggle separate or combined pill">
        <span class="bp-pill__item"><svg viewBox="0 0 24 24"><rect x="7" y="4" width="10" height="16" rx="5"/><path d="M12 8v3"/></svg><span class="bp-bar"><i style="--pct:82%"></i></span><b data-bp-val="mouse">82%</b></span>
        <span class="bp-pill__sep" aria-hidden="true"></span>
        <span class="bp-pill__item" data-bp-extra><svg viewBox="0 0 24 24"><path d="M6 14v-2a6 6 0 0 1 12 0v2"/><rect x="4" y="13" width="4" height="6" rx="1.5"/><rect x="16" y="13" width="4" height="6" rx="1.5"/></svg><span class="bp-bar bp-bar--sky"><i style="--pct:90%"></i></span><b data-bp-val="buds">90%</b></span>
      </button>
      <button type="button" class="bp-action" data-bp-charge>⚡ Charge</button>
    </div>
    <p class="bp-sim__hint">Click the pill to switch Separate / Single mode, or tap Charge to test BLE GATT telemetry.</p>
  </div>`;
}

export function bindBatterySim(sim, onClick) {
  let single = false;
  let charging = false;
  let pct = 82;
  const pill = sim.querySelector('[data-bp-mode]');
  const extra = sim.querySelector('[data-bp-extra]');
  const sep = sim.querySelector('.bp-pill__sep');
  const chargeBtn = sim.querySelector('[data-bp-charge]');
  const valEl = sim.querySelector('[data-bp-val="mouse"]');
  const barEl = sim.querySelector('.bp-bar i');

  pill?.addEventListener('click', () => {
    single = !single;
    pill.setAttribute('aria-pressed', String(!single));
    extra.hidden = single;
    sep.hidden = single;
    onClick?.();
  });

  chargeBtn?.addEventListener('click', () => {
    charging = !charging;
    pct = charging ? Math.min(100, pct + 14) : 82;
    valEl.textContent = `${charging ? '⚡ ' : ''}${pct}%`;
    barEl.style.setProperty('--pct', `${pct}%`);
    chargeBtn.classList.toggle('is-on', charging);
    chargeBtn.textContent = charging ? '⚡ Charging' : '⚡ Charge';
    onClick?.();
  });
}

export const renderers = {
  capabilities: () =>
    capabilities
      .map(
        (c) => `<li class="chip">
          <span class="chip__icon">${icons[c.icon]}</span>
          <span><strong>${esc(c.title)}</strong><span>${esc(c.text)}</span></span>
        </li>`,
      )
      .join(''),

  projects: () =>
    projects
      .map(
        (p, i) => `<li class="work__item" data-index="${i}" style="--tint:${p.tint}">
          <a class="arch-btn" href="${caseHref(p.id)}" data-cursor="Case" aria-label="Open engineering case study: ${esc(p.title)}">
            <span class="arch" style="aspect-ratio:${p.width}/${p.height}"><img src="${p.image}"${p.imageSm ? ` srcset="${p.imageSm} ${p.widthSm}w, ${p.image} ${p.width}w" sizes="(max-width: 900px) 92vw, 520px"` : ''} width="${p.width}" height="${p.height}" alt="${esc(p.title)} — ${esc(p.kind)}" loading="lazy" decoding="async" /></span>
          </a>
          <div class="work__mobile-cap">
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.kind)}</p>
            <div class="work__mobile-actions">
              <a class="work__mobile-btn" href="${caseHref(p.id)}" aria-label="Read ${esc(p.title)} case study">Case study</a>
              <a class="work__mobile-link" href="${p.url}" target="_blank" rel="noopener" aria-label="${esc(p.cta || 'Visit live')}: ${esc(p.title)}">${esc(p.cta || 'Visit live')}</a>
            </div>
          </div>
        </li>`,
      )
      .join(''),

  numbers: () =>
    numbers
      .map(
        (n) => `<li class="ticket">
          <span class="ticket__label">${esc(n.label)}</span>
          <span class="ticket__value" data-count="${n.value}" data-decimals="${n.decimals}" data-suffix="${n.suffix}">${n.value.toFixed(n.decimals)}${n.suffix}</span>
        </li>`,
      )
      .join(''),

  stack: () =>
    stack
      .map(
        (s) =>
          `<li class="stack__pill">${techIcons[s.id] || ''}<span>${esc(s.name)}</span></li>`,
      )
      .join(''),

  process: () =>
    process
      .map(
        (s, i) => `<li class="curtain" style="--i:${i}" data-step="${i}">
          <div class="curtain__row">
            <span class="curtain__num" aria-hidden="true">${i + 1}</span>
            <div class="curtain__copy">
              <h3><span class="sr-only">Step ${i + 1}: </span>${esc(s.title)}</h3>
              <p class="curtain__text">${esc(s.text)}</p>
              <p class="curtain__detail">${esc(s.detail)}</p>
            </div>
          </div>
        </li>`,
      )
      .join(''),

  experience: () =>
    experience
      .map(
        (e) => `<li class="tl-item">
          <span class="timeline__years">${esc(e.years)}</span>
          <div class="timeline__main">
            <span class="timeline__role">${esc(e.role)}</span>
            <span class="timeline__place">${esc(e.place)}</span>
            ${e.detail ? `<p class="timeline__detail">${esc(e.detail)}</p>` : ''}
          </div>
        </li>`,
      )
      .join(''),

  builds: () =>
    builds
      .map(
        (b) => `<li class="quote">
          <div>
            <p class="quote__tag">${esc(b.tag)}</p>
            <h3 class="quote__name">${esc(b.name)}</h3>
            <p class="quote__text">${esc(b.text)}</p>
          </div>
          <a class="quote__link" href="${b.href}" target="_blank" rel="noopener" data-cursor="Open" aria-label="${esc(b.cta || 'View on GitHub')}: ${esc(b.name)}">
            ${esc(b.cta || 'View on GitHub')}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
          </a>
        </li>`,
      )
      .join(''),

  socials: () => person.socials.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join(''),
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
  document.querySelectorAll('[data-bind-href="mailto"]').forEach((el) => (el.href = `mailto:${person.email}`));
  document.querySelectorAll('[data-bind-href="resume"]').forEach((el) => (el.href = person.resume));
  const total = document.querySelector('.caption__total');
  if (total) total.textContent = pad(projects.length);
}

export function fillCaption(root, i) {
  const p = projects[i];
  root.querySelector('.caption__n').textContent = pad(i + 1);
  root.querySelector('.caption__title').textContent = p.title;
  root.querySelector('.caption__kind').textContent = p.kind;
  root.querySelector('[data-k="platform"]').textContent = p.platform;
  root.querySelector('[data-k="year"]').textContent = p.year;
  root.querySelector('[data-k="stack"]').textContent = p.stack.join(', ');
  root.querySelector('[data-k="result"]').textContent = p.result;
  const openLink = root.querySelector('.caption__open');
  if (openLink) {
    openLink.href = caseHref(p.id);
    openLink.setAttribute('aria-label', `Open ${p.title} engineering case study`);
  }
  const visit = root.querySelector('.caption__visit');
  if (visit) {
    visit.href = p.url;
    visit.textContent = p.cta || 'Visit live';
    visit.setAttribute('aria-label', `${p.cta || 'Visit live'}: ${p.title}`);
  }
}

export { projects, person };
