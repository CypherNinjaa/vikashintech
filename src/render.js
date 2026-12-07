import { person, capabilities, projects, numbers, stack, process, experience, builds } from './data.js';

const icons = {
  phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
  window: '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01"/></svg>',
  cloud: '<svg viewBox="0 0 24 24"><path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.5 4.5 0 0 1-.5 9z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>',
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const pad = (n) => String(n).padStart(2, '0');
export const caseHref = (id) => `./case.html?project=${encodeURIComponent(id)}`;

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

const renderers = {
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
            <span class="arch"><img src="${p.image}" width="960" height="1200" alt="${esc(p.title)} — ${esc(p.kind)}" loading="lazy" decoding="async" /></span>
          </a>
          <div class="work__mobile-cap">
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.kind)}</p>
            <div class="work__mobile-actions">
              <a class="work__mobile-btn" href="${caseHref(p.id)}">Case study</a>
              <a class="work__mobile-link" href="${p.url}" target="_blank" rel="noopener">${esc(p.cta || 'Visit live')}</a>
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

  stack: () => stack.map((s) => `<li>${esc(s)}</li>`).join(''),

  process: () =>
    process
      .map(
        (s, i) => `<li class="stack-card" style="--i:${i}">
          <div class="stack-card__rail">
            <span class="stack-card__num" aria-hidden="true">${i + 1}</span>
            <span class="stack-card__tag">0${i + 1} · ${esc(s.title)}</span>
          </div>
          <div class="stack-card__body">
            <h3><span class="sr-only">Step ${i + 1}: </span>${esc(s.title)}</h3>
            <p class="stack-card__text">${esc(s.text)}</p>
            <p class="stack-card__detail">${esc(s.detail)}</p>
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
          <a class="quote__link" href="${b.href}" target="_blank" rel="noopener" data-cursor="Open">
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
    const fn = renderers[el.dataset.render];
    if (fn) el.innerHTML = fn();
  });
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const v = person[el.dataset.bind];
    if (v) el.textContent = v;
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
