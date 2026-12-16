import './styles/main.css';
import { renderAll, caseHref, person } from './render.js';
import { createSound } from './audio.js';
import { initPalette } from './palette.js';
import { initPlayground } from './playground.js';
import { createMotionController } from './motion.js';
import { initResponsiveLayout } from './responsive.js';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktopMq = window.matchMedia(
  '(min-width: 901px) and (hover: hover) and (pointer: fine), (min-width: 1051px)',
);
const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const motion = createMotionController({ reduce, desktopMq, finePointerMq });
initResponsiveLayout(() => motion.refreshMotion());

// Hydrate any non-prerendered containers (skips already-populated SSR nodes)
renderAll();
const sound = createSound();

/* ------------------------------------------------------------------ */
/* Live IST Clock (Lanyard Badge + Footer) + Toast + Sound Toggle     */
/* ------------------------------------------------------------------ */
const istFmt = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

function updatePresence() {
  const timeStr = istFmt.format(new Date()).toUpperCase();
  $$('[data-live-ist]').forEach((el) => {
    const mode = el.dataset.liveIst;
    el.textContent = mode === 'short' ? `${timeStr} IST` : `${person.shortLocation} · ${timeStr} IST`;
  });
}
updatePresence();
setInterval(updatePresence, 30000);

const toastEl = $('.toast');
let toastTimer = null;
function showToast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2700);
}

function syncSoundUI(on) {
  $$('[data-sound-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('is-on', on);
    const lbl = b.querySelector('[data-sound-label]');
    if (lbl) lbl.textContent = on ? 'Sound on' : 'Sound off';
  });
}
syncSoundUI(sound.isOn());

$$('[data-sound-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const on = sound.toggle();
    syncSoundUI(on);
    showToast(on ? 'Studio sound effects on' : 'Sound muted');
  }),
);

// Delegated crisp tactile click across buttons, nav links, pills, and cards
const TAP_SELECTOR =
  '.studio-nav__tab, .studio-nav__cta, .studio-nav__resume, .social-dot, .btn-ink, .btn-paper, .folder-card__cta, .folder-card__ext, .ticket-stamp, .stack-tile, .mobile-dock__link, .mobile-dock__btn, .build-card__link';
document.addEventListener('click', (e) => {
  const el = e.target.closest(TAP_SELECTOR);
  if (!el) return;
  if (el.closest('[data-sound-toggle], [data-open-palette], a[href^="#"]')) return;
  sound.play('tap');
});

// Subtle paper-stack flip sound as each project folder stacks into view while scrolling
let userHasScrolled = false;
window.addEventListener(
  'scroll',
  () => {
    if (!userHasScrolled && window.scrollY > 40) userHasScrolled = true;
  },
  { passive: true },
);

const folderAnchors = $$('.folder-anchor');
if (folderAnchors.length) {
  let lastFolderId = '';
  const folderSoundObs = new IntersectionObserver(
    (entries) => {
      if (!userHasScrolled) return;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        if (id && id !== lastFolderId) {
          lastFolderId = id;
          sound.play('paper');
        }
      });
    },
    { rootMargin: '-18% 0px -65% 0px' },
  );
  folderAnchors.forEach((a) => folderSoundObs.observe(a));
}

/* ------------------------------------------------------------------ */
/* Smooth Hash Anchor & 01-08 Work Jump Bar Navigation                */
/* ------------------------------------------------------------------ */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id.length < 2) return;
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    sound.play('tick');
    let offset = id === '#top' ? 0 : -78;
    if (target.classList.contains('folder-anchor')) {
      const stackIdx = Number(target.nextElementSibling?.style.getPropertyValue('--stack-i') || 0);
      offset = -(78 + stackIdx * 12);
    }
    motion.scrollTo(target, offset);
  });
});

// Smart hide-on-scroll-down for mobile bottom dock
const dock = $('.mobile-dock');
let lastY = 0;

window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    const goingDown = y > lastY + 5;
    const goingUp = y < lastY - 5;
    const nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 120;

    if (dock) {
      if (goingDown && y > 200 && !nearBottom) dock.classList.add('is-hidden');
      else if (goingUp || y < 120 || nearBottom) dock.classList.remove('is-hidden');
    }
    lastY = y;
  },
  { passive: true },
);

// Track active section in nav & mobile dock
const trackedSections = $$('#top, #work, #lab');
const navHashLinks = $$('.studio-nav__tab[href^="#"], .mobile-dock__link[href^="#"]');
if (trackedSections.length && navHashLinks.length) {
  const secObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const href = `#${entry.target.id}`;
        navHashLinks.forEach((a) => {
          const isMatch = a.getAttribute('href') === href;
          a.classList.toggle('is-active', isMatch);
          if (isMatch) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-38% 0px -52% 0px' },
  );
  trackedSections.forEach((s) => secObs.observe(s));
}

/* ------------------------------------------------------------------ */
/* Sticky-Note Contact Form (wired to https://contact.vikashin.tech)  */
/* ------------------------------------------------------------------ */
const form = $('.sticky-form');
const note = $('.form-note');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const emailInput = form.email;
  const msgInput = form.message;
  const btn = form.querySelector('button[type="submit"]');
  const email = emailInput?.value.trim() || '';
  const message = msgInput?.value.trim() || '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (note) {
      note.textContent = 'Please enter a valid email address so I can reply.';
      note.classList.remove('is-ok');
      note.classList.add('is-error');
    }
    emailInput?.focus();
    return;
  }

  btn.disabled = true;
  const prevLabel = btn.textContent;
  btn.textContent = 'Sending…';
  if (note) {
    note.textContent = '';
    note.classList.remove('is-ok', 'is-error');
  }

  try {
    const payload = {
      email,
      company: form.company?.value || '',
    };
    if (message) payload.message = message;

    const res = await fetch(person.contactEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not deliver message right now.');
    }
    if (note) {
      note.textContent = data.message || 'Thanks! Got your note — I will reply within 24 hours (IST).';
      note.classList.add('is-ok');
    }
    showToast('Message delivered — talk soon!');
    sound.play('ok');
    form.reset();
  } catch (err) {
    if (note) {
      note.textContent = `${err.message} You can also email ${person.email} directly.`;
      note.classList.add('is-error');
    }
  } finally {
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
});

/* ------------------------------------------------------------------ */
/* Interactive Engineering Lab + ⌘K Command Palette + GSAP Motion     */
/* ------------------------------------------------------------------ */
initPlayground({ sound, showToast, reduce, isFine: finePointerMq.matches });

initPalette({
  scrollTo: (target) => motion.scrollTo(target, -78),
  openCase: (id) => {
    window.location.href = caseHref(id);
  },
  sound,
  showToast,
  getLenis: motion.getLenis,
});

motion.init();
