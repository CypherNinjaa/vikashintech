/**
 * Night sky: twinkling stars + warm drifting fireflies on native Canvas 2D.
 * Lazy-mounts only when the visitor scrolls near the Night section, with zero
 * Three.js bundle overhead.
 */
function mountNight(canvas, reduce) {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    canvas.remove();
    return;
  }

  const isTouchOrSmall =
    window.innerWidth < 900 ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  const starCount = isTouchOrSmall ? 140 : 280;
  const flyCount = isTouchOrSmall ? 14 : 26;

  const stars = Array.from({ length: starCount }, () => ({
    x: Math.random(),
    y: Math.pow(Math.random(), 0.82) * 0.56,
    r: Math.random() < 0.08 ? 1.5 + Math.random() * 1.1 : 0.6 + Math.random() * 0.85,
    phase: Math.random() * Math.PI * 2,
    speed: 0.7 + Math.random() * 2.1,
  }));

  const flies = Array.from({ length: flyCount }, () => ({
    x: Math.random(),
    y: 0.62 + Math.random() * 0.34,
    r: 2.2 + Math.random() * 2.6,
    phase: Math.random() * 20,
  }));

  let w = 0;
  let h = 0;
  let dpr = 1;
  let visible = true;
  let time = 0;

  const draw = (t) => {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    // Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const tw = 0.42 + 0.58 * Math.sin(t * s.speed + s.phase);
      ctx.fillStyle = `rgba(235, 243, 255, ${(0.78 * tw).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fireflies
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < flies.length; i++) {
      const f = flies[i];
      const ft = t * 0.25 + f.phase;
      const fx = (f.x + Math.sin(ft * 1.3) * 0.045) * w;
      const fy = (f.y + Math.cos(ft * 1.1) * 0.025) * h;
      const blink = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.35 + f.phase * 4.2));
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.r * 3.2);
      g.addColorStop(0, `rgba(255, 245, 196, ${(0.9 * blink).toFixed(3)})`);
      g.addColorStop(0.35, `rgba(255, 190, 92, ${(0.45 * blink).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 180, 80, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(fx, fy, f.r * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(time);
  };

  new ResizeObserver(resize).observe(canvas);
  resize();

  if (reduce) return;

  let rafId = 0;
  let last = performance.now();
  const minFrameDt = isTouchOrSmall ? 0.045 : 0.033;

  const loop = (now) => {
    rafId = 0;
    if (!visible || document.hidden) return;
    rafId = requestAnimationFrame(loop);
    const dt = (now - last) / 1000;
    if (dt < minFrameDt) return;
    last = now;
    time += Math.min(dt, 0.06);
    draw(time);
  };

  const syncLoop = () => {
    if (visible && !document.hidden) {
      if (!rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      syncLoop();
    },
    { rootMargin: '120px' },
  ).observe(canvas);
  document.addEventListener('visibilitychange', syncLoop);
  syncLoop();
}

export function initNight(canvas, { reduce = false } = {}) {
  if (!canvas) return;
  let loaded = false;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || loaded) return;
      loaded = true;
      io.disconnect();
      mountNight(canvas, reduce);
    },
    { rootMargin: '450px' },
  );
  io.observe(canvas);
}
