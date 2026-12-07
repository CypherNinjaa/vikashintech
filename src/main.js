import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { renderAll, fillCaption, fillCase, bindBatterySim, person } from './render.js';
import { initRibbons } from './gl/ribbons.js';
import { initNight } from './gl/night.js';
import { createSound } from './audio.js';
import { initPalette } from './palette.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

renderAll();
const sound = createSound();

/* ------------------------------------------------------------------ */
/* Live presence (IST clock + subtle visitor greeting) + Toast        */
/* ------------------------------------------------------------------ */
const istFmt = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
function updatePresence() {
  const istEl = $('[data-live-ist]');
  if (istEl) istEl.textContent = `Patna, IN · ${istFmt.format(new Date()).toUpperCase()} IST`;
  const greetEl = $('[data-greeting]');
  if (greetEl) {
    const h = new Date().getHours();
    greetEl.textContent =
      h >= 5 && h < 12 ? 'Good morning — ' : h >= 12 && h < 17 ? 'Good afternoon — ' : h >= 17 && h < 22 ? 'Good evening — ' : 'Burning the midnight oil? ';
  }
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
  toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2600);
}

/* Sound toggle */
$$('[data-sound-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const on = sound.toggle();
    $$('[data-sound-toggle]').forEach((b) => {
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-on', on);
    });
    showToast(on ? 'Subtle chimes & haptics on' : 'Sound muted');
  }),
);

/* ------------------------------------------------------------------ */
/* Smooth scroll                                                       */
/* ------------------------------------------------------------------ */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

const scrollTo = (target) => {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
};

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    sound.play('tick');
    scrollTo(id === '#top' ? document.body : id);
  }),
);

/* ------------------------------------------------------------------ */
/* Chapter sky — the whole page is one day (with manual ⌘K override)  */
/* ------------------------------------------------------------------ */
const CHAPTERS = ['dawn', 'day', 'dusk', 'night'];
const SKY_PRESETS = {
  dawn: ['#9CC7EA', '#F8D7BE', 0.6],
  day: ['#6FB2E8', '#E3F1FC', 0.6],
  dusk: ['#E7895F', '#F6C27F', 1],
  night: ['#060D26', '#16224F', 0],
};

const sections = $$('[data-sky]');
const skyStops = sections.map((s) => s.dataset.sky.split(','));
const root = document.documentElement;
const meterFill = $('.meter__fill');
const meterNum = $('.meter__num');
const meterLabel = $('.meter__label');
const themeMeta = $('meta[name="theme-color"]');
let currentChapter = '';
let skyOverride = 'auto';

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function applyChapterUI(chapter, topColor, playChime = false) {
  if (chapter !== currentChapter) {
    currentChapter = chapter;
    document.body.dataset.chapter = chapter;
    document.body.dataset.theme = chapter === 'night' ? 'dark' : 'light';
    const n = CHAPTERS.indexOf(chapter);
    meterNum.textContent = String(n + 1).padStart(2, '0');
    meterLabel.textContent = chapter[0].toUpperCase() + chapter.slice(1);
    gsap.to(meterFill, { scaleX: (n + 1) / 4, duration: 0.8, ease: 'expo.out' });
    if (!reduce) gsap.fromTo(meterLabel, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
    if (playChime) sound.play(chapter);
  }
  themeMeta.setAttribute('content', topColor);
}

function updateSky() {
  if (skyOverride !== 'auto') {
    const [top, bot, sun] = SKY_PRESETS[skyOverride];
    root.style.setProperty('--sky-top', top);
    root.style.setProperty('--sky-bot', bot);
    root.style.setProperty('--sun', sun);
    applyChapterUI(skyOverride, top, false);
    return;
  }

  const mid = window.scrollY + window.innerHeight * 0.55;
  let i = sections.length - 1;
  for (let k = 0; k < sections.length; k++) {
    const r = sections[k];
    if (mid < r.offsetTop + r.offsetHeight) {
      i = k;
      break;
    }
  }
  const sec = sections[i];
  const next = sections[Math.min(i + 1, sections.length - 1)];
  const local = (mid - sec.offsetTop) / sec.offsetHeight;
  const k = next === sec ? 0 : smooth(0.6, 1, local);
  const top = gsap.utils.interpolate(skyStops[i][0], skyStops[sections.indexOf(next)][0], k);
  const bot = gsap.utils.interpolate(skyStops[i][1], skyStops[sections.indexOf(next)][1], k);
  root.style.setProperty('--sky-top', top);
  root.style.setProperty('--sky-bot', bot);

  const chapter = (k > 0.5 ? next : sec).dataset.chapter;
  root.style.setProperty('--sun', chapter === 'night' ? 0 : chapter === 'dusk' ? 1 : 0.6);
  applyChapterUI(chapter, top, true);
}

function setSkyOverride(mode) {
  skyOverride = mode;
  if (mode === 'auto') {
    updateSky();
    return;
  }
  const [top, bot, sun] = SKY_PRESETS[mode];
  if (reduce) {
    updateSky();
  } else {
    gsap.to(root, { '--sky-top': top, '--sky-bot': bot, '--sun': sun, duration: 0.9, ease: 'power2.out' });
    applyChapterUI(mode, top, false);
  }
}

let skyLive = reduce;
const onScroll = () => skyLive && updateSky();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);

/* ------------------------------------------------------------------ */
/* Desktop glass header & mobile liquid-glass bottom dock             */
/* ------------------------------------------------------------------ */
const nav = $('.nav');
const dock = $('.dock');
let lastY = 0;

window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    const nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 120;

    nav.classList.toggle('is-scrolled', y > 40);
    if (goingDown && y > window.innerHeight * 0.8) nav.classList.add('is-hidden');
    else if (goingUp || y < 80) nav.classList.remove('is-hidden');

    if (dock) {
      dock.classList.toggle('is-scrolled', y > 40);
      if (goingDown && y > 180 && !nearBottom) dock.classList.add('is-hidden');
      else if (goingUp || y < 120 || nearBottom) dock.classList.remove('is-hidden');
    }

    lastY = y;
  },
  { passive: true },
);

const navLinks = $$('.nav__links a, .dock__link');
$$('#work, #process, #about, #contact').forEach((sec) =>
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 50%',
    end: 'bottom 50%',
    refreshPriority: -1,
    onToggle: (self) => {
      navLinks
        .filter((l) => l.getAttribute('href') === `#${sec.id}`)
        .forEach((a) => a.setAttribute('aria-current', self.isActive ? 'true' : 'false'));
    },
  }),
);

/* ------------------------------------------------------------------ */
/* Hero: lazy Three.js ribbons + orchestrated sunrise intro           */
/* ------------------------------------------------------------------ */
let ribbons = null;
const scheduleIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 80));
scheduleIdle(async () => {
  ribbons = await initRibbons($('.hero__ribbons'), { reduce });
  if (!ribbons || reduce) return;
  gsap.to(ribbons.uniforms.uReveal, { value: 1, duration: 2.8, ease: 'power2.inOut' });
  gsap.to(ribbons.uniforms.uLift, {
    value: 0.35,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
});

function intro() {
  if (reduce) {
    updateSky();
    return;
  }
  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    onComplete: () => {
      skyLive = true;
      updateSky();
    },
  });
  root.style.setProperty('--sky-top', '#0d1838');
  root.style.setProperty('--sky-bot', '#2a3a6e');
  tl.fromTo(
    '.hero__art img',
    { scale: 1.12, filter: 'brightness(0.35) saturate(0.6) hue-rotate(-12deg)' },
    { scale: 1, filter: 'brightness(1) saturate(1) hue-rotate(0deg)', duration: 2.4, ease: 'power2.out' },
    0,
  )
    .to(root, { '--sky-top': skyStops[0][0], '--sky-bot': skyStops[0][1], duration: 2.0, ease: 'power2.out' }, 0)
    .from('.hero__scrim', { opacity: 0, duration: 1.5 }, 0.35)
    .from('.line__in', { yPercent: 110, duration: 1.25, stagger: 0.11 }, 0.5)
    .from('.hero__badge', { y: 14, opacity: 0, duration: 0.95 }, 0.45)
    .from(['.hero__lede', '.hero__actions'], { y: 18, opacity: 0, duration: 1.05, stagger: 0.08 }, 0.85)
    .from('.nav', { y: -20, opacity: 0, duration: 0.95, clearProps: 'transform,opacity' }, 0.75)
    .from('.hero__now', { x: 24, opacity: 0, duration: 1.05 }, 1.1)
    .from('.chip', { y: 24, opacity: 0, duration: 0.95, stagger: 0.06 }, 1.05)
    .from('.meter', { opacity: 0, duration: 0.9, clearProps: 'opacity' }, 1.3);
}

if (!reduce) {
  gsap.to('.hero__inner', { yPercent: -22, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__art img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ------------------------------------------------------------------ */
/* Headline reveals (section titles only)                             */
/* ------------------------------------------------------------------ */
if (!reduce) {
  $$('[data-split]').forEach((el) => {
    const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    gsap.from(s.lines, {
      yPercent: 105,
      duration: 1.2,
      stagger: 0.09,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 82%', once: true },
    });
  });
}

/* ------------------------------------------------------------------ */
/* Parallax props                                                     */
/* ------------------------------------------------------------------ */
if (!reduce) {
  $$('[data-speed]').forEach((el) => {
    const speed = parseFloat(el.dataset.speed);
    gsap.fromTo(
      el,
      { y: () => 80 * speed },
      { y: () => -80 * speed, ease: 'none', scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });

  const cl = gsap.timeline({ scrollTrigger: { trigger: '.work', start: 'top 85%', end: 'top -25%', scrub: 1 } });
  cl.fromTo('.cloud--l', { xPercent: 10, yPercent: 0 }, { xPercent: -55, yPercent: -10, ease: 'none' }, 0).fromTo(
    '.cloud--r',
    { xPercent: -10 },
    { xPercent: 50, yPercent: -6, ease: 'none' },
    0,
  );

  $$('.work__item .arch img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: img.closest('.work__item'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.about .arch img', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* ------------------------------------------------------------------ */
/* Work: sticky caption follows the arch in view                      */
/* ------------------------------------------------------------------ */
const caption = $('.caption');
fillCaption(caption, 0);
let activeWork = 0;
$$('.work__item').forEach((item, i) => {
  ScrollTrigger.create({
    trigger: item,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (self) => {
      if (!self.isActive || i === activeWork) return;
      activeWork = i;
      if (reduce) return fillCaption(caption, i);
      const parts = $$('.caption__title, .caption__kind, .caption__meta dd, .caption__n', caption);
      gsap
        .timeline()
        .to(parts, { y: -10, opacity: 0, duration: 0.22, stagger: 0.02, ease: 'power2.in' })
        .add(() => fillCaption(caption, i))
        .fromTo(parts, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.03, ease: 'expo.out' });
    },
  });
});

/* ------------------------------------------------------------------ */
/* Numbers: ticket counters + inline BatteryPulse micro-artifact      */
/* ------------------------------------------------------------------ */
$$('.ticket__value').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.decimals, 10);
  const suf = el.dataset.suffix;
  if (reduce) return;
  const o = { v: 0 };
  el.textContent = (0).toFixed(dec) + suf;
  gsap.to(o, {
    v: target,
    duration: 1.8,
    ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    onUpdate: () => (el.textContent = o.v.toFixed(dec) + suf),
  });
});
if (!reduce) {
  gsap.from('.ticket', { y: 40, rotate: (i) => [-3, 2, -2, 3][i], opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.tickets', start: 'top 85%', once: true } });
}

const inlineSim = $('.numbers [data-bp-sim]');
if (inlineSim) bindBatterySim(inlineSim, () => sound.play('tick'));

/* ------------------------------------------------------------------ */
/* Process: pinned horizontal track of giant numerals                 */
/* ------------------------------------------------------------------ */
const mm = gsap.matchMedia();
mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
  const track = $('.process__track');
  const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const tween = gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: {
      trigger: '.process',
      pin: '.process__pin',
      start: 'top top',
      end: () => '+=' + dist(),
      scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => gsap.set('.process__bar span', { scaleX: self.progress }),
    },
  });
  $$('.step').forEach((step) => {
    gsap.fromTo(
      $('.step__num', step),
      { xPercent: 18 },
      { xPercent: -8, ease: 'none', scrollTrigger: { trigger: step, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } },
    );
    gsap.from($('.step__copy', step), {
      opacity: 0,
      y: 30,
      duration: 0.9,
      ease: 'expo.out',
      scrollTrigger: { trigger: step, containerAnimation: tween, start: 'left 72%', toggleActions: 'play none none reverse' },
    });
  });
  gsap.to('.process__cloud-a', {
    xPercent: -28,
    ease: 'none',
    scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + dist(), scrub: 1 },
  });
  gsap.to('.process__cloud-b', {
    xPercent: -55,
    yPercent: 18,
    ease: 'none',
    scrollTrigger: { trigger: '.process', start: 'top top', end: () => '+=' + dist(), scrub: 1 },
  });
});

ScrollTrigger.create({
  trigger: '.footer',
  start: 'top 92%',
  onToggle: (self) => gsap.to('.meter', { autoAlpha: self.isActive ? 0 : 1, duration: 0.35, overwrite: 'auto' }),
});

/* ------------------------------------------------------------------ */
/* Night + real Cloudflare Email Routing Worker form                  */
/* ------------------------------------------------------------------ */
initNight($('.contact__sky'), { reduce });
if (!reduce) {
  gsap.from('.quote', { y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.words__list', start: 'top 85%', once: true } });
  gsap.fromTo('.contact__art img', { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

const form = $('.contact-form');
const note = $('.form-note');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const emailInput = form.email;
  const msgInput = form.message;
  const btn = form.querySelector('button[type="submit"]');
  const email = emailInput.value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    note.textContent = 'Enter a valid email like you@company.com so I can reply.';
    emailInput.focus();
    if (!reduce) gsap.fromTo(form, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    return;
  }

  btn.disabled = true;
  const prevLabel = btn.textContent;
  btn.textContent = 'Sending…';
  note.textContent = '';

  try {
    const res = await fetch(person.contactEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        message: msgInput?.value.trim() || '',
        company: form.company?.value || '',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not deliver right now.');
    }
    note.textContent = data.message || 'Delivered straight to Vikash’s inbox. Expect a reply within 24–48 hours.';
    showToast('Message delivered via Cloudflare Email');
    sound.play('ok');
    form.reset();
  } catch (err) {
    note.textContent = `${err.message} You can also email ${person.email} directly.`;
  } finally {
    btn.disabled = false;
    btn.textContent = prevLabel;
  }
});

/* ------------------------------------------------------------------ */
/* Engineering case study dialog                                      */
/* ------------------------------------------------------------------ */
const dialog = $('.case');
function openCase(id) {
  if (!fillCase(dialog, id, { reduce })) return;
  dialog.showModal();
  lenis?.stop();
  dock?.classList.add('is-hidden');
  sound.play('open');
  if (!reduce) {
    gsap.fromTo(dialog, { y: 36, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, ease: 'expo.out' });
  }
}

document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-open]');
  if (!opener) return;
  openCase(opener.dataset.open);
});
$('.case__close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
dialog?.addEventListener('close', () => {
  dialog.querySelector('video')?.pause();
  lenis?.start();
  dock?.classList.remove('is-hidden');
  sound.play('close');
});

/* ------------------------------------------------------------------ */
/* ⌘K Command Palette                                                 */
/* ------------------------------------------------------------------ */
initPalette({
  scrollTo,
  openCase,
  setSkyOverride,
  getSkyOverride: () => skyOverride,
  sound,
  showToast,
});

/* ------------------------------------------------------------------ */
/* Cursor bubble                                                      */
/* ------------------------------------------------------------------ */
const cursor = $('.cursor');
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  const label = $('.cursor__label');
  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    cursor.classList.add('is-on');
    xTo(e.clientX);
    yTo(e.clientY);
  });
  document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    cursor.classList.toggle('is-big', !!t);
    if (t) label.textContent = t.dataset.cursor;
  });
}

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */
document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
intro();
