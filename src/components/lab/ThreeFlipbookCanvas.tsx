"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { BookOpen, Cpu, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { prefersReducedMotion, type ThemeMode } from "@/lib/motion";

type FallbackReason =
  | "reduced-motion"
  | "webgl-unavailable"
  | "narrow-viewport"
  | null;

type LoopState = "active" | "paused" | "static";

interface SheetSpec {
  index: number;
  code: string;
  title: string;
  subtitle: string;
}

const SHEETS: readonly SheetSpec[] = [
  {
    index: 0,
    code: "01 / 04",
    title: "Study OS · Local-First Dual Store",
    subtitle: "IndexedDB hot cache mirrored to File System Access JSON",
  },
  {
    index: 1,
    code: "02 / 04",
    title: "Ambry · Zero-Server TDLib Vault",
    subtitle: "Per-file AES-256-GCM encryption + 127.0.0.1 HTTP Range proxy",
  },
  {
    index: 2,
    code: "03 / 04",
    title: "Study OS · 24h Time Budget Matrix",
    subtitle: "Deterministic Zustand atomic slices · 37 Vitest suites",
  },
  {
    index: 3,
    code: "04 / 04",
    title: "GLSL · Isometric Cylindrical Curl",
    subtitle: "PlaneGeometry(3.2, 2.2, 40, 28) · Analytical surface normals",
  },
];

const PLANE_WIDTH = 3.2;
const PLANE_HEIGHT = 2.2;
const SEGMENTS_X = 40;
const SEGMENTS_Y = 28;
const VERTEX_COUNT = (SEGMENTS_X + 1) * (SEGMENTS_Y + 1); // 1,189
const TRIANGLE_COUNT = SEGMENTS_X * SEGMENTS_Y * 2; // 2,240

interface ShaderPalette {
  paper: string;
  back: string;
  grid: string;
  ink: string;
  accent: string;
  shadow: string;
}

const THEME_PALETTES: Record<ThemeMode, ShaderPalette> = {
  light: {
    paper: "#FFFFFF",
    back: "#EFF1F5",
    grid: "#D7DFEA",
    ink: "#161C26",
    accent: "#0055D4",
    shadow: "#C7D0DF",
  },
  dark: {
    paper: "#181C24",
    back: "#11151C",
    grid: "#262E3C",
    ink: "#DCE4F2",
    accent: "#6EA1FF",
    shadow: "#080A0D",
  },
  blue: {
    paper: "#F7FAFD",
    back: "#E3ECF5",
    grid: "#C5D7E8",
    ink: "#142B42",
    accent: "#1E4E8C",
    shadow: "#AFC6DB",
  },
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uCurl;
  uniform float uHoverCurl;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vCrease;
  varying float vLift;

  const float PI = 3.14159265359;

  vec3 deformSheet(vec3 p, vec2 uvCoord, out float creaseAmt) {
    vec3 pos = p;

    // Gentle tactile breathing along outer right edge when flat
    float edgeWeight = smoothstep(0.25, 1.0, uvCoord.x);
    float breath = sin(uTime * 1.15 + uvCoord.x * 2.2) * 0.012 * edgeWeight * (1.0 - uCurl);
    pos.z += breath;

    // Effective curl merges user turn animation with subtle hover dog-ear lift
    float effectiveCurl = clamp(uCurl + uHoverCurl * (1.0 - uCurl) * 0.19, 0.0, 1.0);

    // Diagonal axis curling from bottom-right corner across the sheet
    vec2 axisDir = normalize(vec2(0.955, -0.296));
    float foldOffset = mix(1.94, -1.88, effectiveCurl);
    float radius = mix(0.32, 0.42, sin(effectiveCurl * PI));

    float dist = dot(pos.xy, axisDir) - foldOffset;
    creaseAmt = 0.0;

    if (dist > 0.0) {
      float alpha = dist / radius;
      if (alpha < PI) {
        float arc = radius * sin(alpha);
        float zLift = radius * (1.0 - cos(alpha));
        pos.xy = pos.xy + axisDir * (arc - dist);
        pos.z += zLift;
        creaseAmt = sin(alpha);
      } else {
        float overDist = dist - PI * radius;
        pos.xy = pos.xy + axisDir * (-dist - overDist);
        pos.z += 2.0 * radius + 0.004 * overDist;
        creaseAmt = 0.12;
      }
    }

    // Subtle tactile pointer warp near the fore-edge
    float pointerFlex = (uPointer.y * 0.055 - uPointer.x * 0.045) * edgeWeight * (1.0 - uCurl);
    pos.z += pointerFlex;

    return pos;
  }

  void main() {
    vUv = uv;
    float crease = 0.0;
    vec3 displaced = deformSheet(position, uv, crease);

    // Analytical finite-difference normal in local object space
    float epsX = 3.2 / 40.0;
    float epsY = 2.2 / 28.0;
    float dummy = 0.0;
    vec3 dX = deformSheet(position + vec3(epsX, 0.0, 0.0), uv + vec2(1.0 / 40.0, 0.0), dummy) - displaced;
    vec3 dY = deformSheet(position + vec3(0.0, epsY, 0.0), uv + vec2(0.0, 1.0 / 28.0), dummy) - displaced;
    vec3 objNormal = normalize(cross(dX, dY));

    vNormalView = normalize(normalMatrix * objNormal);
    vCrease = crease;
    vLift = clamp(displaced.z, 0.0, 1.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uPaperColor;
  uniform vec3 uBackColor;
  uniform vec3 uGridColor;
  uniform vec3 uInkColor;
  uniform vec3 uAccentColor;
  uniform vec3 uShadowColor;
  uniform float uPageIndex;
  uniform float uCastShadow;
  uniform float uShadowCurl;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vCrease;
  varying float vLift;

  float rectOutline(vec2 uv, vec2 bMin, vec2 bMax, float thickness) {
    vec2 dMin = abs(uv - bMin);
    vec2 dMax = abs(uv - bMax);
    float inX = step(bMin.x, uv.x) * step(uv.x, bMax.x);
    float inY = step(bMin.y, uv.y) * step(uv.y, bMax.y);
    float hEdges = (1.0 - smoothstep(thickness * 0.5, thickness * 1.5, min(dMin.y, dMax.y))) * inX;
    float vEdges = (1.0 - smoothstep(thickness * 0.5, thickness * 1.5, min(dMin.x, dMax.x))) * inY;
    return clamp(max(hEdges, vEdges), 0.0, 1.0);
  }

  float rectFill(vec2 uv, vec2 bMin, vec2 bMax) {
    vec2 s = step(bMin, uv) * step(uv, bMax);
    return s.x * s.y;
  }

  void main() {
    vec2 fw = fwidth(vUv);
    float px = max(fw.x, fw.y);

    // Fine and major blueprint grid antialiased with fwidth
    vec2 minorCoord = vUv * vec2(24.0, 16.0);
    vec2 minorDist = abs(fract(minorCoord - 0.5) - 0.5) / max(fwidth(minorCoord), vec2(0.0001));
    float minorGrid = 1.0 - clamp(min(minorDist.x, minorDist.y), 0.0, 1.0);

    vec2 majorCoord = vUv * vec2(6.0, 4.0);
    vec2 majorDist = abs(fract(majorCoord - 0.5) - 0.5) / max(fwidth(majorCoord), vec2(0.0001));
    float majorGrid = 1.0 - clamp(min(majorDist.x, majorDist.y), 0.0, 1.0);

    // Architectural sheet frame and spine margin
    float outerBorder = rectOutline(vUv, vec2(0.045, 0.065), vec2(0.955, 0.935), max(0.0022, px * 1.2));
    float headerRule = (1.0 - smoothstep(0.001, max(0.0025, px * 1.4), abs(vUv.y - 0.84)))
      * step(0.08, vUv.x) * step(vUv.x, 0.92);
    float footerRule = (1.0 - smoothstep(0.001, max(0.0025, px * 1.4), abs(vUv.y - 0.14)))
      * step(0.08, vUv.x) * step(vUv.x, 0.92);

    // Spine gutter binding fold on left edge
    float spineAO = 1.0 - 0.24 * (1.0 - smoothstep(0.0, 0.085, vUv.x));

    // Header badge & metadata lines
    float accentPill = rectFill(vUv, vec2(0.085, 0.868), vec2(0.165, 0.90));
    float titleBar = rectFill(vUv, vec2(0.185, 0.878), vec2(0.56, 0.892));
    float rightTick = rectFill(vUv, vec2(0.79, 0.878), vec2(0.915, 0.890));

    // Page-specific procedural technical blueprint motifs
    float inkShape = 0.0;
    float accentShape = 0.0;

    if (uPageIndex < 0.5) {
      // Sheet 0: Study OS dual-persistence architecture
      inkShape += rectOutline(vUv, vec2(0.09, 0.50), vec2(0.44, 0.77), max(0.0025, px * 1.3));
      inkShape += rectOutline(vUv, vec2(0.09, 0.21), vec2(0.44, 0.43), max(0.0025, px * 1.3));
      accentShape += rectFill(vUv, vec2(0.115, 0.70), vec2(0.28, 0.725));
      accentShape += rectFill(vUv, vec2(0.115, 0.365), vec2(0.32, 0.388));
      // Connector shaft
      accentShape += rectFill(vUv, vec2(0.262, 0.43), vec2(0.268, 0.50));
      // Right column structured study-notes typography bars
      for (int i = 0; i < 6; i++) {
        float y = 0.73 - float(i) * 0.085;
        float w = 0.89 - mod(float(i) * 0.07, 0.18);
        inkShape += rectFill(vUv, vec2(0.51, y), vec2(w, y + 0.015)) * 0.75;
        inkShape += rectFill(vUv, vec2(0.51, y - 0.026), vec2(w - 0.08, y - 0.016)) * 0.35;
      }
    } else if (uPageIndex < 1.5) {
      // Sheet 1: Ambry 5-node TDLib zero-server pipeline
      for (int i = 0; i < 5; i++) {
        float x0 = 0.09 + float(i) * 0.168;
        inkShape += rectOutline(vUv, vec2(x0, 0.44), vec2(x0 + 0.132, 0.68), max(0.0025, px * 1.3));
        accentShape += rectFill(vUv, vec2(x0 + 0.018, 0.62), vec2(x0 + 0.065, 0.642));
        if (i < 4) {
          accentShape += rectFill(vUv, vec2(x0 + 0.132, 0.556), vec2(x0 + 0.168, 0.564));
        }
      }
      // Lower telemetry waveform bars
      for (int j = 0; j < 12; j++) {
        float bx = 0.09 + float(j) * 0.068;
        float bh = 0.05 + 0.11 * abs(sin(float(j) * 1.15 + 0.4));
        inkShape += rectFill(vUv, vec2(bx, 0.21), vec2(bx + 0.044, 0.21 + bh)) * 0.65;
      }
    } else if (uPageIndex < 2.5) {
      // Sheet 2: Study OS 24-hour time budget radial dial & bars
      vec2 center = vec2(0.28, 0.49);
      vec2 aspectUv = vec2((vUv.x - center.x) * (3.2 / 2.2), vUv.y - center.y);
      float r = length(aspectUv);
      float outerRing = 1.0 - smoothstep(0.003, max(0.008, px * 2.0), abs(r - 0.22));
      float innerRing = 1.0 - smoothstep(0.002, max(0.006, px * 1.6), abs(r - 0.145));
      float activeArc = outerRing * step(-0.3, aspectUv.y);
      inkShape += (outerRing * 0.55 + innerRing * 0.45);
      accentShape += activeArc;
      // Right duration bars
      for (int k = 0; k < 5; k++) {
        float by = 0.69 - float(k) * 0.105;
        float fillW = 0.54 + (0.34 - float(k) * 0.048);
        inkShape += rectOutline(vUv, vec2(0.54, by), vec2(0.90, by + 0.048), max(0.002, px * 1.2)) * 0.7;
        accentShape += rectFill(vUv, vec2(0.545, by + 0.008), vec2(fillW, by + 0.040)) * 0.85;
      }
    } else {
      // Sheet 3: Cylindrical page-curl parametric curve schematic
      float curveX = (vUv.x - 0.10) / 0.80;
      float inCurve = step(0.0, curveX) * step(curveX, 1.0);
      float curveY = 0.30 + 0.36 * sin(curveX * 3.14159265) * (0.45 + 0.55 * curveX);
      float curveLine = (1.0 - smoothstep(0.002, max(0.007, px * 2.2), abs(vUv.y - curveY))) * inCurve;
      accentShape += curveLine;
      // Normal projection ticks
      for (int m = 1; m < 8; m++) {
        float tx = 0.10 + float(m) * 0.10;
        float ty = 0.30 + 0.36 * sin((float(m) / 8.0) * 3.14159265) * (0.45 + 0.55 * (float(m) / 8.0));
        inkShape += rectFill(vUv, vec2(tx - 0.003, 0.24), vec2(tx + 0.003, ty)) * 0.45;
      }
      inkShape += rectOutline(vUv, vec2(0.10, 0.24), vec2(0.90, 0.74), max(0.0022, px * 1.2)) * 0.65;
    }

    // Corner registration crosshairs
    vec2 cPos = abs(vUv - 0.5);
    float cornerCross =
      (1.0 - smoothstep(0.001, max(0.0025, px * 1.4), abs(cPos.x - 0.44))) * step(0.40, cPos.y) * step(cPos.y, 0.445) +
      (1.0 - smoothstep(0.001, max(0.0025, px * 1.4), abs(cPos.y - 0.42))) * step(0.415, cPos.x) * step(cPos.x, 0.455);

    vec3 baseColor;
    if (gl_FrontFacing) {
      baseColor = uPaperColor;
      baseColor = mix(baseColor, uGridColor, minorGrid * 0.34);
      baseColor = mix(baseColor, uGridColor, majorGrid * 0.58);
      baseColor = mix(baseColor, uInkColor, clamp(outerBorder * 0.42 + headerRule * 0.45 + footerRule * 0.35, 0.0, 0.75));
      baseColor = mix(baseColor, uInkColor, clamp(titleBar * 0.72 + rightTick * 0.38 + inkShape * 0.68, 0.0, 0.85));
      baseColor = mix(baseColor, uAccentColor, clamp(accentPill + accentShape + cornerCross * 0.85, 0.0, 1.0));
    } else {
      // Softly muted verso back face with subtle paper bleed-through
      baseColor = uBackColor;
      baseColor = mix(baseColor, uGridColor, majorGrid * 0.26);
      baseColor = mix(baseColor, uInkColor, outerBorder * 0.22);
    }

    // Studio directional shading from displaced surface normal
    vec3 N = normalize(vNormalView);
    if (!gl_FrontFacing) N = -N;

    vec3 lightDir = normalize(vec3(0.42, 0.58, 0.86));
    float diff = clamp(dot(N, lightDir), 0.0, 1.0);
    float lightTerm = 0.78 + 0.26 * diff;

    // Specular paper sheen along the cylindrical roll crest
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(N, halfDir), 0.0), 28.0) * 0.14 * (0.35 + vCrease);

    // Subtle crease shadow under curl fold
    float creaseShadow = 1.0 - vCrease * 0.10;
    vec3 lit = baseColor * lightTerm * spineAO * creaseShadow + vec3(spec);

    // Cast shadow onto underlying backing sheet when top sheet curls
    if (uCastShadow > 0.5 && uShadowCurl > 0.01) {
      vec2 axisDir = normalize(vec2(0.955, -0.296));
      vec2 localPos = (vUv - 0.5) * vec2(3.2, 2.2);
      float foldOffset = mix(1.94, -1.88, uShadowCurl);
      float distFromFold = dot(localPos, axisDir) - foldOffset;
      float shadowBand = smoothstep(-0.55, 0.18, distFromFold) * (1.0 - smoothstep(0.18, 0.85, distFromFold));
      float shadowStrength = shadowBand * sin(uShadowCurl * 3.14159265) * 0.34;
      lit = mix(lit, uShadowColor, shadowStrength);
    }

    // Soft hairline edge vignette along sheet rim
    float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    float rimLine = 1.0 - smoothstep(0.0, max(0.004, px * 1.8), edgeDist);
    lit = mix(lit, uGridColor, rimLine * 0.45);

    gl_FragColor = vec4(lit, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function readDocumentTheme(): ThemeMode {
  if (typeof document === "undefined") return "light";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "blue" || attr === "light") return attr;
  return "light";
}

let cachedWebGLSupport: boolean | null = null;

function detectWebGLSupport(): boolean {
  if (typeof document === "undefined") return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      cachedWebGLSupport = false;
      return false;
    }
    const loseExt = gl.getExtension("WEBGL_lose_context");
    if (loseExt) loseExt.loseContext();
    cachedWebGLSupport = true;
    return true;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

interface EnvState {
  mounted: boolean;
  hasWebGL: boolean;
  reducedMotion: boolean;
  isNarrow: boolean;
  cappedDpr: number;
}

const SERVER_ENV: EnvState = {
  mounted: false,
  hasWebGL: false,
  reducedMotion: false,
  isNarrow: false,
  cappedDpr: 1,
};

let lastClientEnv: EnvState | null = null;

function getClientEnvSnapshot(): EnvState {
  const hasWebGL = detectWebGLSupport();
  const reducedMotion = prefersReducedMotion();
  const isNarrow = window.innerWidth < 640;
  const cappedDpr = Math.min(window.devicePixelRatio || 1, 1.5);

  if (
    lastClientEnv &&
    lastClientEnv.hasWebGL === hasWebGL &&
    lastClientEnv.reducedMotion === reducedMotion &&
    lastClientEnv.isNarrow === isNarrow &&
    lastClientEnv.cappedDpr === cappedDpr
  ) {
    return lastClientEnv;
  }

  lastClientEnv = {
    mounted: true,
    hasWebGL,
    reducedMotion,
    isNarrow,
    cappedDpr,
  };
  return lastClientEnv;
}

function getServerEnvSnapshot(): EnvState {
  return SERVER_ENV;
}

function subscribeEnv(onStoreChange: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  window.addEventListener("resize", onStoreChange, { passive: true });
  return () => {
    media.removeEventListener("change", onStoreChange);
    window.removeEventListener("resize", onStoreChange);
  };
}

export function ThreeFlipbookCanvas() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const env = useSyncExternalStore(
    subscribeEnv,
    getClientEnvSnapshot,
    getServerEnvSnapshot,
  );

  const [runtimeWebglFailed, setRuntimeWebglFailed] = useState<boolean>(false);
  const [userForced3D, setUserForced3D] = useState<boolean>(false);
  const [sheetIndex, setSheetIndex] = useState<number>(0);
  const [fps, setFps] = useState<number>(0);
  const [isLoopPaused, setIsLoopPaused] = useState<boolean>(false);

  const fallbackReason: FallbackReason = !env.mounted
    ? null
    : !env.hasWebGL || runtimeWebglFailed
      ? "webgl-unavailable"
      : env.reducedMotion && !userForced3D
        ? "reduced-motion"
        : env.isNarrow && !userForced3D
          ? "narrow-viewport"
          : null;

  const webglReady = env.mounted && fallbackReason === null;
  const dprValue = env.cappedDpr;
  const loopState: LoopState = !webglReady
    ? "static"
    : isLoopPaused
      ? "paused"
      : "active";

  // Mutable animation controller refs (zero React re-renders inside RAF!)
  const targetPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hoverTargetRef = useRef<number>(0);
  const curlStateRef = useRef<{
    turning: boolean;
    progress: number;
    pageIndex: number;
  }>({
    turning: false,
    progress: 0,
    pageIndex: 0,
  });
  const resetSignalRef = useRef<boolean>(false);

  // Pure Three.js lifecycle with full observer, theme sync, and GPU disposal
  useEffect(() => {
    if (!webglReady) return;
    const host = canvasHostRef.current;
    const stage = stageRef.current;
    if (!host || !stage) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setRuntimeWebglFailed(true));
      return;
    }

    const cappedDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(cappedDpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0x000000, 0);

    const initialWidth = Math.max(host.clientWidth, 320);
    const initialHeight = Math.max(host.clientHeight, 340);
    renderer.setSize(initialWidth, initialHeight, false);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.setAttribute(
      "aria-label",
      "Interactive Three.js 3D shader blueprint page-curl canvas",
    );
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      initialWidth / initialHeight,
      0.1,
      50,
    );
    camera.position.set(0, 0.14, 4.7);
    camera.lookAt(0, 0, 0);

    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    const initialTheme = readDocumentTheme();
    const initialPalette = THEME_PALETTES[initialTheme];

    const topUniforms = {
      uTime: { value: 0 },
      uCurl: { value: 0 },
      uHoverCurl: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPageIndex: { value: curlStateRef.current.pageIndex },
      uPaperColor: { value: new THREE.Color(initialPalette.paper) },
      uBackColor: { value: new THREE.Color(initialPalette.back) },
      uGridColor: { value: new THREE.Color(initialPalette.grid) },
      uInkColor: { value: new THREE.Color(initialPalette.ink) },
      uAccentColor: { value: new THREE.Color(initialPalette.accent) },
      uShadowColor: { value: new THREE.Color(initialPalette.shadow) },
      uCastShadow: { value: 0.0 },
      uShadowCurl: { value: 0.0 },
    };

    const backingUniforms = {
      uTime: { value: 0 },
      uCurl: { value: 0 },
      uHoverCurl: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPageIndex: { value: (curlStateRef.current.pageIndex + 1) % SHEETS.length },
      uPaperColor: { value: new THREE.Color(initialPalette.paper) },
      uBackColor: { value: new THREE.Color(initialPalette.back) },
      uGridColor: { value: new THREE.Color(initialPalette.grid) },
      uInkColor: { value: new THREE.Color(initialPalette.ink) },
      uAccentColor: { value: new THREE.Color(initialPalette.accent) },
      uShadowColor: { value: new THREE.Color(initialPalette.shadow) },
      uCastShadow: { value: 1.0 },
      uShadowCurl: { value: 0.0 },
    };

    const topGeometry = new THREE.PlaneGeometry(
      PLANE_WIDTH,
      PLANE_HEIGHT,
      SEGMENTS_X,
      SEGMENTS_Y,
    );
    const topMaterial = new THREE.ShaderMaterial({
      uniforms: topUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: THREE.DoubleSide,
    });
    const topMesh = new THREE.Mesh(topGeometry, topMaterial);
    // Displaced vertices in shader do not update CPU bounding sphere
    topMesh.frustumCulled = false;
    bookGroup.add(topMesh);

    const backingGeometry = new THREE.PlaneGeometry(
      PLANE_WIDTH,
      PLANE_HEIGHT,
      1,
      1,
    );
    const backingMaterial = new THREE.ShaderMaterial({
      uniforms: backingUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      side: THREE.FrontSide,
    });
    const backingMesh = new THREE.Mesh(backingGeometry, backingMaterial);
    backingMesh.position.set(0, 0, -0.032);
    backingMesh.matrixAutoUpdate = false;
    backingMesh.updateMatrix();
    bookGroup.add(backingMesh);

    // Sync shader colors in place (zero per-theme allocations)
    const applyPalette = (mode: ThemeMode) => {
      const p = THEME_PALETTES[mode];
      for (const u of [topUniforms, backingUniforms]) {
        u.uPaperColor.value.set(p.paper);
        u.uBackColor.value.set(p.back);
        u.uGridColor.value.set(p.grid);
        u.uInkColor.value.set(p.ink);
        u.uAccentColor.value.set(p.accent);
        u.uShadowColor.value.set(p.shadow);
      }
      renderer.render(scene, camera);
    };

    const handleThemeEvent = () => {
      applyPalette(readDocumentTheme());
    };

    window.addEventListener("vikash:theme-changed", handleThemeEvent);
    window.addEventListener("vikashintech:theme-change", handleThemeEvent);

    const themeMutationObserver = new MutationObserver(() => {
      applyPalette(readDocumentTheme());
    });
    themeMutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Pointer interaction on the canvas stage
    const handlePointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetPointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      hoverTargetRef.current = 1;
    };

    const handlePointerLeave = () => {
      targetPointerRef.current.x = 0;
      targetPointerRef.current.y = 0;
      hoverTargetRef.current = 0;
    };

    host.addEventListener("pointermove", handlePointerMove, { passive: true });
    host.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    // ResizeObserver keeps canvas crisp on container resize
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const width = Math.max(Math.floor(entry.contentRect.width), 240);
      const height = Math.max(Math.floor(entry.contentRect.height), 280);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Gently pull back camera on narrower containers so full 3.2-unit sheet fits cleanly
      camera.position.z = width < 520 ? 5.6 : 4.7;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
    resizeObserver.observe(host);

    // Pre-allocated loop state (zero GC allocations inside animate)
    let rafId: number | null = null;
    let isVisible = true;
    let isTabVisible = document.visibilityState !== "hidden";
    let elapsedTime = 0;
    let lastFrameTs = performance.now();
    let fpsAccum = 0;
    let fpsFrames = 0;
    let smoothHover = 0;
    let rotX = -0.1;
    let rotY = 0.08;

    const tick = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = null;
        return;
      }

      const rawDt = (now - lastFrameTs) / 1000;
      lastFrameTs = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      elapsedTime += dt;

      // Update throttled FPS readout ~every 450ms
      fpsAccum += rawDt;
      fpsFrames += 1;
      if (fpsAccum >= 0.45) {
        const avgFps = Math.round(fpsFrames / fpsAccum);
        setFps(Math.min(240, Math.max(1, avgFps)));
        fpsAccum = 0;
        fpsFrames = 0;
      }

      if (resetSignalRef.current) {
        targetPointerRef.current.x = 0;
        targetPointerRef.current.y = 0;
        hoverTargetRef.current = 0;
        curlStateRef.current.turning = false;
        curlStateRef.current.progress = 0;
        resetSignalRef.current = false;
      }

      const lerpAlpha = 1 - Math.exp(-7.5 * dt);
      topUniforms.uPointer.value.x +=
        (targetPointerRef.current.x - topUniforms.uPointer.value.x) * lerpAlpha;
      topUniforms.uPointer.value.y +=
        (targetPointerRef.current.y - topUniforms.uPointer.value.y) * lerpAlpha;

      smoothHover += (hoverTargetRef.current - smoothHover) * lerpAlpha;
      topUniforms.uHoverCurl.value = smoothHover;

      // Advance active page-turn curl animation
      const curlState = curlStateRef.current;
      if (curlState.turning) {
        curlState.progress += dt / 0.82;
        if (curlState.progress >= 1) {
          curlState.turning = false;
          curlState.progress = 0;
          curlState.pageIndex = (curlState.pageIndex + 1) % SHEETS.length;
          topUniforms.uPageIndex.value = curlState.pageIndex;
          backingUniforms.uPageIndex.value =
            (curlState.pageIndex + 1) % SHEETS.length;
          setSheetIndex(curlState.pageIndex);
        }
      }

      // Cubic ease-in-out on curl uniform
      const t = curlState.progress;
      const easedCurl =
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      topUniforms.uTime.value = elapsedTime;
      topUniforms.uCurl.value = easedCurl;
      backingUniforms.uShadowCurl.value = easedCurl;

      // Smooth pointer-reactive 3D inspection tilt
      const targetRotY = topUniforms.uPointer.value.x * 0.24 + 0.06;
      const targetRotX = -topUniforms.uPointer.value.y * 0.18 - 0.1;
      rotX += (targetRotX - rotX) * lerpAlpha;
      rotY += (targetRotY - rotY) * lerpAlpha;
      bookGroup.rotation.set(rotX, rotY, 0);

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = (notifyState: boolean) => {
      if (rafId !== null || !isVisible || !isTabVisible) return;
      lastFrameTs = performance.now();
      if (notifyState) {
        setIsLoopPaused(false);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setIsLoopPaused(true);
    };

    // IntersectionObserver pauses RAF loop whenever off-screen
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible && isTabVisible) {
          startLoop(true);
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(stage);

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isVisible && isTabVisible) {
        startLoop(true);
      } else {
        stopLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Initial render & loop start
    renderer.render(scene, camera);
    startLoop(false);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }

      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      themeMutationObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("vikash:theme-changed", handleThemeEvent);
      window.removeEventListener("vikashintech:theme-change", handleThemeEvent);
      host.removeEventListener("pointermove", handlePointerMove);
      host.removeEventListener("pointerleave", handlePointerLeave);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            for (const m of obj.material) {
              m.dispose();
            }
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });
      scene.clear();

      renderer.dispose();
      try {
        renderer.forceContextLoss();
      } catch {
        // Ignore if context already lost
      }

      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [webglReady]);

  const handleTurnPage = useCallback(() => {
    if (!webglReady) {
      setSheetIndex((prev) => (prev + 1) % SHEETS.length);
      return;
    }
    if (!curlStateRef.current.turning) {
      curlStateRef.current.turning = true;
      curlStateRef.current.progress = 0;
    }
  }, [webglReady]);

  const handleResetAngle = useCallback(() => {
    resetSignalRef.current = true;
    targetPointerRef.current.x = 0;
    targetPointerRef.current.y = 0;
    hoverTargetRef.current = 0;
  }, []);

  const activeSheet = SHEETS[sheetIndex] ?? SHEETS[0];

  return (
    <div ref={stageRef} className="w-full">
      {/* Top Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleTurnPage}
            className="inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent-solid)] px-3.5 py-2 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Turn page
          </button>

          <button
            type="button"
            onClick={handleResetAngle}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset angle
          </button>

          {!webglReady && fallbackReason !== "webgl-unavailable" && (
            <button
              type="button"
              onClick={() => setUserForced3D(true)}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--accent)] bg-[var(--accent-soft)] px-3.5 py-2 text-sm font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent-solid)] hover:text-[var(--accent-foreground)] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Enable 3D canvas
            </button>
          )}
        </div>

        <div className="type-mono-telemetry flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
          <span>Sheet {activeSheet.code}</span>
          <span className="text-[var(--border-strong)]" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline text-[var(--text-muted)]">
            {webglReady
              ? "Move pointer across sheet to inspect curl"
              : "Static architectural preview"}
          </span>
        </div>
      </div>

      {/* 3D Shader Stage or Crisp Static Blueprint Fallback */}
      <div className="relative h-[360px] w-full overflow-hidden bg-[var(--bg-surface-subtle)] sm:h-[400px]">
        {webglReady ? (
          <div
            ref={canvasHostRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
        ) : (
          <StaticBlueprintFallback
            sheet={activeSheet}
            reason={fallbackReason}
            onEnable3D={
              fallbackReason !== "webgl-unavailable"
                ? () => setUserForced3D(true)
                : undefined
            }
          />
        )}

        {/* Active Sheet Caption Overlay (non-blocking, crisp hairline plate) */}
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 sm:left-6 sm:right-6">
          <div className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/92 px-2.5 py-1 backdrop-blur-xs">
            <span className="text-xs font-medium text-[var(--text-primary)]">
              {activeSheet.title}
            </span>
            <span className="type-mono-telemetry ml-2 hidden text-[11px] text-[var(--text-muted)] md:inline">
              {activeSheet.subtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Live Tabular Shader Telemetry Strip */}
      <div className="grid grid-cols-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:grid-cols-4">
        <div className="border-r border-b border-[var(--border-subtle)] px-5 py-3.5 lg:border-b-0 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Frame rate</p>
          <p className="type-mono-telemetry mt-1 text-[0.9rem] font-medium text-[var(--text-primary)]">
            {loopState === "active"
              ? `${fps > 0 ? fps : 60} FPS`
              : loopState === "paused"
                ? "0 FPS (paused)"
                : "Static SVG"}
          </p>
        </div>

        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5 lg:border-r lg:border-b-0 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Subdivided mesh</p>
          <p className="type-mono-telemetry mt-1 text-[0.9rem] font-medium text-[var(--text-primary)]">
            {VERTEX_COUNT.toLocaleString()} verts{" "}
            <span className="text-[var(--text-muted)]">
              ({TRIANGLE_COUNT.toLocaleString()} tris)
            </span>
          </p>
        </div>

        <div className="border-r border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Pixel ratio cap</p>
          <p className="type-mono-telemetry mt-1 text-[0.9rem] font-medium text-[var(--text-primary)]">
            {webglReady ? `${dprValue.toFixed(2)}× (max 1.5×)` : "N/A"}
          </p>
        </div>

        <div className="px-5 py-3.5 sm:px-6">
          <p className="text-xs text-[var(--text-muted)]">Render loop</p>
          <p className="type-mono-telemetry mt-1 inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-[var(--text-primary)]">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                loopState === "active"
                  ? "bg-[var(--status-live)]"
                  : loopState === "paused"
                    ? "bg-[var(--accent)]"
                    : "bg-[var(--text-muted)]",
              )}
              aria-hidden="true"
            />
            {loopState === "active"
              ? "Active (visible)"
              : loopState === "paused"
                ? "Paused (off-screen)"
                : "Static fallback"}
          </p>
        </div>
      </div>
    </div>
  );
}

function StaticBlueprintFallback({
  sheet,
  reason,
  onEnable3D,
}: {
  sheet: SheetSpec;
  reason: FallbackReason;
  onEnable3D?: () => void;
}) {
  const reasonLabel =
    reason === "reduced-motion"
      ? "Paused for prefers-reduced-motion"
      : reason === "narrow-viewport"
        ? "Static blueprint active on narrow viewports (< 640px)"
        : reason === "webgl-unavailable"
          ? "WebGL context unavailable — rendering crisp SVG blueprint"
          : "Initializing blueprint shader preview";

  return (
    <div className="flex h-full w-full flex-col items-center justify-center px-5 pb-12 pt-5 sm:px-8">
      <svg
        viewBox="0 0 640 340"
        className="h-auto max-h-[250px] w-full max-w-[540px]"
        role="img"
        aria-label={`Static architectural blueprint sheet for ${sheet.title}`}
      >
        {/* Backing Sheet */}
        <rect
          x={38}
          y={26}
          width={564}
          height={288}
          rx={6}
          fill="var(--bg-surface)"
          fillOpacity={0.55}
          stroke="var(--border-subtle)"
        />

        {/* Primary Blueprint Sheet with Architectural Curl Corner */}
        <path
          d="M 28 18 H 592 V 236 L 520 306 H 28 Z"
          fill="var(--bg-surface)"
          stroke="var(--border-strong)"
          strokeWidth={1.25}
        />

        {/* Subtle Architectural Grid Lines */}
        {[110, 192, 274, 356, 438, 520].map((gx) => (
          <line
            key={`gx-${gx}`}
            x1={gx}
            y1={18}
            x2={gx}
            y2={306}
            stroke="var(--border-subtle)"
            strokeWidth={0.75}
          />
        ))}
        {[90, 162, 234].map((gy) => (
          <line
            key={`gy-${gy}`}
            x1={28}
            y1={gy}
            x2={592}
            y2={gy}
            stroke="var(--border-subtle)"
            strokeWidth={0.75}
          />
        ))}

        {/* Curled Folded Corner Flap */}
        <path
          d="M 592 236 L 520 306 L 520 246 Q 520 236 530 236 Z"
          fill="var(--bg-surface-subtle)"
          stroke="var(--accent)"
          strokeWidth={1.25}
        />

        {/* Header Rule + Blueprint Badge */}
        <rect
          x={52}
          y={40}
          width={56}
          height={18}
          rx={4}
          fill="var(--accent-soft)"
        />
        <text
          x={80}
          y={53}
          textAnchor="middle"
          fill="var(--accent)"
          fontSize="10.5"
          fontFamily="var(--font-mono)"
          fontWeight={500}
        >
          {sheet.code}
        </text>
        <text
          x={122}
          y={53}
          fill="var(--text-primary)"
          fontSize="13"
          fontFamily="var(--font-sans)"
          fontWeight={500}
        >
          {sheet.title}
        </text>
        <line
          x1={52}
          y1={70}
          x2={564}
          y2={70}
          stroke="var(--border-strong)"
          strokeWidth={1}
        />

        {/* Wireframe Mesh Preview Diagram */}
        <rect
          x={52}
          y={94}
          width={220}
          height={158}
          rx={6}
          fill="var(--bg-surface-subtle)"
          stroke="var(--border-subtle)"
        />
        <path
          d="M 74 218 C 122 126, 200 120, 250 184"
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2}
        />
        <circle cx={74} cy={218} r={3.5} fill="var(--accent)" />
        <circle cx={250} cy={184} r={3.5} fill="var(--accent)" />
        <text
          x={74}
          y={118}
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
        >
          PlaneGeometry(3.2, 2.2, 40, 28)
        </text>

        {/* Specification Lines */}
        <text
          x={296}
          y={118}
          fill="var(--text-secondary)"
          fontSize="11.5"
          fontFamily="var(--font-mono)"
        >
          Custom GLSL ES 3.00 ShaderMaterial
        </text>
        <text
          x={296}
          y={144}
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          • Cylindrical arc curl · analytical normals
        </text>
        <text
          x={296}
          y={168}
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          • IntersectionObserver RAF pause off-screen
        </text>
        <text
          x={296}
          y={192}
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          • DPR capped at 1.5× · full GPU disposal
        </text>
        <text
          x={296}
          y={216}
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-mono)"
        >
          • Theme-synced uniforms (dark / light)
        </text>
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-center">
        <span className="type-mono-telemetry inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
          {reasonLabel}
        </span>
        {onEnable3D && (
          <button
            type="button"
            onClick={onEnable3D}
            className="type-mono-telemetry text-xs font-medium text-[var(--accent)] underline underline-offset-4 hover:text-[var(--accent-hover)] cursor-pointer"
          >
            Enable 3D canvas
          </button>
        )}
      </div>
    </div>
  );
}

export default ThreeFlipbookCanvas;
