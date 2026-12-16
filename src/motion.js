/**
 * Studio Notebook Motion Engine — GSAP + ScrollTrigger + SplitText + Lenis.
 * Emil Kowalski tactile spring choreography on desktop fine-pointer devices;
 * crisp, fast, zero-jank native scrolling on mobile & full prefers-reduced-motion compliance.
 */

export function createMotionController({ reduce, desktopMq, finePointerMq }) {
  let lenis = null;
  let booted = false;
  let refreshTimer = null;
  let scrollTriggerRef = null;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const getLenis = () => lenis;

  const scrollTo = (target, offset = -76) => {
    const el = typeof target === 'string' ? $(target) : target;
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const refreshMotion = () => {
    if (!scrollTriggerRef) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => {
      scrollTriggerRef?.refresh();
    }, 120);
  };

  // Lightweight counter animation runs on all devices when motion is allowed
  const initMetricCounters = () => {
    if (reduce) return;
    const vals = $$('[data-count]');
    if (!vals.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          obs.unobserve(el);
          const target = parseFloat(el.dataset.count);
          const dec = parseInt(el.dataset.decimals || '0', 10);
          const suf = el.dataset.suffix || '';
          const start = performance.now();
          const dur = 950;
          const tick = (now) => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = (target * eased).toFixed(dec) + suf;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.3 },
    );
    vals.forEach((el) => obs.observe(el));
  };

  const bootDesktop = async () => {
    if (booted || reduce) return;
    booted = true;

    const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    gsap.registerPlugin(ScrollTrigger);
    scrollTriggerRef = ScrollTrigger;

    const isFine = finePointerMq.matches;

    // 1. Lenis smooth scroll ONLY on desktop fine-pointer devices
    if (isFine) {
      try {
        const { default: Lenis } = await import('lenis');
        lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.95 });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
      } catch {
        // Fallback gracefully to native scroll
      }
    }

    // 2. Hero choreographed tactile spring entrance (clearProps keeps CSS hover intact)
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    const wordmarkFrame = $('.wordmark-frame');
    if (wordmarkFrame) {
      heroTl.from(
        wordmarkFrame,
        {
          scale: 0.93,
          y: 16,
          rotate: -1.4,
          opacity: 0,
          duration: 0.58,
          ease: 'back.out(1.6)',
          clearProps: 'transform,opacity',
        },
        0.04,
      );
    }

    const notePills = $$('.hero .note-pill');
    if (notePills.length) {
      heroTl.from(
        notePills,
        {
          scale: 0.82,
          y: 12,
          opacity: 0,
          duration: 0.48,
          stagger: 0.06,
          ease: 'back.out(1.9)',
          clearProps: 'transform,opacity',
        },
        0.16,
      );
    }

    // Curved hand-drawn SVG arrows draw via strokeDashoffset
    const arrows = $$('.hero-arrow path');
    arrows.forEach((path, idx) => {
      try {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        heroTl.to(
          path,
          {
            strokeDashoffset: 0,
            duration: 0.52,
            ease: 'power2.out',
            clearProps: 'strokeDasharray,strokeDashoffset',
          },
          0.26 + idx * 0.06,
        );
      } catch {
        // Ignore SVG path errors in non-DOM envs
      }
    });

    const manifesto = $('.hero__manifesto');
    if (manifesto) {
      heroTl.from(
        manifesto,
        {
          y: 18,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.24,
      );
    }

    const medallions = $$('.hero-medallion');
    if (medallions.length) {
      heroTl.from(
        medallions,
        {
          scale: 0.72,
          rotate: (i) => (i === 0 ? -14 : 14),
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'back.out(1.8)',
          clearProps: 'transform,opacity',
        },
        0.3,
      );
    }

    // 3. Polaroids gently counter-rotate on scroll
    $$('.polaroid--left').forEach((pol) => {
      gsap.fromTo(
        pol,
        { rotate: -6, y: 18 },
        {
          rotate: -1.5,
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: pol.closest('section') || pol,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        },
      );
    });
    $$('.polaroid--right').forEach((pol) => {
      gsap.fromTo(
        pol,
        { rotate: 6, y: 22 },
        {
          rotate: 1.5,
          y: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: pol.closest('section') || pol,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        },
      );
    });

    // 4. Scalloped capability ticket stamps tactile stagger
    const tickets = $$('.ticket-stamp');
    if (tickets.length) {
      gsap.from(tickets, {
        y: 22,
        scale: 0.92,
        rotate: (i) => (i % 2 === 0 ? -3 : 3),
        opacity: 0,
        duration: 0.56,
        stagger: 0.045,
        ease: 'back.out(1.6)',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.ticket-stamps', start: 'top 86%', once: true },
      });
    }

    // 5. Lanyard Studio ID Pass — pendulum sway on scroll + pointer spring tilt
    const lanyardCard = $('.lanyard-card');
    if (lanyardCard) {
      gsap.fromTo(
        lanyardCard,
        { rotate: -4.5 },
        {
          rotate: 3.2,
          ease: 'none',
          transformOrigin: '50% -18%',
          scrollTrigger: {
            trigger: '.dossier',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        },
      );

      if (isFine) {
        const rotTo = gsap.quickTo(lanyardCard, 'rotation', { duration: 0.55, ease: 'elastic.out(1, 0.45)' });
        const xTo = gsap.quickTo(lanyardCard, 'x', { duration: 0.45, ease: 'power3.out' });
        const wrap = lanyardCard.closest('.lanyard-wrap') || lanyardCard;
        wrap.addEventListener('pointermove', (e) => {
          const r = wrap.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          rotTo(nx * 10);
          xTo(nx * 6);
        });
        wrap.addEventListener('pointerleave', () => {
          rotTo(-1.5);
          xTo(0);
        });
      }
    }

    // 6. Sticky Stacking Folder-Tab Deck — progressive scale & brightness scrub as next card slides over
    const folderCards = $$('.folder-card');
    const folderAnchors = $$('.folder-anchor');
    folderCards.forEach((card, idx) => {
      if (idx >= folderCards.length - 1) return;
      const nextAnchor = folderAnchors[idx + 1] || folderCards[idx + 1];
      if (!nextAnchor) return;

      // Progressive target depth: earlier cards recede slightly further as later cards stack over them
      const depthSteps = Math.min(3, folderCards.length - 1 - idx);
      const endAnchor = folderAnchors[Math.min(folderAnchors.length - 1, idx + depthSteps)] || nextAnchor;
      const targetScale = Number((1 - 0.032 - depthSteps * 0.008).toFixed(3)); // ~0.944 to 0.96
      const targetBrightness = Number((1 - 0.06 - depthSteps * 0.015).toFixed(3)); // ~0.895 to 0.925

      gsap.fromTo(
        card,
        { scale: 1, filter: 'brightness(1)' },
        {
          scale: targetScale,
          filter: `brightness(${targetBrightness})`,
          ease: 'none',
          transformOrigin: 'center top',
          scrollTrigger: {
            trigger: nextAnchor,
            start: 'top 92%',
            endTrigger: endAnchor,
            end: 'top 110px',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    });

    // 7. Lab Cards & Trust Tapes tactile spring stagger
    const labCards = $$('.lab-card');
    if (labCards.length) {
      gsap.from(labCards, {
        y: 28,
        opacity: 0,
        duration: 0.58,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.lab-grid', start: 'top 86%', once: true },
      });
    }

    const trustTapes = $$('.trust-tape');
    if (trustTapes.length) {
      gsap.from(trustTapes, {
        y: 16,
        scale: 0.92,
        opacity: 0,
        duration: 0.45,
        stagger: 0.05,
        ease: 'back.out(1.6)',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.trust-strip', start: 'top 88%', once: true },
      });
    }

    // 8. Playful Smiley Emblem — eyes & tilt subtly follow cursor
    const smiley = $('.smiley-badge');
    if (smiley && isFine) {
      const eyes = $$('[data-smiley-eye]', smiley);
      const tiltTo = gsap.quickTo(smiley, 'rotation', { duration: 0.5, ease: 'power3.out' });
      const eyeXs = eyes.map((e) => gsap.quickTo(e, 'x', { duration: 0.35, ease: 'power3.out' }));
      const eyeYs = eyes.map((e) => gsap.quickTo(e, 'y', { duration: 0.35, ease: 'power3.out' }));

      const contactSection = $('.contact-desk') || document;
      contactSection.addEventListener('pointermove', (e) => {
        const rect = smiley.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
        const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 220));
        tiltTo(dx * 9);
        eyeXs.forEach((fn) => fn(dx * 3.2));
        eyeYs.forEach((fn) => fn(dy * 2.6));
      });
      contactSection.addEventListener('pointerleave', () => {
        tiltTo(0);
        eyeXs.forEach((fn) => fn(0));
        eyeYs.forEach((fn) => fn(0));
      });
    }

    // 9. SplitText crisp headline reveals on desktop fine-pointer
    if (isFine) {
      try {
        const { SplitText } = await import('gsap/SplitText');
        gsap.registerPlugin(SplitText);
        $$('[data-split]').forEach((el) => {
          const split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
          gsap.from(split.lines, {
            yPercent: 105,
            duration: 0.78,
            stagger: 0.07,
            ease: 'expo.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          });
        });
      } catch {
        // Keep headlines cleanly visible if SplitText fails to load
      }
    }

    // Sync ScrollTrigger on lazy image / font load
    $$('img[loading="lazy"]').forEach((img) => {
      if (!img.complete) img.addEventListener('load', refreshMotion, { once: true });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());
    ScrollTrigger.refresh();
  };

  const init = () => {
    initMetricCounters();
    if (reduce) return;
    if (desktopMq.matches) {
      bootDesktop();
    } else {
      desktopMq.addEventListener?.('change', (e) => {
        if (e.matches) bootDesktop();
      });
    }
  };

  return { init, scrollTo, getLenis, refreshMotion };
}
