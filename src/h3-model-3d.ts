import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export type H3CameraPreset = 'iso' | 'front' | 'right' | 'back' | 'top' | 'left';
export type H3ScreenMode = 'glass' | 'terminal';

export interface H3ViewerOptions {
  host: HTMLElement;
  initialPreset?: H3CameraPreset;
  onStatusChange?: (status: {
    preset: H3CameraPreset | 'free';
    exploded: number;
    screenMode: H3ScreenMode;
    autoRotate: boolean;
    tapePlaying: boolean;
    telemetrySwitches: [boolean, boolean];
  }) => void;
  onInteractHint?: (label: string | null) => void;
}

export interface H3ViewerAPI {
  setPreset: (preset: H3CameraPreset) => void;
  setExploded: (amount: number) => void;
  setScreenMode: (mode: H3ScreenMode) => void;
  setAutoRotate: (enabled: boolean) => void;
  toggleTape: () => void;
  resetView: () => void;
  dispose: () => void;
}

// =========================================================================
// REUSABLE SCRATCH MATH (Zero GC inside render loop)
// =========================================================================
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

// =========================================================================
// PROCEDURAL CANVAS TEXTURE GENERATORS (100% Zero-404, SRGBColorSpace)
// =========================================================================
function createBrushedAluminumTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctx = cMap.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#6a6f75');
  grad.addColorStop(0.5, '#595e64');
  grad.addColorStop(1, '#484c52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal brushed grain
  let seed = 1337;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 3200; i++) {
    const y = rnd() * h;
    const x = rnd() * w;
    const len = 30 + rnd() * 200;
    const alpha = 0.025 + rnd() * 0.055;
    ctx.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(12,14,18,${alpha})`;
    ctx.lineWidth = 0.7 + rnd() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  const cRough = document.createElement('canvas');
  cRough.width = w;
  cRough.height = h;
  const rCtx = cRough.getContext('2d')!;
  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2400; i++) {
    const y = rnd() * h;
    const x = rnd() * w;
    const len = 40 + rnd() * 180;
    const v = Math.floor(65 + rnd() * 65);
    rCtx.strokeStyle = `rgb(${v},${v},${v})`;
    rCtx.lineWidth = 1;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + len, y);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAniso;

  return { map, roughnessMap };
}

function createFrontLowerDeckTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 320;
  const ctx = c.getContext('2d')!;

  // Brushed aluminum base matching faceplate
  const grad = ctx.createLinearGradient(0, 0, 1024, 320);
  grad.addColorStop(0, '#62676d');
  grad.addColorStop(0.5, '#54595f');
  grad.addColorStop(1, '#474c52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 320);

  for (let i = 0; i < 1600; i++) {
    const y = (i * 73) % 320;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)';
    ctx.fillRect(0, y, 1024, 1);
  }

  // Crisp button legend markings above the 4 keys
  const labels = ['SELECT', 'MENU', 'ENTER', 'BACK'];
  ctx.fillStyle = 'rgba(232, 236, 240, 0.88)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const centers = [125, 275, 425, 575];
  labels.forEach((lbl, idx) => {
    ctx.fillText(lbl, centers[idx], 54);
  });

  // Micro-perforated speaker grille matrix
  const cols = 48;
  const rows = 9;
  const startX = 76;
  const startY = 158;
  const dx = 12.6;
  const dy = 13.5;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const px = startX + col * dx;
      const py = startY + r * dy;
      ctx.fillStyle = '#15171a';
      ctx.beginPath();
      ctx.arc(px, py, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(px, py + 0.6, 3.3, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGreenPcbTexture(maxAniso: number, variant = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Classic solder-mask emerald-forest PCB green
  const g = ctx.createLinearGradient(0, 0, 1024, 1024);
  g.addColorStop(0, '#1f5e36');
  g.addColorStop(0.55, '#194f2d');
  g.addColorStop(1, '#143f24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  let seed = 49157 * variant;
  const rnd = () => {
    seed = (seed * 48271) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Copper trace buses
  ctx.strokeStyle = 'rgba(72, 165, 104, 0.42)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 95; i++) {
    const x0 = Math.floor(rnd() * 32) * 32;
    const y0 = Math.floor(rnd() * 32) * 32;
    const segs = 2 + Math.floor(rnd() * 4);
    let cx = x0;
    let cy = y0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < segs; s++) {
      const dir = Math.floor(rnd() * 4);
      const len = (1 + Math.floor(rnd() * 5)) * 28;
      if (dir === 0) cx += len;
      else if (dir === 1) cy += len;
      else if (dir === 2) {
        cx += len * 0.6;
        cy += len * 0.6;
      } else {
        cx -= len * 0.6;
        cy += len * 0.6;
      }
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Gold via pads
  for (let i = 0; i < 240; i++) {
    const vx = 28 + rnd() * 968;
    const vy = 28 + rnd() * 968;
    ctx.fillStyle = '#c8a85e';
    ctx.beginPath();
    ctx.arc(vx, vy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e2818';
    ctx.beginPath();
    ctx.arc(vx, vy, 2.0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silkscreen IC outlines & SMD pads
  ctx.strokeStyle = 'rgba(225, 240, 228, 0.58)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const bx = 40 + rnd() * 880;
    const by = 40 + rnd() * 880;
    const bw = 28 + rnd() * 90;
    const bh = 18 + rnd() * 64;
    ctx.strokeRect(bx, by, bw, bh);
    // Tiny SMD solder pads
    ctx.fillStyle = '#d4d9dc';
    for (let p = bx + 6; p < bx + bw - 6; p += 10) {
      ctx.fillRect(p, by - 5, 5, 5);
      ctx.fillRect(p, by + bh, 5, 5);
    }
  }

  // White technical silkscreen legends
  ctx.fillStyle = 'rgba(232, 244, 236, 0.78)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('FO9C // H3-MAINBOARD REV.04', 44, 56);
  ctx.fillText('UNIT 4 TELEMETRY BUS  [5V / 12V]', 44, 984);
  ctx.font = '500 14px "JetBrains Mono", monospace';
  const tags = ['U14', 'U08', 'C22', 'R41', 'J03', 'JP1', 'CLK_24M', 'GND_REF', 'BUS_A'];
  tags.forEach((tag, i) => {
    ctx.fillText(tag, 70 + ((i * 193) % 860), 140 + ((i * 157) % 780));
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function drawQrCode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seedInit = 91
): void {
  ctx.fillStyle = '#e7e9ec';
  ctx.fillRect(x, y, size, size);
  const cells = 15;
  const pad = size * 0.08;
  const inner = size - pad * 2;
  const cell = inner / cells;

  let s = seedInit;
  const rnd = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };

  const drawFinder = (gx: number, gy: number) => {
    ctx.fillStyle = '#141619';
    ctx.fillRect(x + pad + gx * cell, y + pad + gy * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#e7e9ec';
    ctx.fillRect(x + pad + (gx + 1) * cell, y + pad + (gy + 1) * cell, 3 * cell, 3 * cell);
    ctx.fillStyle = '#141619';
    ctx.fillRect(x + pad + (gx + 2) * cell, y + pad + (gy + 2) * cell, cell, cell);
  };

  drawFinder(0, 0);
  drawFinder(cells - 5, 0);
  drawFinder(0, cells - 5);

  ctx.fillStyle = '#141619';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTL = r < 6 && c < 6;
      const inTR = r < 6 && c >= cells - 6;
      const inBL = r >= cells - 6 && c < 6;
      if (inTL || inTR || inBL) continue;
      if (rnd() > 0.48) {
        ctx.fillRect(x + pad + c * cell, y + pad + r * cell, cell * 0.96, cell * 0.96);
      }
    }
  }
}

function createQrDecalTexture(
  maxAniso: number,
  caption = 'BATCH: SP04',
  seed = 77
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 310;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1b1d21';
  ctx.fillRect(0, 0, 256, 310);

  drawQrCode(ctx, 28, 22, 200, seed);

  ctx.fillStyle = '#d6dade';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(caption, 128, 266);

  ctx.fillStyle = 'rgba(214,218,222,0.52)';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('FO9C // H3-MOD', 128, 290);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createRedTelemetryFaceTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 340;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 512, 340);
  g.addColorStop(0, '#963929');
  g.addColorStop(0.6, '#843022');
  g.addColorStop(1, '#6f261b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 340);

  // Subtle painted metal micro speckle
  for (let i = 0; i < 1400; i++) {
    const px = (i * 97) % 512;
    const py = (i * 53) % 340;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,220,200,0.03)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Border hairline & corner screw accents
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 492, 320);

  // Switch labels
  ctx.fillStyle = 'rgba(244, 236, 228, 0.88)';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CH-A', 102, 62);
  ctx.fillText('CH-B', 194, 62);
  ctx.fillText('LINK', 260, 62);
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('ON', 102, 212);
  ctx.fillText('ON', 194, 212);

  // Bottom main silkscreen legend
  ctx.textAlign = 'left';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(246, 240, 234, 0.92)';
  ctx.fillText('UNIT 4 / TELEMETRY', 36, 294);

  // Small crisp QR decal at bottom right
  drawQrCode(ctx, 396, 226, 78, 313);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCassetteDeckFaceTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 460;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 640, 460);
  g.addColorStop(0, '#72746f');
  g.addColorStop(0.5, '#646661');
  g.addColorStop(1, '#545651');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 460);

  // Subtle horizontal brushed ABS lines
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    ctx.fillRect(0, (i * 31) % 460, 640, 1);
  }

  // Right control column divider
  ctx.strokeStyle = 'rgba(20,22,24,0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 600, 420);
  ctx.beginPath();
  ctx.moveTo(496, 20);
  ctx.lineTo(496, 440);
  ctx.stroke();

  // Tape counter box
  ctx.fillStyle = '#181a1c';
  ctx.fillRect(352, 134, 96, 44);
  ctx.fillStyle = '#dfe4dc';
  ctx.font = '600 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('023', 400, 165);

  // Micro technical markings
  ctx.fillStyle = 'rgba(24, 26, 28, 0.82)';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('REC / MONITOR DECK', 352, 62);
  ctx.fillText('COUNTER', 352, 122);
  ctx.fillText('BIAS   NORM', 352, 220);

  ctx.textAlign = 'center';
  ctx.fillText('GAIN', 562, 74);
  ctx.fillText('PHONE', 562, 232);
  ctx.fillText('LEVEL', 562, 314);
  ctx.fillText('TONE', 432, 314);

  // Transport icons along lower deck
  const icons = ['REC', 'PLAY', 'REW', 'FF', 'STOP'];
  icons.forEach((ic, idx) => {
    ctx.fillStyle = idx === 0 ? '#9c2c24' : 'rgba(22,24,26,0.85)';
    ctx.fillText(ic, 80 + idx * 60, 326);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createMiniLcdTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 180;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#6f7768';
  ctx.fillRect(0, 0, 512, 180);

  // Inner LCD bevel shadow
  ctx.strokeStyle = 'rgba(22, 28, 22, 0.45)';
  ctx.lineWidth = 10;
  ctx.strokeRect(4, 4, 504, 172);

  // Subtle LCD matrix grid
  ctx.fillStyle = 'rgba(18, 24, 18, 0.06)';
  for (let x = 16; x < 496; x += 8) {
    ctx.fillRect(x, 12, 1, 156);
  }

  ctx.fillStyle = '#1b231b';
  ctx.font = '700 34px "JetBrains Mono", monospace';
  ctx.fillText('UNIT 4 / SYSTEM', 32, 76);
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('0081  12.4V  OK', 32, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

// =========================================================================
// MAIN 3D VIEWER FACTORY
// =========================================================================
export function mountH3ModelViewer(options: H3ViewerOptions): H3ViewerAPI {
  const { host, initialPreset = 'iso', onStatusChange, onInteractHint } = options;
  const isSoftwareGl = detectSoftwareGl();

  const width = host.clientWidth || window.innerWidth;
  const height = host.clientHeight || window.innerHeight;

  // Scene matched to H2's clean dark charcoal studio backdrop
  const BG_HEX = 0x131519;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_HEX);
  scene.fog = new THREE.FogExp2(BG_HEX, 0.032);

  // Camera (telephoto product look, gentle realistic perspective)
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 80);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.innerHTML = '';
  host.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Mandatory Studio Environment Map (RoomEnvironment + PMREMGenerator)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // =========================================================================
  // 3-POINT + STUDIO SOFTBOX LIGHTING RIG (Warm Key / Cool Hemi / Rim)
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xcfe0ff, 0x1e1d20, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.35);
  keyLight.position.set(4.5, 6.8, 5.2);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -3.4;
  keyLight.shadow.camera.right = 3.4;
  keyLight.shadow.camera.top = 3.6;
  keyLight.shadow.camera.bottom = -2.0;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xa8c6f0, 0.95);
  fillLight.position.set(-5.2, 3.2, 3.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xdce8ff, 1.35);
  rimLight.position.set(-1.5, 4.6, -5.6);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const overheadSoftbox = new THREE.RectAreaLight(0xf6f8ff, 3.2, 4.6, 2.8);
    overheadSoftbox.position.set(0.4, 5.2, 1.4);
    overheadSoftbox.lookAt(0, 1.2, 0);
    scene.add(overheadSoftbox);

    const sideSoftbox = new THREE.RectAreaLight(0xffefe0, 1.8, 2.2, 3.2);
    sideSoftbox.position.set(4.2, 2.2, 2.4);
    sideSoftbox.lookAt(0, 1.3, 0);
    scene.add(sideSoftbox);
  }

  // Subtle dark studio floor plane + contact shadow grounding
  const studioFloorGeo = new THREE.PlaneGeometry(42, 42);
  const studioFloorMat = new THREE.MeshStandardMaterial({
    color: 0x15181d,
    roughness: 0.92,
    metalness: 0.05,
  });
  const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -0.002;
  studioFloor.receiveShadow = !isSoftwareGl;
  scene.add(studioFloor);

  const contactTex = createContactShadowTexture();
  const contactPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.9),
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    })
  );
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = 0.004;
  scene.add(contactPlane);

  // =========================================================================
  // SHARED PBR MATERIALS LIBRARY (Strong Roughness/Metalness Differentiation)
  // =========================================================================
  const brushed = createBrushedAluminumTextures(maxAniso);
  const frontLowerTex = createFrontLowerDeckTexture(maxAniso);
  const pcbBackTex = createGreenPcbTexture(maxAniso, 1);
  const pcbDeckTex = createGreenPcbTexture(maxAniso, 2);
  const redTelemetryTex = createRedTelemetryFaceTexture(maxAniso);
  const cassetteFaceTex = createCassetteDeckFaceTexture(maxAniso);
  const qrLeftTex = createQrDecalTexture(maxAniso, 'BATCH: SP04', 77);
  const qrBackTex = createQrDecalTexture(maxAniso, 'SN: H3-004', 142);
  const qrBaseTex = createQrDecalTexture(maxAniso, 'DECK: 04', 219);
  const miniLcdTex = createMiniLcdTexture(maxAniso);

  const matBrushedAlum = new THREE.MeshPhysicalMaterial({
    color: 0xbac0c7,
    map: brushed.map,
    roughnessMap: brushed.roughnessMap,
    metalness: 0.86,
    roughness: 0.32,
    anisotropy: 0.65,
    clearcoat: 0.12,
    clearcoatRoughness: 0.35,
  });

  const matDarkAlum = new THREE.MeshStandardMaterial({
    color: 0x3b4047,
    map: brushed.map,
    metalness: 0.78,
    roughness: 0.36,
  });

  const matMatteBlackAbs = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    metalness: 0.1,
    roughness: 0.76,
  });

  const matHeatsinkBlack = new THREE.MeshStandardMaterial({
    color: 0x15171b,
    metalness: 0.62,
    roughness: 0.44,
  });

  const matSatinBrass = new THREE.MeshPhysicalMaterial({
    color: 0xc2ab6f,
    metalness: 0.9,
    roughness: 0.26,
    clearcoat: 0.2,
  });

  const matChromeSteel = new THREE.MeshPhysicalMaterial({
    color: 0xe6eaef,
    metalness: 0.96,
    roughness: 0.14,
  });

  const matFootSteel = new THREE.MeshStandardMaterial({
    color: 0x5c6066,
    map: brushed.map,
    metalness: 0.82,
    roughness: 0.48,
  });

  const matRedMetal = new THREE.MeshStandardMaterial({
    color: 0x873123,
    metalness: 0.32,
    roughness: 0.56,
  });

  const matCassetteGrey = new THREE.MeshStandardMaterial({
    color: 0x676964,
    metalness: 0.16,
    roughness: 0.68,
  });

  const matGreenPcb = new THREE.MeshStandardMaterial({
    map: pcbBackTex,
    metalness: 0.24,
    roughness: 0.42,
  });

  const matGreenPcbDeck = new THREE.MeshStandardMaterial({
    map: pcbDeckTex,
    metalness: 0.22,
    roughness: 0.45,
  });

  const matChipBlack = new THREE.MeshStandardMaterial({
    color: 0x15171a,
    metalness: 0.12,
    roughness: 0.62,
  });

  const matGreenLed = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 2.1,
    roughness: 0.18,
    metalness: 0.05,
  });

  const matRedAccent = new THREE.MeshStandardMaterial({
    color: 0x9c2e24,
    metalness: 0.18,
    roughness: 0.58,
  });

  const matSilverVented = new THREE.MeshStandardMaterial({
    color: 0x7e8389,
    map: brushed.map,
    metalness: 0.78,
    roughness: 0.38,
  });

  // Dynamic Screen Canvas (supports clean dark obsidian glass OR live phosphor terminal!)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 640;
  screenCanvas.height = 420;
  const screenCtx = screenCanvas.getContext('2d')!;
  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAniso;

  const matMainScreen = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e12,
    map: screenTex,
    emissive: 0xffffff,
    emissiveMap: screenTex,
    emissiveIntensity: 0.0,
    metalness: 0.08,
    roughness: 0.07,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.9,
  });

  // =========================================================================
  // ASSEMBLE THE FAITHFUL H3 3D MODEL (ROOT PIVOT GROUNDED AT Y = 0)
  // =========================================================================
  const h3Root = new THREE.Group();
  h3Root.name = 'H3_Hardware_Root';
  scene.add(h3Root);

  // Explodable Sub-Assembly Groups (with rest + explode offsets)
  interface ExplodablePart {
    group: THREE.Group;
    restPos: THREE.Vector3;
    explodeDelta: THREE.Vector3;
  }
  const explodableParts: ExplodablePart[] = [];
  const registerAssembly = (
    name: string,
    restPos: [number, number, number],
    explodeDelta: [number, number, number]
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(restPos[0], restPos[1], restPos[2]);
    h3Root.add(g);
    explodableParts.push({
      group: g,
      restPos: new THREE.Vector3(...restPos),
      explodeDelta: new THREE.Vector3(...explodeDelta),
    });
    return g;
  };

  // Interactive Clickables for Raycasting
  const interactiveMeshes: THREE.Object3D[] = [];
  const registerInteractive = (
    obj: THREE.Object3D,
    label: string,
    onClick: () => void
  ) => {
    obj.userData.interactiveLabel = label;
    obj.userData.onClick = onClick;
    interactiveMeshes.push(obj);
  };

  // Helper to enable shadow flags across a group
  const markShadows = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = !isSoftwareGl;
        child.receiveShadow = !isSoftwareGl;
      }
    });
  };

  // -------------------------------------------------------------------------
  // 1. BASE DECK & STEEL PEDESTAL FOOT (Y: 0.00 -> 0.56)
  // -------------------------------------------------------------------------
  const baseGroup = registerAssembly('BaseDeck', [0, 0, 0], [0, -0.42, 0]);

  // Flat brushed-steel pedestal foot plate (sits flush at Y = 0)
  const footShape = makeRoundedRectShape(1.16, 1.04, 0.04);
  const footGeo = new THREE.ExtrudeGeometry(footShape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  footGeo.rotateX(Math.PI / 2);
  const footPlate = new THREE.Mesh(footGeo, matFootSteel);
  footPlate.position.set(0.02, 0.05, -0.02);
  baseGroup.add(footPlate);

  // Machined swivel neck column + flange ring
  const neckFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.055, 32),
    matDarkAlum
  );
  neckFlange.position.set(0.02, 0.08, -0.02);
  baseGroup.add(neckFlange);

  const neckColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.25, 0.14, 32),
    matMatteBlackAbs
  );
  neckColumn.position.set(0.02, 0.16, -0.02);
  baseGroup.add(neckColumn);

  // Dual-Layer Exposed Green PCB Base Deck (exact match to Front / Side / Back views)
  const lowerPcb = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.042, 1.38), matGreenPcbDeck);
  lowerPcb.position.set(0.04, 0.26, -0.02);
  baseGroup.add(lowerPcb);

  const upperPcb = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.042, 1.4), matGreenPcbDeck);
  upperPcb.position.set(0.04, 0.34, -0.02);
  baseGroup.add(upperPcb);

  // Brass hex standoffs between dual PCB layers
  const standoffCoords: [number, number][] = [
    [-0.72, 0.58],
    [0.78, 0.58],
    [-0.72, -0.62],
    [0.78, -0.62],
  ];
  standoffCoords.forEach(([sx, sz]) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.14, 6),
      matSatinBrass
    );
    post.position.set(sx, 0.3, sz);
    baseGroup.add(post);
  });

  // Left-underneath black extruded heatsink fins on the base PCB (visible in Front & Back)
  const baseFinGeo = new THREE.BoxGeometry(0.026, 0.18, 0.72);
  for (let i = 0; i < 11; i++) {
    const fin = new THREE.Mesh(baseFinGeo, matHeatsinkBlack);
    fin.position.set(-0.68 + i * 0.058, 0.45, 0.22);
    baseGroup.add(fin);
  }
  // Underside shallow fins beneath lower PCB
  const underFinGeo = new THREE.BoxGeometry(0.026, 0.055, 0.58);
  for (let i = 0; i < 9; i++) {
    const fin = new THREE.Mesh(underFinGeo, matHeatsinkBlack);
    fin.position.set(-0.62 + i * 0.058, 0.21, 0.12);
    baseGroup.add(fin);
  }

  // Front-center small monochrome LCD status box (`UNIT 4 / SYSTEM`)
  const lcdBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.21, 0.32), matDarkAlum);
  lcdBox.position.set(0.35, 0.45, 0.51);
  baseGroup.add(lcdBox);

  const lcdScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.49, 0.13),
    new THREE.MeshStandardMaterial({
      map: miniLcdTex,
      roughness: 0.35,
      metalness: 0.08,
    })
  );
  lcdScreen.position.set(0.31, 0.47, 0.672);
  baseGroup.add(lcdScreen);

  // Tiny buttons below mini LCD
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.026, 0.024), matMatteBlackAbs);
    btn.position.set(0.15 + i * 0.095, 0.378, 0.67);
    baseGroup.add(btn);
  }

  // Right-bottom vented brushed-silver aluminum box (visible on Right Side view!)
  const silverVentBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.22, 0.94),
    matSilverVented
  );
  silverVentBox.position.set(0.66, 0.45, -0.14);
  baseGroup.add(silverVentBox);

  // Crisp vertical louver slits along right side of silver vent box
  const slitGeo = new THREE.BoxGeometry(0.015, 0.135, 0.018);
  for (let i = 0; i < 14; i++) {
    const slit = new THREE.Mesh(slitGeo, matHeatsinkBlack);
    slit.position.set(0.882, 0.45, 0.24 - i * 0.042);
    baseGroup.add(slit);
  }

  // White QR sticker on right rear face of silver vent box (exact match to Side View!)
  const baseQrMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.175),
    new THREE.MeshStandardMaterial({
      map: qrBaseTex,
      roughness: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  baseQrMesh.rotation.y = Math.PI / 2;
  baseQrMesh.position.set(0.883, 0.45, -0.45);
  baseGroup.add(baseQrMesh);

  // Lower-rear IEC AC Power Socket Block (exact match to Back View!)
  const psuBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.36), matDarkAlum);
  psuBox.position.set(0.24, 0.45, -0.54);
  baseGroup.add(psuBox);

  const iecRecess = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.04), matHeatsinkBlack);
  iecRecess.position.set(0.42, 0.45, -0.715);
  baseGroup.add(iecRecess);

  // 3 IEC brass prongs inside recess
  const prongCoords: [number, number][] = [
    [0.42, 0.48],
    [0.36, 0.425],
    [0.48, 0.425],
  ];
  prongCoords.forEach(([px, py]) => {
    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.05), matSatinBrass);
    prong.position.set(px, py, -0.71);
    baseGroup.add(prong);
  });

  // Circular rubber cable grommet beside IEC socket
  const grommet = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.022, 12, 24),
    matMatteBlackAbs
  );
  grommet.position.set(0.12, 0.45, -0.72);
  baseGroup.add(grommet);

  // -------------------------------------------------------------------------
  // 2. CENTRAL MATTE-BLACK CORE CHASSIS (Y: 0.56 -> 2.18)
  // -------------------------------------------------------------------------
  const coreGroup = registerAssembly('CoreChassis', [0, 1.36, -0.06], [0, 0, 0]);

  const coreMain = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.56, 1.24), matMatteBlackAbs);
  coreGroup.add(coreMain);

  // Upper recessed top deck plate (visible in Top View!)
  const topDeckPlate = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 1.14), matMatteBlackAbs);
  topDeckPlate.position.set(0, 0.79, 0);
  coreGroup.add(topDeckPlate);

  // Recessed top cooling louvers (matching Top View left & rear vents)
  const topVentGeo = new THREE.BoxGeometry(0.16, 0.018, 0.026);
  for (let i = 0; i < 6; i++) {
    const v1 = new THREE.Mesh(topVentGeo, matHeatsinkBlack);
    v1.position.set(-0.46, 0.818, -0.22 + i * 0.065);
    coreGroup.add(v1);
  }
  for (let i = 0; i < 4; i++) {
    const v2 = new THREE.Mesh(topVentGeo, matHeatsinkBlack);
    v2.position.set(0.42, 0.818, -0.45 + i * 0.055);
    coreGroup.add(v2);
  }

  // Exposed Top Green PCB Pin-Header Strips (exact match to Top View!)
  const headerStrips: [number, number, number, number][] = [
    [0.14, 0.54, 0.68, 0.18], // Front-top header strip
    [0.12, -0.44, 0.66, 0.16], // Rear-top header strip
    [0.64, 0.04, 0.18, 0.76], // Right-top header strip
  ];
  headerStrips.forEach(([hx, hz, hw, hd]) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.032, hd), matGreenPcbDeck);
    strip.position.set(hx, 0.825, hz);
    coreGroup.add(strip);

    // Black 2-row pin header blocks mounted on the strip
    const headerBlk = new THREE.Mesh(
      new THREE.BoxGeometry(Math.min(hw * 0.55, 0.24), 0.055, Math.min(hd * 0.55, 0.12)),
      matChipBlack
    );
    headerBlk.position.set(hx, 0.86, hz);
    coreGroup.add(headerBlk);
  });

  // Tiny brick-red release latch tab at top-front-left (matching Front & Top views)
  const topRedLatch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.13), matRedAccent);
  topRedLatch.position.set(-0.36, 0.83, 0.56);
  coreGroup.add(topRedLatch);

  // -------------------------------------------------------------------------
  // 3. BRUSHED DARK-ALUMINUM FRONT DISPLAY CONSOLE (02 / H3 Faceplate)
  // -------------------------------------------------------------------------
  const frontGroup = registerAssembly('FrontConsole', [0.02, 1.32, 0.68], [0, 0, 0.62]);
  frontGroup.rotation.x = -0.095; // Authentic subtle upward tilt (~5.5 deg)

  // Chamfered brushed aluminum bezel shell
  const bezelShape = makeRoundedRectShape(1.68, 1.48, 0.09);
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.028,
    bevelSegments: 4,
  });
  bezelGeo.center();
  const frontBezel = new THREE.Mesh(bezelGeo, matBrushedAlum);
  frontGroup.add(frontBezel);

  // Recessed black gasket frame around main screen
  const screenGasket = new THREE.Mesh(
    new THREE.BoxGeometry(1.46, 0.94, 0.04),
    matMatteBlackAbs
  );
  screenGasket.position.set(0, 0.17, 0.112);
  frontGroup.add(screenGasket);

  // Main Clean Dark Obsidian Glass Screen
  const mainScreenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.38, 0.86),
    matMainScreen
  );
  mainScreenMesh.position.set(0, 0.17, 0.136);
  frontGroup.add(mainScreenMesh);

  // Lower aluminum deck panel with micro-perforations + SELECT/MENU/ENTER/BACK legends
  const lowerDeckPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.42),
    new THREE.MeshStandardMaterial({
      map: frontLowerTex,
      roughnessMap: brushed.roughnessMap,
      metalness: 0.72,
      roughness: 0.36,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  lowerDeckPlate.position.set(0, -0.49, 0.13);
  frontGroup.add(lowerDeckPlate);

  // 4 Interactive Physical Tactile Keys (`SELECT`, `MENU`, `ENTER`, `BACK`)
  const keyNames = ['SELECT', 'MENU', 'ENTER', 'BACK'];
  const keyMeshes: THREE.Mesh[] = [];
  const keyPressState = [0, 0, 0, 0];
  keyNames.forEach((keyLabel, idx) => {
    const kShape = makeRoundedRectShape(0.19, 0.052, 0.018);
    const kGeo = new THREE.ExtrudeGeometry(kShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    kGeo.center();
    const kMesh = new THREE.Mesh(kGeo, matBrushedAlum);
    kMesh.position.set(-0.56 + idx * 0.225, -0.435, 0.145);
    frontGroup.add(kMesh);
    keyMeshes.push(kMesh);
    registerInteractive(kMesh, `按键 [${keyLabel}]`, () => {
      keyPressState[idx] = 1.0;
      if (idx === 0) {
        setScreenMode(screenMode === 'glass' ? 'terminal' : 'glass');
      } else if (idx === 1) {
        toggleTape();
      } else if (idx === 2) {
        setExploded(targetExploded > 0.1 ? 0 : 0.65);
      } else {
        setPreset('iso');
      }
    });
  });

  // Pinpoint Emerald Status LED (Static, crisp machined bezel ring — zero pulse)
  const ledBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.024, 0.02, 16),
    matDarkAlum
  );
  ledBezel.rotation.x = Math.PI / 2;
  ledBezel.position.set(0.28, -0.435, 0.132);
  frontGroup.add(ledBezel);

  const ledDot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), matGreenLed);
  ledDot.position.set(0.28, -0.435, 0.142);
  frontGroup.add(ledDot);

  // Machined Knurled Rotary Dial Knob on Lower Right (Clickable & Rotatable!)
  const knobGroup = new THREE.Group();
  knobGroup.position.set(0.55, -0.495, 0.14);
  frontGroup.add(knobGroup);

  const knobCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.152, 0.125, 40),
    matDarkAlum
  );
  knobCylinder.rotation.x = Math.PI / 2;
  knobCylinder.position.z = 0.05;
  knobGroup.add(knobCylinder);

  // Instanced knurling ridges around rotary dial circumference
  const knurlCount = 36;
  const knurlGeo = new THREE.BoxGeometry(0.008, 0.008, 0.1);
  const knurlInst = new THREE.InstancedMesh(knurlGeo, matMatteBlackAbs, knurlCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < knurlCount; i++) {
    const a = (i / knurlCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.148, Math.sin(a) * 0.148, 0.048);
    dummy.rotation.set(0, 0, a);
    dummy.updateMatrix();
    knurlInst.setMatrixAt(i, dummy.matrix);
  }
  knurlInst.computeBoundingSphere();
  knobGroup.add(knurlInst);

  const knobCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.132, 0.144, 0.022, 36),
    matBrushedAlum
  );
  knobCap.rotation.x = Math.PI / 2;
  knobCap.position.z = 0.118;
  knobGroup.add(knobCap);

  // Small indicator notch on rotary cap
  const knobNotch = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.045, 0.014), matMatteBlackAbs);
  knobNotch.position.set(0, 0.088, 0.128);
  knobGroup.add(knobNotch);

  let knobTargetRot = 0;
  registerInteractive(knobCap, '旋钮 [旋转切换屏幕模式]', () => {
    knobTargetRot -= Math.PI / 3;
    setScreenMode(screenMode === 'glass' ? 'terminal' : 'glass');
  });

  // 4 Corner Recessed Hex Screws on Front Bezel
  const screwCoords: [number, number][] = [
    [-0.76, 0.66],
    [0.76, 0.66],
    [-0.76, -0.66],
    [0.76, -0.66],
  ];
  screwCoords.forEach(([sx, sy]) => {
    const sc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.02, 12),
      matHeatsinkBlack
    );
    sc.rotation.x = Math.PI / 2;
    sc.position.set(sx, sy, 0.125);
    frontGroup.add(sc);
  });

  // 3 Satin Brass Clamping Latches straddling top bezel edge (exact match to Front & Top views!)
  const brassLatchX = [-0.56, -0.14, 0.36];
  brassLatchX.forEach((lx) => {
    const latch = new THREE.Group();
    latch.position.set(lx, 0.74, 0.02);
    const frontTab = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.17, 0.036), matSatinBrass);
    frontTab.position.set(0, -0.04, 0.12);
    latch.add(frontTab);

    const topStrap = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.038, 0.28), matSatinBrass);
    topStrap.position.set(0, 0.055, -0.01);
    latch.add(topStrap);

    // Dual tiny dark rivet pins
    const rivet1 = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.045, 10), matDarkAlum);
    rivet1.rotation.x = Math.PI / 2;
    rivet1.position.set(0, -0.015, 0.122);
    latch.add(rivet1);

    const rivet2 = rivet1.clone();
    rivet2.position.set(0, -0.08, 0.122);
    latch.add(rivet2);

    frontGroup.add(latch);
  });

  // -------------------------------------------------------------------------
  // 4. BACK EXPOSED GREEN MOTHERBOARD + DUAL HEATSINKS + SHROUD (Back View!)
  // -------------------------------------------------------------------------
  const backGroup = registerAssembly('BackMotherboard', [0, 1.38, -0.72], [0, 0, -0.62]);

  // Large exposed classic green PCB motherboard covering the rear
  const rearPcb = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.46, 0.045), matGreenPcb);
  rearPcb.position.set(-0.08, 0.0, 0);
  backGroup.add(rearPcb);

  // Upper-center-right vertical extruded aluminum heatsink fin array (Back View!)
  const rearVertBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 0.04), matHeatsinkBlack);
  rearVertBase.position.set(0.14, 0.32, -0.04);
  backGroup.add(rearVertBase);

  const rearVertFinGeo = new THREE.BoxGeometry(0.024, 0.52, 0.14);
  for (let i = 0; i < 11; i++) {
    const fin = new THREE.Mesh(rearVertFinGeo, matHeatsinkBlack);
    fin.position.set(-0.11 + i * 0.05, 0.32, -0.11);
    backGroup.add(fin);
  }

  // Upper-left horizontal extruded aluminum heatsink fin array (Back View!)
  const rearHorizBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.04), matHeatsinkBlack);
  rearHorizBase.position.set(-0.46, 0.34, -0.04);
  backGroup.add(rearHorizBase);

  const rearHorizFinGeo = new THREE.BoxGeometry(0.34, 0.022, 0.12);
  for (let i = 0; i < 9; i++) {
    const fin = new THREE.Mesh(rearHorizFinGeo, matHeatsinkBlack);
    fin.position.set(-0.46, 0.16 + i * 0.045, -0.1);
    backGroup.add(fin);
  }

  // 3D Black QFP/BGA IC Chips & Silver Capacitors on Exposed Lower Rear PCB
  const icSpecs: [number, number, number, number][] = [
    [-0.14, -0.22, 0.22, 0.22],
    [0.18, -0.34, 0.16, 0.14],
    [-0.48, -0.18, 0.14, 0.2],
    [-0.44, -0.46, 0.18, 0.14],
  ];
  icSpecs.forEach(([ix, iy, iw, ih]) => {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(iw, ih, 0.055), matChipBlack);
    chip.position.set(ix, iy, -0.045);
    backGroup.add(chip);
  });

  // Silver electrolytic capacitor cans & rear USB/port shield
  const capCoords: [number, number][] = [
    [-0.64, 0.56],
    [-0.52, 0.56],
    [-0.4, 0.56],
    [0.06, -0.52],
    [-0.08, -0.52],
  ];
  capCoords.forEach(([cx, cy]) => {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.085, 16),
      matChromeSteel
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.set(cx, cy, -0.06);
    backGroup.add(cap);
  });

  const rearPortShield = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.09), matSilverVented);
  rearPortShield.position.set(-0.62, -0.55, -0.055);
  backGroup.add(rearPortShield);

  // Rear-right (viewer's left in Back View) stepped matte-black louvered cover shroud
  const rearShroud = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.32, 0.18), matMatteBlackAbs);
  rearShroud.position.set(0.62, -0.06, -0.08);
  backGroup.add(rearShroud);

  // Louver vents on rear black shroud
  const shroudVentGeo = new THREE.BoxGeometry(0.16, 0.018, 0.02);
  for (let i = 0; i < 16; i++) {
    const sv = new THREE.Mesh(shroudVentGeo, matHeatsinkBlack);
    sv.position.set(0.7, 0.34 - i * 0.045, -0.172);
    backGroup.add(sv);
  }

  // White QR sticker on lower face of rear shroud (exact match to Back View!)
  const rearQr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.21),
    new THREE.MeshStandardMaterial({
      map: qrBackTex,
      roughness: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  rearQr.rotation.y = Math.PI;
  rearQr.position.set(0.54, -0.49, -0.173);
  backGroup.add(rearQr);

  // -------------------------------------------------------------------------
  // 5. RIGHT FLANK: BRICK-RED TELEMETRY BOX + CASSETTE DECK + WHIP ANTENNA
  // -------------------------------------------------------------------------
  const rightGroup = registerAssembly('RightFlankModules', [0.96, 1.24, -0.08], [0.68, 0, 0]);

  // 5A. Upper Brick-Red Metal Telemetry Box (`UNIT 4 / TELEMETRY`)
  const redBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.86), matRedMetal);
  redBox.position.set(0.05, 0.55, 0.0);
  rightGroup.add(redBox);

  const redFacePlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.54),
    new THREE.MeshStandardMaterial({
      map: redTelemetryTex,
      roughness: 0.54,
      metalness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  redFacePlate.rotation.y = Math.PI / 2;
  redFacePlate.position.set(0.242, 0.55, 0.0);
  rightGroup.add(redFacePlate);

  // 2 Interactive 3D Recessed Toggle Switches on Red Telemetry Box
  const telemetryStates: [boolean, boolean] = [true, false];
  const toggleLevers: THREE.Mesh[] = [];
  [-0.24, -0.09].forEach((tz, idx) => {
    const swRecess = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.075), matHeatsinkBlack);
    swRecess.position.set(0.24, 0.58, tz);
    rightGroup.add(swRecess);

    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.044), matMatteBlackAbs);
    lever.position.set(0.268, 0.58, tz);
    lever.rotation.z = telemetryStates[idx] ? 0.35 : -0.35;
    rightGroup.add(lever);
    toggleLevers.push(lever);

    registerInteractive(lever, `遥测开关 [CH-${idx === 0 ? 'A' : 'B'}]`, () => {
      telemetryStates[idx] = !telemetryStates[idx];
      emitStatus();
      requestRender();
    });
  });

  // Pinpoint Green Telemetry LED
  const redLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), matGreenLed);
  redLed.position.set(0.245, 0.59, 0.02);
  rightGroup.add(redLed);

  // Cooling vent slits on right side of red telemetry box
  for (let i = 0; i < 6; i++) {
    const vSlot = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.016), matHeatsinkBlack);
    vSlot.position.set(0.242, 0.59, 0.12 + i * 0.036);
    rightGroup.add(vSlot);
  }

  // Exposed green PCB collar perched above red telemetry box
  const redTopPcb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.78), matGreenPcbDeck);
  redTopPcb.position.set(0.04, 0.85, 0.0);
  rightGroup.add(redTopPcb);

  // 5B. Lower Vintage Warm-Grey Micro-Cassette Tape Deck
  const deckBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 1.18), matCassetteGrey);
  deckBody.position.set(0.08, -0.22, -0.02);
  rightGroup.add(deckBody);

  const deckFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.76),
    new THREE.MeshStandardMaterial({
      map: cassetteFaceTex,
      roughness: 0.64,
      metalness: 0.14,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  deckFace.rotation.y = Math.PI / 2;
  deckFace.position.set(0.292, -0.22, -0.02);
  rightGroup.add(deckFace);

  // Recessed dark cassette tape bay + two real 3D cassette reels + clear acrylic door
  const tapeBay = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.27, 0.44), matHeatsinkBlack);
  tapeBay.position.set(0.276, -0.1, 0.25);
  rightGroup.add(tapeBay);

  const tapeReels: THREE.Group[] = [];
  [0.14, 0.36].forEach((rz) => {
    const reel = new THREE.Group();
    reel.position.set(0.292, -0.1, rz);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.022, 16), matChromeSteel);
    hub.rotation.z = Math.PI / 2;
    reel.add(hub);
    const tapeRoll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.082, 0.015, 20),
      matMatteBlackAbs
    );
    tapeRoll.rotation.z = Math.PI / 2;
    reel.add(tapeRoll);
    // 3 tiny teeth spokes on each reel so spinning is visually unmistakable!
    for (let s = 0; s < 3; s++) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.056, 0.012), matMatteBlackAbs);
      spk.rotation.x = (s / 3) * Math.PI;
      reel.add(spk);
    }
    rightGroup.add(reel);
    tapeReels.push(reel);
  });

  // Clear acrylic window over cassette reels
  const tapeGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.29),
    new THREE.MeshPhysicalMaterial({
      color: 0xdce6ee,
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );
  tapeGlass.rotation.y = Math.PI / 2;
  tapeGlass.position.set(0.308, -0.1, 0.25);
  rightGroup.add(tapeGlass);
  registerInteractive(tapeGlass, '磁带舱 [点击播放 / 暂停]', () => {
    toggleTape();
  });

  // 5 Mechanical Piano Transport Keys along lower-left of Cassette Deck (1st key red REC!)
  for (let i = 0; i < 5; i++) {
    const tKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.07, 0.082),
      i === 0 ? matRedAccent : matMatteBlackAbs
    );
    tKey.position.set(0.31, -0.46, 0.44 - i * 0.105);
    rightGroup.add(tKey);
    if (i === 1) {
      registerInteractive(tKey, '磁带 PLAY 键', () => toggleTape());
    }
  }

  // 3 Knurled Black Rotary Knobs on right side of Cassette Deck (exact match to Side View!)
  const deckKnobPos: [number, number][] = [
    [-0.08, -0.45],
    [-0.45, -0.45],
    [-0.45, -0.22],
  ];
  deckKnobPos.forEach(([ky, kz]) => {
    const dk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.062, 0.08, 20),
      matMatteBlackAbs
    );
    dk.rotation.z = Math.PI / 2;
    dk.position.set(0.32, ky, kz);
    rightGroup.add(dk);

    const dkCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.012, 16),
      matDarkAlum
    );
    dkCap.rotation.z = Math.PI / 2;
    dkCap.position.set(0.36, ky, kz);
    rightGroup.add(dkCap);
  });

  // 5C. Tall Slender Brushed-Steel Telescopic Whip Antenna (Rear-Right Corner!)
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0.12, 0.24, -0.52);
  rightGroup.add(antennaGroup);

  const antCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.062, 0.12, 20),
    matChromeSteel
  );
  antCollar.position.y = 0.06;
  antennaGroup.add(antCollar);

  // 5 telescoping progressively thinner steel rod stages
  const stages: [number, number, number][] = [
    [0.026, 0.44, 0.34],
    [0.021, 0.44, 0.76],
    [0.016, 0.44, 1.18],
    [0.012, 0.42, 1.58],
    [0.0085, 0.36, 1.94],
  ];
  stages.forEach(([rad, len, cy]) => {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.92, rad, len, 14),
      matChromeSteel
    );
    seg.position.y = cy;
    antennaGroup.add(seg);
  });

  const antTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.055, 16),
    matChromeSteel
  );
  antTip.position.y = 2.13;
  antennaGroup.add(antTip);

  // -------------------------------------------------------------------------
  // 6. LEFT FLANK: MATTE-BLACK QR MODULE + SIDE POD + EXPOSED GREEN PCB
  // -------------------------------------------------------------------------
  const leftGroup = registerAssembly('LeftFlankModules', [-0.96, 1.32, -0.02], [-0.66, 0, 0]);

  // Main Matte-Black Stepped Left Module
  const leftMainBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.96, 0.92), matMatteBlackAbs);
  leftMainBox.position.set(-0.02, 0.26, 0.0);
  leftGroup.add(leftMainBox);

  // Brushed Steel Retention Strap Bracket
  const leftStrap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.46), matSilverVented);
  leftStrap.position.set(-0.02, 0.44, 0.24);
  leftGroup.add(leftStrap);

  // Brass side clasp matching Front View
  const leftBrassClasp = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.06), matSatinBrass);
  leftBrassClasp.position.set(0.08, 0.3, 0.48);
  leftGroup.add(leftBrassClasp);

  // Crisp White QR Decal on Front Face of Left Module (`BATCH: SP04`)
  const leftFrontQr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.29),
    new THREE.MeshStandardMaterial({
      map: qrLeftTex,
      roughness: 0.58,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  leftFrontQr.position.set(-0.02, 0.06, 0.463);
  leftGroup.add(leftFrontQr);

  // Outer Slim Side Recorder/Sensor Pod bolted to outer-left wall
  const outerPod = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.36), matMatteBlackAbs);
  outerPod.position.set(-0.24, 0.12, -0.06);
  leftGroup.add(outerPod);

  const outerPodQr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.17),
    new THREE.MeshStandardMaterial({
      map: qrLeftTex,
      roughness: 0.62,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  outerPodQr.rotation.y = Math.PI;
  outerPodQr.position.set(-0.24, 0.02, -0.242);
  leftGroup.add(outerPodQr);

  // Exposed Lower-Left Green PCB Daughterboard (exact match to Front View!)
  const leftPcb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.72), matGreenPcbDeck);
  leftPcb.position.set(0.0, -0.44, 0.06);
  leftGroup.add(leftPcb);

  // 3D QFP Microcontroller Chip mounted on front-exposed face of left green PCB
  const leftIc = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.04), matChipBlack);
  leftIc.position.set(0.01, -0.44, 0.435);
  leftGroup.add(leftIc);

  // -------------------------------------------------------------------------
  // 7. SCULPTURAL MULTI-COLOR JUMPER WIRE HARNESSES (CatmullRomCurve3 Tubes!)
  // -------------------------------------------------------------------------
  const wiresGroup = registerAssembly('WiringHarness', [0, 0, 0], [0, 0.24, 0]);

  const WIRE_COLORS = [
    0xd97834, // Tangerine orange
    0x2c7cb8, // Cobalt blue
    0x2d9c5b, // Emerald green
    0xd8b44c, // Warm yellow
    0xb53c30, // Brick red
    0x252930, // Matte charcoal
  ];
  const wireMaterials = WIRE_COLORS.map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.42,
        metalness: 0.08,
      })
  );

  const addWire = (pts: [number, number, number][], colorIdx: number, radius = 0.0125) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, 26, radius, 8, false);
    const mesh = new THREE.Mesh(geo, wireMaterials[colorIdx % wireMaterials.length]);
    wiresGroup.add(mesh);
  };

  // A. Top-left sweeping arcs from left black pod over top deck into front header
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 0.026;
    addWire(
      [
        [-0.98, 1.88, 0.14 + o],
        [-1.08, 2.26 + i * 0.028, 0.24 + o],
        [-0.58, 2.45 + i * 0.022, 0.36 + o],
        [-0.08 + o * 0.8, 2.22, 0.46],
      ],
      i
    );
  }

  // B. Top-center-right arch bundle bridging front console top headers to red telemetry box
  for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.022;
    addWire(
      [
        [0.14 + o, 2.2, 0.48],
        [0.24 + o, 2.42 + (i % 3) * 0.032, 0.36 + o * 0.5],
        [0.64 + o * 0.6, 2.4 + (i % 2) * 0.025, 0.18 + o],
        [0.92, 2.12, 0.08 + o * 1.4],
      ],
      i + 1
    );
  }

  // C. Right-side cascading harness sweeping down the seam between front screen and red box/cassette deck into base PCB!
  for (let i = 0; i < 7; i++) {
    const o = (i - 3) * 0.018;
    addWire(
      [
        [0.54 + o, 2.22, 0.44],
        [0.86 + o * 0.5, 2.34, 0.46 + o * 0.4],
        [0.96 + o * 0.4, 1.88, 0.52 + o * 0.3],
        [0.95 + o * 0.3, 1.38, 0.55 + o * 0.25],
        [0.93 + o * 0.4, 0.92, 0.53 + o * 0.3],
        [0.82 + o * 0.6, 0.54, 0.44 + o * 0.6],
        [0.62 + o * 0.8, 0.36, 0.32 + o * 0.8],
      ],
      i + 2,
      0.0115
    );
  }

  // D. Rear top arches looping from rear header strip into back green PCB & right flank
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 0.024;
    addWire(
      [
        [-0.32 + o, 2.2, -0.52],
        [-0.56 + o, 2.42 + (i % 2) * 0.03, -0.66],
        [-0.84 + o * 0.4, 2.15, -0.62],
        [-0.86 + o * 0.4, 1.56, -0.56],
        [-0.78 + o * 0.5, 1.02, -0.64],
      ],
      i + 3
    );
  }

  // E. Rear right arch into back PCB & down to lower IEC power grommet
  for (let i = 0; i < 4; i++) {
    const o = (i - 1.5) * 0.022;
    addWire(
      [
        [0.34 + o, 2.2, -0.52],
        [0.64 + o, 2.38 + i * 0.018, -0.64],
        [0.86 + o * 0.4, 1.98, -0.64],
      ],
      i
    );
    addWire(
      [
        [-0.22 + o * 0.6, 0.72, -0.76],
        [-0.08 + o * 0.5, 0.56, -0.82],
        [0.12 + o * 0.3, 0.45, -0.74],
      ],
      i + 1,
      0.011
    );
  }

  // F. Lower-left harness curving cleanly from left green daughterboard into lower base PCB
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 0.02;
    addWire(
      [
        [-0.96, 0.66, 0.16 + o],
        [-1.02, 0.46 - i * 0.012, 0.24 + o],
        [-0.82, 0.34, 0.34 + o],
        [-0.62, 0.34, 0.38 + o],
      ],
      i + 4,
      0.0115
    );
  }

  markShadows(h3Root);

  // =========================================================================
  // INTERACTIVE SCREEN RENDERING (Glass Clean vs Live Terminal Phosphor)
  // =========================================================================
  let screenMode: H3ScreenMode = 'glass';
  let tapePlaying = false;

  function drawScreenTexture(t: number) {
    const ctx = screenCtx;
    const cw = screenCanvas.width;
    const ch = screenCanvas.height;

    if (screenMode === 'glass') {
      // Pure clean dark obsidian glass (matches turnaround!)
      const g = ctx.createLinearGradient(0, 0, cw, ch);
      g.addColorStop(0, '#0f1318');
      g.addColorStop(0.48, '#080a0d');
      g.addColorStop(1, '#050608');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
      matMainScreen.emissiveIntensity = 0.0;
    } else {
      // Live subtle fo9c emerald-phosphor oscilloscope & hardware monitor
      ctx.fillStyle = '#050907';
      ctx.fillRect(0, 0, cw, ch);

      // Fine calibration grid
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 32; x < cw; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, ch - 24);
        ctx.stroke();
      }
      for (let y = 32; y < ch; y += 48) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(cw - 24, y);
        ctx.stroke();
      }

      // Header telemetry
      ctx.fillStyle = '#4ade80';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('FO9C // H3-UNIT4   CH-A:' + (telemetryStates[0] ? 'ON' : 'OFF') + '   CH-B:' + (telemetryStates[1] ? 'ON' : 'OFF'), 32, 48);

      // Dual phase-locked oscilloscope waveforms
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      const midY = ch * 0.52;
      for (let x = 32; x <= cw - 32; x += 4) {
        const nx = (x - 32) / (cw - 64);
        const env = Math.sin(nx * Math.PI);
        const y =
          midY +
          Math.sin(nx * 18.0 + t * 3.4) * 58 * env * (telemetryStates[0] ? 1.0 : 0.35) +
          Math.cos(nx * 31.0 - t * 2.1) * 22 * env * (telemetryStates[1] ? 1.0 : 0.25);
        if (x === 32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary ghost trace
      ctx.strokeStyle = 'rgba(134, 239, 172, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 32; x <= cw - 32; x += 6) {
        const nx = (x - 32) / (cw - 64);
        const y = midY + Math.sin(nx * 11.0 - t * 2.2) * 34 * Math.sin(nx * Math.PI);
        if (x === 32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Footer status line
      ctx.fillStyle = 'rgba(134, 239, 172, 0.72)';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText(
        `DECK: ${tapePlaying ? 'PLAYING 023' : 'STANDBY 023'}   BUS: 12.4V   ORBIT: 360° FREE`,
        32,
        ch - 32
      );

      // Scanline sheen
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      for (let y = 0; y < ch; y += 4) {
        ctx.fillRect(0, y, cw, 1);
      }
      matMainScreen.emissiveIntensity = 0.85;
    }
    screenTex.needsUpdate = true;
  }
  drawScreenTexture(0);

  // =========================================================================
  // FULL 360° UNRESTRICTED ORBIT CONTROLS + DAMPED CAMERA PRESETS
  // =========================================================================
  const orbitTargetRest = new THREE.Vector3(0.05, 1.24, -0.02);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(orbitTargetRest);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.rotateSpeed = 0.92;
  controls.zoomSpeed = 0.95;
  controls.minDistance = 2.6;
  controls.maxDistance = 12.0;
  // Unrestricted full 360° horizontal & top-to-bottom vertical rotation!
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minPolarAngle = 0.04;
  controls.maxPolarAngle = Math.PI - 0.06;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.4;

  const PRESET_POSITIONS: Record<H3CameraPreset, [number, number, number]> = {
    iso: [2.85, 2.05, 4.95],
    front: [0.05, 1.32, 5.65],
    right: [5.65, 1.32, -0.02],
    back: [0.05, 1.32, -5.65],
    left: [-5.65, 1.32, -0.02],
    top: [0.05, 6.2, 0.45],
  };

  let activePreset: H3CameraPreset | 'free' = initialPreset;
  let camGoalPos: THREE.Vector3 | null = null;
  let camGoalTarget: THREE.Vector3 | null = null;
  let currentExploded = 0;
  let targetExploded = 0;
  let autoRotateEnabled = false;

  // Set initial camera directly without jump
  camera.position.set(...PRESET_POSITIONS[initialPreset]);
  camera.lookAt(orbitTargetRest);
  controls.update();

  function emitStatus() {
    onStatusChange?.({
      preset: activePreset,
      exploded: targetExploded,
      screenMode,
      autoRotate: autoRotateEnabled,
      tapePlaying,
      telemetrySwitches: [telemetryStates[0], telemetryStates[1]],
    });
  }

  // Cancel any scripted camera transition immediately when the user grabs the model!
  controls.addEventListener('start', () => {
    camGoalPos = null;
    camGoalTarget = null;
    if (activePreset !== 'free') {
      activePreset = 'free';
      emitStatus();
    }
    renderer.domElement.classList.add('is-grabbing');
  });
  controls.addEventListener('end', () => {
    renderer.domElement.classList.remove('is-grabbing');
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  // =========================================================================
  // RAYCASTING FOR TACTILE HARDWARE CLICKS (Throttled hover, zero drag clash)
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastHoverCheck = 0;

  function updatePointerNdc(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  const onPointerDown = (e: PointerEvent) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dist > 6) return; // Ignore orbit drags
    updatePointerNdc(e);
    raycaster.setFromCamera(_rayMouse, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0 && typeof hits[0].object.userData.onClick === 'function') {
      hits[0].object.userData.onClick();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;
    if (e.buttons !== 0) {
      onInteractHint?.(null);
      return;
    }
    updatePointerNdc(e);
    raycaster.setFromCamera(_rayMouse, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      renderer.domElement.style.cursor = 'pointer';
      onInteractHint?.(hits[0].object.userData.interactiveLabel || null);
    } else {
      renderer.domElement.style.cursor = 'grab';
      onInteractHint?.(null);
    }
  };

  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  // =========================================================================
  // RENDER SCHEDULER (On-demand coalesced + Software WebGL fence-paced loop)
  // =========================================================================
  let disposed = false;
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastFrameMs = performance.now();
  let elapsedSec = 0;

  function afterDraw(cb: () => void) {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepAnimation(dt: number): boolean {
    let stillAnimating = false;
    elapsedSec += dt;

    // Smooth camera preset glide
    if (camGoalPos && camGoalTarget) {
      const k = 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(camGoalPos, k);
      controls.target.lerp(camGoalTarget, k);
      if (
        camera.position.distanceTo(camGoalPos) < 0.01 &&
        controls.target.distanceTo(camGoalTarget) < 0.01
      ) {
        camera.position.copy(camGoalPos);
        controls.target.copy(camGoalTarget);
        camGoalPos = null;
        camGoalTarget = null;
      } else {
        stillAnimating = true;
      }
    }

    // Smooth exploded-view transition
    if (Math.abs(currentExploded - targetExploded) > 0.0008) {
      currentExploded = THREE.MathUtils.damp(currentExploded, targetExploded, 7.5, dt);
      if (Math.abs(currentExploded - targetExploded) <= 0.0008) {
        currentExploded = targetExploded;
      } else {
        stillAnimating = true;
      }
      explodableParts.forEach((p) => {
        _tmpVecA.copy(p.explodeDelta).multiplyScalar(currentExploded);
        p.group.position.copy(p.restPos).add(_tmpVecA);
      });
    }

    // Smooth tactile key depressions
    for (let i = 0; i < keyPressState.length; i++) {
      if (keyPressState[i] > 0.005) {
        keyPressState[i] = THREE.MathUtils.damp(keyPressState[i], 0, 12, dt);
        keyMeshes[i].position.z = 0.145 - keyPressState[i] * 0.022;
        stillAnimating = true;
      } else if (keyPressState[i] !== 0) {
        keyPressState[i] = 0;
        keyMeshes[i].position.z = 0.145;
      }
    }

    // Smooth rotary knob turn
    if (Math.abs(knobGroup.rotation.z - knobTargetRot) > 0.004) {
      knobGroup.rotation.z = THREE.MathUtils.damp(knobGroup.rotation.z, knobTargetRot, 10, dt);
      stillAnimating = true;
    }

    // Smooth telemetry switch flip
    for (let i = 0; i < toggleLevers.length; i++) {
      const targetAngle = telemetryStates[i] ? 0.38 : -0.38;
      if (Math.abs(toggleLevers[i].rotation.z - targetAngle) > 0.004) {
        toggleLevers[i].rotation.z = THREE.MathUtils.damp(
          toggleLevers[i].rotation.z,
          targetAngle,
          14,
          dt
        );
        stillAnimating = true;
      }
    }

    // Live cassette reel rotation when playing
    if (tapePlaying) {
      tapeReels[0].rotation.x += dt * 2.4;
      tapeReels[1].rotation.x += dt * 2.4;
      stillAnimating = true;
    }

    // Live oscilloscope screen update when in terminal mode
    if (screenMode === 'terminal') {
      drawScreenTexture(elapsedSec);
      stillAnimating = true;
    }

    if (autoRotateEnabled && !isSoftwareGl) {
      stillAnimating = true;
    }

    // Check if OrbitControls damping is still settling
    _tmpVecB.copy(camera.position);
    controls.update();
    if (!isSoftwareGl && _tmpVecB.distanceToSquared(camera.position) > 1e-8) {
      stillAnimating = true;
    }

    return stillAnimating;
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.06, Math.max(0.001, (now - lastFrameMs) * 0.001));
      lastFrameMs = now;

      const keepGoing = stepAnimation(dt);
      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (renderDirty || keepGoing) {
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  // Resize observer so the 3D viewport always fits cleanly
  const onResize = () => {
    if (disposed) return;
    const nw = host.clientWidth || window.innerWidth;
    const nh = host.clientHeight || window.innerHeight;
    if (nw <= 0 || nh <= 0) return;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
    requestRender();
  };
  window.addEventListener('resize', onResize);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  ro?.observe(host);

  // Pre-warm shaders on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  emitStatus();
  requestRender();

  // =========================================================================
  // PUBLIC CONTROL API
  // =========================================================================
  function setPreset(preset: H3CameraPreset) {
    activePreset = preset;
    camGoalPos = new THREE.Vector3(...PRESET_POSITIONS[preset]);
    camGoalTarget = orbitTargetRest.clone();
    emitStatus();
    requestRender();
  }

  function setExploded(amount: number) {
    targetExploded = THREE.MathUtils.clamp(amount, 0, 1);
    emitStatus();
    requestRender();
  }

  function setScreenMode(mode: H3ScreenMode) {
    screenMode = mode;
    drawScreenTexture(elapsedSec);
    emitStatus();
    requestRender();
  }

  function setAutoRotate(enabled: boolean) {
    autoRotateEnabled = enabled;
    controls.autoRotate = enabled && !isSoftwareGl;
    emitStatus();
    requestRender();
  }

  function toggleTape() {
    tapePlaying = !tapePlaying;
    emitStatus();
    requestRender();
  }

  function resetView() {
    targetExploded = 0;
    setAutoRotate(false);
    setPreset('iso');
  }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    window.removeEventListener('resize', onResize);
    ro?.disconnect();
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    controls.dispose();
    scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mt) => mt.dispose());
      }
    });
    [
      brushed.map,
      brushed.roughnessMap,
      frontLowerTex,
      pcbBackTex,
      pcbDeckTex,
      redTelemetryTex,
      cassetteFaceTex,
      qrLeftTex,
      qrBackTex,
      qrBaseTex,
      miniLcdTex,
      contactTex,
      screenTex,
      envRT.texture,
    ].forEach((tx) => tx.dispose());
    envRT.dispose();
    renderer.dispose();
  }

  return {
    setPreset,
    setExploded,
    setScreenMode,
    setAutoRotate,
    toggleTape,
    resetView,
    dispose,
  };
}
