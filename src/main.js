import './styles/main.css';
import { renderAll, fillCaption, caseHref, person } from './render.js';
import { initNight } from './gl/night.js';
import { createSound } from './audio.js';
import { initPalette } from './palette.js';
import { initResponsiveLayout } from './responsive.js';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktopMq = window.matchMedia(
  '(min-width: 901px) and (hover: hover) and (pointer: fine), (min-width: 1051px)',
);
const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let refreshMotion = () => {};
initResponsiveLayout(() => refreshMotion());

renderAll();
const sound = createSound();

/* ------------------------------------------------------------------ */
/* Live presence (IST clock in footer) + Toast + Sound toggle         */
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

function syncSoundUI(on) {
  $$('[data-sound-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('is-on', on);
    const lbl = b.querySelector('.footer__sound-label');
    if (lbl) lbl.textContent = on ? 'Sound on' : 'Sound off';
  });
}
$$('[data-sound-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const on = sound.toggle();
    syncSoundUI(on);
    showToast(on ? 'Subtle chimes & haptics on' : 'Sound muted');
  }),
);

/* ------------------------------------------------------------------ */
/* Anchor smooth scroll (uses Lenis on desktop once loaded, native on */
/* mobile touch devices for zero main-thread overhead)                */
/* ------------------------------------------------------------------ */
let lenis = null;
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
/* Chapter sky — zero-dependency hex lerp synced cleanly to scroll    */
/* ------------------------------------------------------------------ */
const SKY_PRESETS = {
  dawn: ['#9CC7EA', '#F8D7BE', 0.6],
  day: ['#6FB2E8', '#E3F1FC', 0.6],
  dusk: ['#E7895F', '#F6C27F', 1],
  night: ['#060D26', '#16224F', 0],
};

const parseHex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lerpHex = (a, b, t) => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const c1 = parseHex(a);
  const c2 = parseHex(b);
  const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
  const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
  const bl = Math.round(c1[2] + (c2[2] - c1[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
};

const sections = $$('[data-sky]');
const skyStops = sections.map((s) => s.dataset.sky.split(','));
const root = document.documentElement;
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
    if (playChime) sound.play(chapter);
  }
  themeMeta?.setAttribute('content', topColor);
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
  const local = (mid - sec.offsetTop) / Math.max(sec.offsetHeight, 1);
  const goingDark = sec.dataset.chapter !== 'night' && next.dataset.chapter === 'night';
  const k = next === sec ? 0 : goingDark ? smooth(0.86, 1, local) : smooth(0.62, 1, local);
  const top = lerpHex(skyStops[i][0], skyStops[sections.indexOf(next)][0], k);
  const bot = lerpHex(skyStops[i][1], skyStops[sections.indexOf(next)][1], k);
  root.style.setProperty('--sky-top', top);
  root.style.setProperty('--sky-bot', bot);

  const chapter = (k > (goingDark ? 0.32 : 0.5) ? next : sec).dataset.chapter;
  root.style.setProperty('--sun', chapter === 'night' ? 0 : chapter === 'dusk' ? 1 : 0.6);
  applyChapterUI(chapter, top, true);
}

function setSkyOverride(mode) {
  skyOverride = mode;
  updateSky();
}

let skyTicking = false;
const onScrollSky = () => {
  if (skyTicking) return;
  skyTicking = true;
  requestAnimationFrame(() => {
    skyTicking = false;
    updateSky();
  });
};
window.addEventListener('scroll', onScrollSky, { passive: true });
window.addEventListener('resize', onScrollSky, { passive: true });
updateSky();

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

// Active section indicator via lightweight native IntersectionObserver
const navLinks = $$('.nav__links a, .dock__link');
const sectionObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const href = `#${entry.target.id}`;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.getAttribute('href') === href ? 'true' : 'false'));
    });
  },
  { rootMargin: '-45% 0px -45% 0px' },
);
$$('#work, #process, #about, #contact').forEach((sec) => sectionObs.observe(sec));

/* ------------------------------------------------------------------ */
/* Numbers: lightweight native IntersectionObserver counters          */
/* ------------------------------------------------------------------ */
if (!reduce) {
  const numObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        numObs.unobserve(el);
        const target = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.decimals, 10);
        const suf = el.dataset.suffix || '';
        const start = performance.now();
        const dur = 1100;
        const tick = (now) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * eased).toFixed(dec) + suf;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.35 },
  );
  $$('.ticket__value').forEach((el) => numObs.observe(el));
}

/* ------------------------------------------------------------------ */
/* Initial Work caption + post-load deferred ribbons & night sky      */
/* ------------------------------------------------------------------ */
const caption = $('.caption');
if (caption) fillCaption(caption, 0);

let ribbons = null;
let attachRibbonLift = null;
const scheduleIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 180));

const mountHeroVideo = () => {
  if (reduce || navigator.connection?.saveData) return;
  const art = $('.hero__art');
  if (!art || art.querySelector('.hero__video')) return;

  const video = document.createElement('video');
  video.className = 'hero__video';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = 'auto';
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.disablePictureInPicture = true;

  const isSmall = window.innerWidth < 900;
  if (isSmall) {
    const mp4 = document.createElement('source');
    mp4.src = './demos/hero-coding-sm.mp4?v=2';
    mp4.type = 'video/mp4';
    video.appendChild(mp4);
  } else {
    const webm = document.createElement('source');
    webm.src = './demos/hero-coding.webm?v=2';
    webm.type = 'video/webm';
    const mp4 = document.createElement('source');
    mp4.src = './demos/hero-coding.mp4?v=2';
    mp4.type = 'video/mp4';
    video.append(webm, mp4);
  }

  let heroVisible = true;
  const reveal = () => video.classList.add('is-ready');
  video.addEventListener('playing', reveal, { once: true });
  video.addEventListener('canplay', () => {
    if (heroVisible && !document.hidden) video.play().catch(() => {});
  }, { once: true });

  const syncPlay = () => {
    if (heroVisible && !document.hidden) {
      video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  };

  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    syncPlay();
  }).observe(art);
  document.addEventListener('visibilitychange', syncPlay);

  art.appendChild(video);
  video.play().catch(() => {});
};

const mountHeroMotionAfterLoad = () => {
  setTimeout(() => {
    scheduleIdle(async () => {
      mountHeroVideo();
      const canvas = $('.hero__ribbons');
      if (!canvas) return;
      const { initRibbons } = await import('./gl/ribbons.js');
      ribbons = await initRibbons(canvas, { reduce });
      if (ribbons) {
        canvas.classList.add('is-ready');
        attachRibbonLift?.(ribbons);
      }
    });
  }, 240);
};
if (document.readyState === 'complete') {
  mountHeroMotionAfterLoad();
} else {
  window.addEventListener('load', mountHeroMotionAfterLoad, { once: true });
}
initNight($('.contact__sky'), { reduce });

/* ------------------------------------------------------------------ */
/* Contact form                                                       */
/* ------------------------------------------------------------------ */
const form = $('.contact-form');
const note = $('.form-note');
form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const emailInput = form.email;
  const btn = form.querySelector('button[type="submit"]');
  const email = emailInput.value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    note.textContent = 'Please enter a valid email address so I can reply.';
    emailInput.focus();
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
        company: form.company?.value || '',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Something went wrong.');
    }
    note.textContent = data.message || 'Thanks! Got your email — I’ll get back to you soon.';
    showToast('Thanks — your email was sent!');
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
/* ⌘K Command Palette                                                 */
/* ------------------------------------------------------------------ */
initPalette({
  scrollTo,
  openCase: (id) => {
    window.location.href = caseHref(id);
  },
  setSkyOverride,
  getSkyOverride: () => skyOverride,
  sound,
  showToast,
  getLenis: () => lenis,
});

/* ------------------------------------------------------------------ */
/* Desktop Motion Bundle (lazy-loaded ONLY on desktop viewports so    */
/* mobile phones ship zero GSAP / ScrollTrigger / Lenis overhead!)    */
/* ------------------------------------------------------------------ */
let desktopBooted = false;
async function bootDesktopMotion() {
  if (desktopBooted) return;
  desktopBooted = true;

  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const isFine = finePointerMq.matches;

  let refreshTimer = null;
  refreshMotion = () => {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
      updateSky();
    }, 120);
  };

  if (!reduce && isFine) {
    import('lenis').then(({ default: Lenis }) => {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    });

    // Subtle GPU-composited hero parallax & ribbons lift
    gsap.to('.hero__inner', {
      yPercent: -22,
      opacity: 0.2,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero__art', {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    attachRibbonLift = (r) => {
      gsap.to(r.uniforms.uLift, {
        value: 0.35,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
      });
    };
    if (ribbons) attachRibbonLift(ribbons);

    // Parallax props
    $$('[data-speed]').forEach((el) => {
      const speed = parseFloat(el.dataset.speed);
      gsap.fromTo(
        el,
        { y: () => 80 * speed },
        {
          y: () => -80 * speed,
          ease: 'none',
          scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      );
    });
    const cl = gsap.timeline({ scrollTrigger: { trigger: '.work', start: 'top 85%', end: 'top -25%', scrub: 1 } });
    cl.fromTo('.cloud--l', { xPercent: 10, yPercent: 0 }, { xPercent: -55, yPercent: -10, ease: 'none' }, 0).fromTo(
      '.cloud--r',
      { xPercent: -10 },
      { xPercent: 50, yPercent: -6, ease: 'none' },
      0,
    );

    gsap.from('.ticket', { y: 36, rotate: (i) => [-3, 2, -2, 3][i], opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.tickets', start: 'top 85%', once: true } });
    gsap.from('.quote', { y: 42, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.words__list', start: 'top 85%', once: true } });
    gsap.fromTo('.contact__art img', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // SplitText section headline reveals
    import('gsap/SplitText').then(({ SplitText }) => {
      gsap.registerPlugin(SplitText);
      $$('[data-split]').forEach((el) => {
        const s = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
        gsap.from(s.lines, {
          yPercent: 105,
          duration: 1.1,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 84%', once: true },
        });
      });
    });

    // Cursor bubble
    const cursor = $('.cursor');
    if (cursor) {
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
  }

  // Work sticky caption switcher
  if (caption) {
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
  }

  // Process: full-height desktop stacking curtains
  const mm = gsap.matchMedia();
  mm.add(
    '(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference), (min-width: 1051px) and (prefers-reduced-motion: no-preference)',
    () => {
      const stage = $('.curtain-stage');
      const cards = $$('.curtain', stage);
      const copies = cards.map((c) => $('.curtain__copy', c));
      const dockX = (i) => stage.clientWidth * 0.12 * i;
      const peekX = (i) => stage.clientWidth - (cards.length - i) * (stage.clientWidth * 0.068);

      const syncClips = () => {
        const w = stage.clientWidth;
        for (let i = 0; i < cards.length - 1; i++) {
          const curX = Number(gsap.getProperty(cards[i], 'x')) || 0;
          const nextX = Number(gsap.getProperty(cards[i + 1], 'x')) || w;
          const rightClip = Math.max(0, w - Math.max(0, nextX - curX));
          cards[i].style.clipPath = `inset(0 ${rightClip.toFixed(1)}px 0 0)`;
        }
        cards[cards.length - 1].style.clipPath = 'none';
      };

      gsap.set(cards[0], { x: 0 });
      cards.slice(1).forEach((card, k) => {
        gsap.set(card, { x: peekX(k + 1) });
        gsap.set(copies[k + 1], { opacity: 0.4, y: 12 });
      });
      syncClips();

      const tl = gsap.timeline({
        onUpdate: syncClips,
        scrollTrigger: {
          trigger: '.process',
          pin: '.process__pin',
          start: 'top top',
          end: () => `+=${Math.max(2200, window.innerHeight * 2.8)}`,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onRefresh: syncClips,
          onUpdate: (self) => {
            gsap.set('.process__bar span', { scaleX: self.progress });
            syncClips();
          },
        },
      });

      cards.slice(1).forEach((card, k) => {
        const idx = k + 1;
        const at = k;
        tl.fromTo(
          card,
          { x: () => peekX(idx) },
          { x: () => dockX(idx), duration: 1, ease: 'power2.inOut' },
          at,
        );
        tl.fromTo(copies[idx], { opacity: 0.4, y: 12 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, at + 0.35);
      });

      tl.to('.process__cloud-a', { xPercent: -12, duration: 3, ease: 'none' }, 0);
      tl.to('.process__cloud-b', { xPercent: 18, yPercent: -6, duration: 3, ease: 'none' }, 0);
      tl.to('.process__tiles i', { y: -18, duration: 3, stagger: 0.08, ease: 'none' }, 0);

      const onPick = (i) => () => {
        const st = tl.scrollTrigger;
        if (!st) return;
        const target = st.start + (i / (cards.length - 1)) * (st.end - st.start);
        if (lenis) lenis.scrollTo(target, { duration: 1.05 });
        else window.scrollTo({ top: target, behavior: 'smooth' });
      };
      const handlers = cards.map((card, i) => {
        const fn = onPick(i);
        card.addEventListener('click', fn);
        return [card, fn];
      });

      return () => {
        handlers.forEach(([card, fn]) => card.removeEventListener('click', fn));
        cards.forEach((c) => {
          c.style.clipPath = '';
        });
      };
    },
  );

  // Keep ScrollTrigger synced if any lazy image or font shifts height
  $$('img[loading="lazy"]').forEach((img) => {
    if (!img.complete) img.addEventListener('load', refreshMotion, { once: true });
  });
  if (typeof ResizeObserver !== 'undefined') {
    const mainEl = $('main');
    let lastH = mainEl?.offsetHeight || 0;
    if (mainEl) {
      new ResizeObserver(() => {
        const h = mainEl.offsetHeight;
        if (Math.abs(h - lastH) > 4) {
          lastH = h;
          refreshMotion();
        }
      }).observe(mainEl);
    }
  }
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
  ScrollTrigger.refresh();
}

if (desktopMq.matches) {
  bootDesktopMotion();
} else {
  desktopMq.addEventListener?.('change', (e) => {
    if (e.matches) bootDesktopMotion();
  });
}
