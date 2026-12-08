/**
 * Iridescent dawn silk ribbons on native Canvas 2D — reproduces the exact
 * cosine-spectrum + 34% warm sunrise-cream color math from the original GLSL
 * shader, without loading Three.js (740 KB) or hurting Lighthouse scores.
 */
export async function initRibbons(canvas, { reduce = false } = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    canvas.remove();
    return null;
  }

  const isTouchOrSmall =
    window.innerWidth < 900 ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches;

  const uniforms = {
    uLift: { value: 0 },
    uReveal: { value: 1 },
  };

  const count = isTouchOrSmall ? 28 : 68;
  const strands = Array.from({ length: count }, (_, i) => {
    const aIdx = i / (count - 1);
    const aRnd = Math.sin(i * 12.9898 + 1.37) * 0.5 + 0.5;
    return {
      aIdx,
      aRnd,
      width: (isTouchOrSmall ? 0.9 : 1.05) + aRnd * 1.25,
    };
  });

  // Exact original GLSL color formula: mix(spectrum(h), vec3(1.0, 0.93, 0.86), 0.34)
  const dawnColor = (h, a) => {
    const tau = Math.PI * 2;
    const sr = 0.5 + 0.5 * Math.cos(tau * (h + 0.0));
    const sg = 0.5 + 0.5 * Math.cos(tau * (h + 0.33));
    const sb = 0.5 + 0.5 * Math.cos(tau * (h + 0.67));
    const r = Math.round((sr * 0.66 + 1.0 * 0.34) * 255);
    const g = Math.round((sg * 0.66 + 0.93 * 0.34) * 255);
    const b = Math.round((sb * 0.66 + 0.86 * 0.34) * 255);
    return `rgba(${r},${g},${b},${a.toFixed(3)})`;
  };

  let w = 0;
  let h = 0;
  let dpr = 1;
  let visible = true;
  let time = 8;
  const mouse = { x: 0.5, amp: 0, tx: 0.5, tamp: 0, timer: 0 };

  const draw = (t) => {
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const liftPx = uniforms.uLift.value * h * 0.35;
    const steps = isTouchOrSmall ? 28 : 44;

    for (let i = 0; i < strands.length; i++) {
      const s = strands[i];
      const offset = (s.aIdx - 0.5) * (h * 0.24);
      const shimmer = 0.55 + 0.45 * Math.sin(s.aIdx * 47.0 + t * 0.6);
      const alpha = (0.14 + 0.16 * shimmer) * (isTouchOrSmall ? 0.9 : 1);

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      const stops = [
        [0.0, 0],
        [0.14, alpha * 0.85],
        [0.35, alpha],
        [0.55, alpha],
        [0.76, alpha],
        [0.88, alpha * 0.8],
        [1.0, 0],
      ];
      for (let j = 0; j < stops.length; j++) {
        const [u, a] = stops[j];
        const vX = u - 0.5;
        const hue = s.aIdx * 0.88 + vX * 0.42 - t * 0.025;
        grad.addColorStop(u, dawnColor(hue, a));
      }

      ctx.beginPath();
      for (let k = 0; k <= steps; k++) {
        const u = k / steps;
        const x = -w * 0.04 + u * w * 1.08;
        const vX = u - 0.5;
        const diag = h * (0.58 - u * 0.34);
        const wave =
          Math.sin(vX * 4.2 + t * 0.21) * (h * 0.045) +
          Math.sin(vX * 8.6 - t * 0.33 + 1.3) * (h * 0.016) +
          Math.sin(vX * 14.0 + s.aRnd * 6.2831 + t * 0.7) * (h * 0.004) * (0.4 + s.aRnd);
        const pinch = 0.62 + 0.38 * Math.cos(vX * 3.0 - t * 0.14 + 0.5);
        const dx = u - mouse.x;
        const pull = mouse.amp * h * 0.045 * Math.exp(-dx * dx * 18);
        const y = diag + offset * pinch + wave - pull - liftPx;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = grad;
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

  if (reduce) {
    return { uniforms };
  }

  if (!isTouchOrSmall) {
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
  }

  // Only schedule rAF while hero is visible in viewport & tab is active
  let rafId = 0;
  let last = performance.now();
  const minFrameDt = isTouchOrSmall ? 0.041 : 0.032; // ~24fps mobile, ~30fps desktop

  const loop = (now) => {
    rafId = 0;
    if (!visible || document.hidden) return;
    rafId = requestAnimationFrame(loop);
    const dt = (now - last) / 1000;
    if (dt < minFrameDt) return;
    last = now;
    time += Math.min(dt, 0.06);
    if (!isTouchOrSmall) {
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.amp += (mouse.tamp - mouse.amp) * 0.03;
    }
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

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    syncLoop();
  }).observe(canvas);
  document.addEventListener('visibilitychange', syncLoop);
  syncLoop();

  return { uniforms };
}
