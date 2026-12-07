import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { renderAll, fillCaption, fillCase } from './render.js';
import { initRibbons } from './gl/ribbons.js';
import { initNight } from './gl/night.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

renderAll();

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
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  else el.scrollIntoView();
};

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    closeSheet();
    scrollTo(id === '#top' ? document.body : id);
  }),
);

/* ------------------------------------------------------------------ */
/* Chapter sky — the whole page is one day                             */
/* ------------------------------------------------------------------ */
const CHAPTERS = ['dawn', 'day', 'dusk', 'night'];
const sections = $$('[data-sky]');
const skyStops = sections.map((s) => s.dataset.sky.split(','));
const root = document.documentElement;
const meterFill = $('.meter__fill');
const meterNum = $('.meter__num');
const meterLabel = $('.meter__label');
const themeMeta = $('meta[name="theme-color"]');
let currentChapter = '';

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function updateSky() {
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
  if (chapter !== currentChapter) {
    currentChapter = chapter;
    document.body.dataset.chapter = chapter;
    document.body.dataset.theme = chapter === 'night' ? 'dark' : 'light';
    const n = CHAPTERS.indexOf(chapter);
    meterNum.textContent = String(n + 1).padStart(2, '0');
    meterLabel.textContent = chapter[0].toUpperCase() + chapter.slice(1);
    gsap.to(meterFill, { scaleX: (n + 1) / 4, duration: 0.8, ease: 'expo.out' });
    if (!reduce) gsap.fromTo(meterLabel, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' });
  }
  themeMeta.setAttribute('content', top);
}
// The intro animates the sky itself, so live updates start after it.
let skyLive = reduce;
const onScroll = () => skyLive && updateSky();
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);

/* ------------------------------------------------------------------ */
/* Nav: glass after the hero, hide on scroll down                     */
/* ------------------------------------------------------------------ */
const nav = $('.nav');
let lastY = 0;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > window.innerHeight * 0.8 && sheet.hidden);
    lastY = y;
  },
  { passive: true },
);

const navLinks = $$('.nav__links a');
$$('#work, #process, #about, #contact').forEach((sec) =>
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 50%',
    end: 'bottom 50%',
    refreshPriority: -1,
    onToggle: (self) => {
      const a = navLinks.find((l) => l.getAttribute('href') === `#${sec.id}`);
      if (a) a.setAttribute('aria-current', self.isActive ? 'true' : 'false');
    },
  }),
);

/* Mobile sheet */
const sheet = $('#sheet');
const menuBtn = $('.nav__menu');
function closeSheet() {
  sheet.hidden = true;
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Open menu');
}
menuBtn.addEventListener('click', () => {
  const open = sheet.hidden;
  sheet.hidden = !open;
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (open && !reduce) gsap.from(sheet.children, { y: 16, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'expo.out' });
});

/* ------------------------------------------------------------------ */
/* Hero: ribbons + the one orchestrated intro (sunrise)               */
/* ------------------------------------------------------------------ */
const ribbons = initRibbons($('.hero__ribbons'), { reduce });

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
  tl.fromTo('.hero__art img', { scale: 1.12, filter: 'brightness(0.35) saturate(0.6) hue-rotate(-12deg)' }, { scale: 1, filter: 'brightness(1) saturate(1) hue-rotate(0deg)', duration: 2.6, ease: 'power2.out' }, 0)
    .to(root, { '--sky-top': skyStops[0][0], '--sky-bot': skyStops[0][1], duration: 2.2, ease: 'power2.out' }, 0)
    .from('.hero__scrim', { opacity: 0, duration: 1.6 }, 0.4)
    .from('.line__in', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.55)
    .from('.hero__badge', { y: 14, opacity: 0, duration: 1 }, 0.5)
    .from(['.hero__lede', '.hero__actions'], { y: 18, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.95)
    .from('.nav', { y: -20, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.8)
    .from('.hero__now', { x: 24, opacity: 0, duration: 1.1 }, 1.2)
    .from('.chip', { y: 24, opacity: 0, duration: 1, stagger: 0.07 }, 1.15)
    .from('.meter', { opacity: 0, duration: 1, clearProps: 'opacity' }, 1.4);
  if (ribbons) tl.to(ribbons.uniforms.uReveal, { value: 1, duration: 3.2, ease: 'power2.inOut' }, 0.5);
}

if (!reduce) {
  // Scroll: headline lifts faster than the painting, ribbons rise and fade
  gsap.to('.hero__inner', { yPercent: -22, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__art img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  if (ribbons) {
    gsap.to(ribbons.uniforms.uLift, { value: 0.35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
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

  // Clouds part as the work section arrives (Agentix move)
  const cl = gsap.timeline({ scrollTrigger: { trigger: '.work', start: 'top 85%', end: 'top -25%', scrub: 1 } });
  cl.fromTo('.cloud--l', { xPercent: 10, yPercent: 0 }, { xPercent: -55, yPercent: -10, ease: 'none' }, 0).fromTo(
    '.cloud--r',
    { xPercent: -10 },
    { xPercent: 50, yPercent: -6, ease: 'none' },
    0,
  );

  // Arch images drift gently inside their frames
  $$('.work__item .arch img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: img.closest('.work__item'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.about .arch img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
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
/* Numbers: ticket counters                                           */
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

/* Hide chapter meter cleanly when footer enters */
ScrollTrigger.create({
  trigger: '.footer',
  start: 'top 92%',
  onToggle: (self) => gsap.to('.meter', { autoAlpha: self.isActive ? 0 : 1, duration: 0.35, overwrite: 'auto' }),
});

/* ------------------------------------------------------------------ */
/* Night                                                               */
/* ------------------------------------------------------------------ */
initNight($('.contact__sky'), { reduce });
if (!reduce) {
  gsap.from('.quote', { y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.words__list', start: 'top 85%', once: true } });
  gsap.fromTo('.contact__art img', { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

/* Contact form (demo — no backend yet) */
const form = $('.mailpill');
const note = $('.form-note');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = form.email;
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  if (!ok) {
    note.textContent = 'Enter an email like name@company.com so I can reply.';
    input.focus();
    if (!reduce) gsap.fromTo(form, { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    return;
  }
  note.textContent = 'Thanks. Your hello is on its way, expect a reply within two working days.';
  form.reset();
});

/* ------------------------------------------------------------------ */
/* Case study dialog                                                  */
/* ------------------------------------------------------------------ */
const dialog = $('.case');
document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-open]');
  if (!opener) return;
  if (!fillCase(dialog, opener.dataset.open)) return;
  dialog.showModal();
  lenis?.stop();
  if (!reduce) {
    gsap.fromTo(dialog, { y: 40, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' });
    gsap.fromTo('.case__art img', { scale: 1.15 }, { scale: 1, duration: 1.2, ease: 'expo.out' });
  }
});
$('.case__close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => lenis?.start());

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
