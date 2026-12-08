/**
 * Lightweight zero-dependency Canvas 2D iridescent silk ribbons.
 * Preserves the diagonal dawn shimmer without importing Three.js (740 KB)
 * or locking up mobile CPUs with continuous software WebGL shaders.
 */
export async function initRibbons(canvas, { reduce = false } = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    canvas.remove();
    return null;
  }

  const isTouchOrSmall =
    reduce ||
    window.innerWidth < 900 ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  const uniforms = {
    uLift: { value: 0 },
    uReveal: { value: 1 },
  };

  const count = isTouchOrSmall ? 16 : 26;
  const strands = Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return {
      t,
      rnd: Math.sin(i * 12.9898) * 0.5 + 0.5,
      hue: 215 + t * 145,
      width: (isTouchOrSmall ? 1.1 : 1.5) + (i % 4) * 0.45,
    };
  });

  let w = 0;
  let h = 0;
  let dpr = 1;
  let visible = true;
  let time = 6;
  const mouse = { x: 0.5, amp: 0, tx: 0.5, tamp: 0, timer: 0 };

  const draw = (t) => {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const liftPx = uniforms.uLift.value * h * 0.35;
    const steps = isTouchOrSmall ? 26 : 42;

    for (let i = 0; i < strands.length; i++) {
      const s = strands[i];
      const offset = (s.t - 0.5) * (h * 0.22);
      const shimmer = 0.58 + 0.42 * Math.sin(s.t * 28 + t * 0.55);
      const alpha = (isTouchOrSmall ? 0.14 : 0.17) * shimmer;
      const hue = (s.hue - t * 6) % 360;

      ctx.beginPath();
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const x = -w * 0.08 + u * w * 1.16;
        const diag = h * (0.64 - u * 0.34);
        const wave =
          Math.sin(u * 4.2 + t * 0.28 + s.t * 1.4) * (h * 0.045) +
          Math.cos(u * 7.5 - t * 0.36 + s.rnd * 4.0) * (h * 0.015);
        const pinch = 0.62 + 0.38 * Math.cos(u * 3.1 - t * 0.18 + 0.5);
        const dx = u - mouse.x;
        const pull = mouse.amp * h * 0.045 * Math.exp(-dx * dx * 18);
        const y = diag + offset * pinch + wave - pull - liftPx;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `hsla(${hue.toFixed(0)}, 74%, 82%, ${alpha.toFixed(3)})`;
      ctx.lineWidth = s.width;
      ctx.stroke();
    }
    ctx.restore();
  };

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(window.devicePixelRatio || 1, isTouchOrSmall ? 1.25 : 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(time);
  };

  new ResizeObserver(resize).observe(canvas);
  resize();

  if (isTouchOrSmall) {
    return { uniforms };
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.tamp = 1;
      clearTimeout(mouse.timer);
      mouse.timer = setTimeout(() => (mouse.tamp = 0), 900);
    },
    { passive: true },
  );

  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  let last = performance.now();
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) {
      last = now;
      return;
    }
    // Cap gently around ~30fps so main thread stays silky and idle
    const dt = (now - last) / 1000;
    if (dt < 0.032) return;
    last = now;
    time += Math.min(dt, 0.06);
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.amp += (mouse.tamp - mouse.amp) * 0.04;
    draw(time);
  };
  requestAnimationFrame(loop);

  return { uniforms };
}
