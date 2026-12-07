/**
 * Night sky: twinkling stars + drifting fireflies.
 * Defers Three.js dynamic import until the visitor scrolls near the night section.
 */
const starVert = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  uniform float uDpr;
  varying float vTw;
  void main() {
    vTw = 0.45 + 0.55 * sin(uTime * aSpeed + aPhase);
    gl_PointSize = aSize * uDpr * (0.7 + 0.3 * vTw);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const starFrag = /* glsl */ `
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float a = pow(core, 2.2) * vTw;
    gl_FragColor = vec4(vec3(0.92, 0.95, 1.0), a);
  }
`;

const flyVert = /* glsl */ `
  attribute float aPhase;
  attribute float aSize;
  uniform float uTime;
  uniform float uDpr;
  uniform float uAspect;
  varying float vBlink;
  void main() {
    vec3 p = position;
    float t = uTime * 0.25 + aPhase;
    p.x += sin(t * 1.3) * 0.12 + sin(t * 0.7 + aPhase * 2.0) * 0.06;
    p.y += cos(t * 1.1) * 0.06 + sin(t * 2.3) * 0.015;
    vBlink = smoothstep(0.2, 1.0, 0.5 + 0.5 * sin(uTime * 1.4 + aPhase * 5.0));
    gl_PointSize = aSize * uDpr * (0.6 + 0.4 * vBlink);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const flyFrag = /* glsl */ `
  varying float vBlink;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.12, 0.0, d);
    vec3 c = mix(vec3(1.0, 0.72, 0.32), vec3(1.0, 0.96, 0.75), core);
    gl_FragColor = vec4(c, (glow * glow * 0.8 + core) * vBlink);
  }
`;

async function mountNight(canvas, reduce) {
  const THREE = await import('three');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  } catch {
    canvas.remove();
    return;
  }
  const dpr = Math.min(window.devicePixelRatio, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
  camera.position.z = 1;

  const small = window.innerWidth < 768;

  const S = small ? 500 : 1100;
  const sp = new Float32Array(S * 3);
  const ss = new Float32Array(S);
  const sph = new Float32Array(S);
  const sspd = new Float32Array(S);
  for (let i = 0; i < S; i++) {
    sp[i * 3] = Math.random() * 2 - 1;
    sp[i * 3 + 1] = Math.pow(Math.random(), 0.8) * 1.1 - 0.05;
    ss[i] = Math.random() < 0.06 ? 3 + Math.random() * 3 : 1 + Math.random() * 1.8;
    sph[i] = Math.random() * 6.28;
    sspd[i] = 0.6 + Math.random() * 2.4;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('aSize', new THREE.BufferAttribute(ss, 1));
  sg.setAttribute('aPhase', new THREE.BufferAttribute(sph, 1));
  sg.setAttribute('aSpeed', new THREE.BufferAttribute(sspd, 1));
  const uniforms = { uTime: { value: 0 }, uDpr: { value: dpr }, uAspect: { value: 1 } };
  const stars = new THREE.Points(
    sg,
    new THREE.ShaderMaterial({ vertexShader: starVert, fragmentShader: starFrag, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  scene.add(stars);

  const F = small ? 22 : 46;
  const fp = new Float32Array(F * 3);
  const fph = new Float32Array(F);
  const fs = new Float32Array(F);
  for (let i = 0; i < F; i++) {
    fp[i * 3] = Math.random() * 2 - 1;
    fp[i * 3 + 1] = -0.45 - Math.random() * 0.5;
    fph[i] = Math.random() * 20;
    fs[i] = 10 + Math.random() * 16;
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(fp, 3));
  fg.setAttribute('aPhase', new THREE.BufferAttribute(fph, 1));
  fg.setAttribute('aSize', new THREE.BufferAttribute(fs, 1));
  const flies = new THREE.Points(
    fg,
    new THREE.ShaderMaterial({ vertexShader: flyVert, fragmentShader: flyFrag, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  scene.add(flies);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.left = -aspect;
    camera.right = aspect;
    camera.updateProjectionMatrix();
    stars.scale.x = aspect;
    flies.scale.x = aspect;
    uniforms.uAspect.value = aspect;
    renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  if (reduce) return;

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '120px' }).observe(canvas);
  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop(() => {
    timer.update();
    if (!visible || document.hidden) return;
    uniforms.uTime.value += Math.min(timer.getDelta(), 0.05);
    renderer.render(scene, camera);
  });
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
