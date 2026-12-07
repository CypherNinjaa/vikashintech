import * as THREE from 'three';

/**
 * Iridescent silk ribbons — dozens of thin strands bundled into one ribbon that
 * twists as it travels across the sky. Each strand is an instance of a long thin
 * strip; the vertex shader bends it, the fragment shader paints a pastel
 * spectrum with soft edges. Additive blending + CSS `mix-blend-mode: screen`.
 */
const vertex = /* glsl */ `
  attribute float aIdx;
  attribute float aRnd;
  uniform float uTime;
  uniform float uAspect;
  uniform float uMouseX;
  uniform float uMouseAmp;
  uniform float uLift;
  uniform float uThick;
  uniform float uReveal;
  varying float vIdx;
  varying vec2 vUv;
  varying float vY;
  varying float vX;

  float centerY(float x, float t) {
    float rise = 0.30 * x / uAspect;
    return -0.06 + rise
      + 0.15 * sin(x * 1.25 + t * 0.21)
      + 0.06 * sin(x * 2.9 - t * 0.33 + 1.3);
  }

  void main() {
    float t = uTime;
    float span = uAspect * 2.0 + 0.8;
    float x = position.x * span;
    float s = aIdx - 0.5;

    float width = 0.24 + 0.08 * sin(x * 1.05 + t * 0.17 + 2.0);
    float twist = cos(x * 0.85 - t * 0.14 + 0.5);
    float spread = 0.62 + 0.38 * twist;
    float y = centerY(x, t) + s * width * spread;

    // fibrous drift per strand
    y += 0.010 * sin(x * 5.0 + aRnd * 6.2831 + t * 0.7) * (0.4 + aRnd);
    // pointer swell
    y += uMouseAmp * 0.07 * exp(-pow((x - uMouseX) * 1.5, 2.0));
    y += uLift;

    y += position.y * uThick * (0.55 + aRnd * 1.0);

    vUv = uv;
    vIdx = aIdx;
    vX = position.x;
    vY = y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(x, y, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uAlpha;
  uniform float uHorizon;
  uniform float uReveal;
  varying float vIdx;
  varying vec2 vUv;
  varying float vY;
  varying float vX;

  vec3 spectrum(float t) {
    return 0.5 + 0.5 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  void main() {
    float edge = 1.0 - abs(vUv.y - 0.5) * 2.0;
    edge = smoothstep(0.0, 0.9, edge);
    float ends = smoothstep(0.0, 0.16, vX + 0.5) * smoothstep(0.0, 0.16, 0.5 - vX);
    // reveal sweeps in from the left
    float reveal = smoothstep(0.0, 0.2, uReveal * 1.25 - (vX + 0.5));

    float hue = vIdx * 0.88 + vX * 0.42 - uTime * 0.025;
    vec3 c = spectrum(hue);
    c = mix(c, vec3(1.0, 0.93, 0.86), 0.34);

    float horizon = smoothstep(uHorizon - 0.18, uHorizon + 0.14, vY);
    float shimmer = 0.55 + 0.45 * sin(vIdx * 47.0 + uTime * 0.6 + vX * 6.0);
    float a = edge * ends * horizon * reveal * uAlpha * (0.20 + 0.25 * shimmer);
    gl_FragColor = vec4(c, a);
  }
`;

export function initRibbons(canvas, { reduce = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.remove();
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 10);
  camera.position.z = 1;

  const small = window.innerWidth < 768;
  const N = small ? 46 : 90;
  const base = new THREE.PlaneGeometry(1, 1, small ? 180 : 320, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  geo.setAttribute('uv', base.attributes.uv);
  const idx = new Float32Array(N);
  const rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    idx[i] = i / (N - 1);
    rnd[i] = Math.random();
  }
  geo.setAttribute('aIdx', new THREE.InstancedBufferAttribute(idx, 1));
  geo.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 1));
  geo.instanceCount = N;

  const uniforms = {
    uTime: { value: 8 },
    uAspect: { value: 1 },
    uMouseX: { value: 0 },
    uMouseAmp: { value: 0 },
    uLift: { value: 0 },
    uThick: { value: 0.009 },
    uAlpha: { value: 1 },
    uHorizon: { value: -0.12 },
    uReveal: { value: reduce ? 1 : 0 },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.left = -aspect;
    camera.right = aspect;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = aspect;
    // thinner strands on tall screens
    uniforms.uThick.value = aspect < 1 ? 0.007 : 0.009;
    if (reduce) renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // pointer swell
  const mouse = { x: 0, amp: 0, tx: 0, tamp: 0 };
  window.addEventListener(
    'pointermove',
    (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 * uniforms.uAspect.value - uniforms.uAspect.value;
      mouse.tamp = 1;
      clearTimeout(mouse.t);
      mouse.t = setTimeout(() => (mouse.tamp = 0), 900);
    },
    { passive: true },
  );

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const timer = new THREE.Timer();
  timer.connect(document);
  if (reduce) {
    renderer.render(scene, camera);
  } else {
    renderer.setAnimationLoop(() => {
      timer.update();
      if (!visible || document.hidden) return;
      const dt = Math.min(timer.getDelta(), 0.05);
      uniforms.uTime.value += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.amp += (mouse.tamp - mouse.amp) * 0.03;
      uniforms.uMouseX.value = mouse.x;
      uniforms.uMouseAmp.value = mouse.amp;
      renderer.render(scene, camera);
    });
  }

  return { uniforms, renderer };
}
