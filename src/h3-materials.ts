import * as THREE from 'three';

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  metalnessMap?: THREE.CanvasTexture;
}

export interface H3MaterialLibrary {
  envRT: THREE.WebGLRenderTarget;
  disposables: Array<THREE.Texture | THREE.Material>;
  matBrushedAlum: THREE.MeshPhysicalMaterial;
  matAnodizedCharcoal: THREE.MeshPhysicalMaterial;
  matFrontLowerDeck: THREE.MeshPhysicalMaterial;
  matKnobFace: THREE.MeshPhysicalMaterial;
  matMatteBlackAbs: THREE.MeshPhysicalMaterial;
  matHeatsinkBlack: THREE.MeshStandardMaterial;
  matSatinBrass: THREE.MeshPhysicalMaterial;
  matChromeSteel: THREE.MeshPhysicalMaterial;
  matFootSteel: THREE.MeshPhysicalMaterial;
  matRedMetal: THREE.MeshPhysicalMaterial;
  matRedFace: THREE.MeshPhysicalMaterial;
  matCassetteGrey: THREE.MeshPhysicalMaterial;
  matCassetteFace: THREE.MeshPhysicalMaterial;
  matGreenPcbBack: THREE.MeshPhysicalMaterial;
  matGreenPcbDeck: THREE.MeshPhysicalMaterial;
  matChipBlack: THREE.MeshStandardMaterial;
  matGoldPin: THREE.MeshStandardMaterial;
  matDupontHousing: THREE.MeshStandardMaterial;
  matGreenLed: THREE.MeshStandardMaterial;
  matRedAccent: THREE.MeshPhysicalMaterial;
  matSilverVented: THREE.MeshPhysicalMaterial;
  matMiniLcd: THREE.MeshPhysicalMaterial;
  matQrLeft: THREE.MeshStandardMaterial;
  matQrBack: THREE.MeshStandardMaterial;
  matQrBase: THREE.MeshStandardMaterial;
  matContactShadow: THREE.MeshBasicMaterial;
  matMainScreen: THREE.MeshPhysicalMaterial;
  screenCanvas: HTMLCanvasElement;
  screenCtx: CanvasRenderingContext2D;
  screenTex: THREE.CanvasTexture;
  wireMaterials: THREE.MeshPhysicalMaterial[];
}

// Deterministic fast PRNG
function makeRng(seedInit: number): () => number {
  let s = seedInit % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Convert a grayscale height canvas into a true tangent-space NormalMap via Sobel operator
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  maxAniso: number,
  repeat = false
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const srcCtx = heightCanvas.getContext('2d')!;
  const src = srcCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d')!;
  const outImg = outCtx.createImageData(w, h);
  const dst = outImg.data;

  const sample = (x: number, y: number): number => {
    const cx = repeat ? ((x % w) + w) % w : Math.max(0, Math.min(w - 1, x));
    const cy = repeat ? ((y % h) + h) % h : Math.max(0, Math.min(h - 1, y));
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.anisotropy = maxAniso;
  return tex;
}

// =========================================================================
// CUSTOM PHOTOGRAPHIC DARK-STUDIO SOFTBOX ENVIRONMENT (HDR-like IBL)
// Replaces washed-out white RoomEnvironment with dark negative-fill studio
// walls + high-contrast overhead / key / rim photographic softbox strips!
// =========================================================================
export function createDarkStudioEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x090b0f);

  // Dark matte cyclorama enclosure so negative-fill shadows stay deep and sculpted
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(24, 16, 24),
    new THREE.MeshBasicMaterial({ color: 0x0d1015, side: THREE.BackSide })
  );
  envScene.add(room);

  const addSoftbox = (
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number],
    colorHex: number,
    intensity: number
  ) => {
    // Softbox panel with smooth studio diffuser falloff canvas
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 126);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.68, '#e8edf5');
    grad.addColorStop(1, '#11141a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;

    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: col, map, side: THREE.DoubleSide })
    );
    panel.position.set(...pos);
    panel.lookAt(...lookAt);
    envScene.add(panel);
    return map;
  };

  const tempMaps: THREE.Texture[] = [
    // Overhead elongated studio softbox (creates crisp top-bevel highlights)
    addSoftbox(9.5, 4.2, [0.2, 6.8, 1.8], [0, 0, 0], 0xf2f6ff, 3.8),
    // Front-left angled key softbox (produces the signature diagonal glass reflection!)
    addSoftbox(4.8, 7.2, [-6.4, 3.2, 6.2], [0, 0.8, 0], 0xfff6eb, 4.4),
    // Right rim strip (illuminates cassette deck, red box chamfers, and chrome antenna)
    addSoftbox(3.4, 8.2, [7.6, 2.8, 1.4], [0, 1.0, 0], 0xdce8ff, 3.4),
    // Rear-left cool edge kicker (separates exposed PCB & heatsinks from dark backdrop)
    addSoftbox(6.5, 5.2, [-3.4, 4.4, -7.8], [0, 1.0, 0], 0xc9ddff, 3.0),
    // Subtle lower bounce strip so underside fins & brass standoffs read clearly
    addSoftbox(10.0, 6.0, [0, -5.8, 3.2], [0, 0, 0], 0x454c58, 0.95),
  ];

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const envRT = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();

  tempMaps.forEach((m) => m.dispose());
  envScene.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    if (m.material) (m.material as THREE.Material).dispose();
  });

  return envRT;
}

// =========================================================================
// PROCEDURAL FULL-PBR TEXTURE GENERATORS
// =========================================================================
function createBrushedMetalPbr(
  maxAniso: number,
  baseStops: [string, string, string],
  seed: number,
  streakCount = 4600
): PbrTextureSet {
  const w = 512;
  const h = 512;
  const rnd = makeRng(seed);

  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctx = cMap.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, baseStops[0]);
  g.addColorStop(0.5, baseStops[1]);
  g.addColorStop(1, baseStops[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const cHeight = document.createElement('canvas');
  cHeight.width = w;
  cHeight.height = h;
  const hCtx = cHeight.getContext('2d')!;
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, w, h);

  const cRough = document.createElement('canvas');
  cRough.width = w;
  cRough.height = h;
  const rCtx = cRough.getContext('2d')!;
  rCtx.fillStyle = '#626262';
  rCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < streakCount; i++) {
    const y = rnd() * h;
    const x = rnd() * w;
    const len = 35 + rnd() * 260;
    const bright = rnd() > 0.48;
    const a = 0.02 + rnd() * 0.06;

    ctx.strokeStyle = bright ? `rgba(255,255,255,${a})` : `rgba(8,10,14,${a * 1.15})`;
    ctx.lineWidth = 0.6 + rnd() * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();

    const hv = bright ? Math.round(135 + rnd() * 45) : Math.round(80 + rnd() * 40);
    hCtx.strokeStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.lineWidth = 0.8;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x + len, y);
    hCtx.stroke();

    const rv = Math.round(68 + rnd() * 72);
    rCtx.strokeStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.lineWidth = 1.0;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + len, y);
    rCtx.stroke();
  }

  // Subtle machined micro-scuffs / patina blotches for photoreal realism
  for (let i = 0; i < 42; i++) {
    const sx = rnd() * w;
    const sy = rnd() * h;
    const sr = 10 + rnd() * 38;
    const grd = rCtx.createRadialGradient(sx, sy, 1, sx, sy, sr);
    const rv = Math.round(90 + rnd() * 70);
    grd.addColorStop(0, `rgba(${rv},${rv},${rv},0.28)`);
    grd.addColorStop(1, `rgba(${rv},${rv},${rv},0)`);
    rCtx.fillStyle = grd;
    rCtx.beginPath();
    rCtx.arc(sx, sy, sr, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAniso;

  const normalMap = heightCanvasToNormalTexture(cHeight, 1.35, maxAniso, true);

  return { map, normalMap, roughnessMap };
}

function createKnobLatheFacePbr(maxAniso: number): PbrTextureSet {
  const s = 512;
  const cx = s / 2;
  const cy = s / 2;
  const cMap = document.createElement('canvas');
  cMap.width = s;
  cMap.height = s;
  const ctx = cMap.getContext('2d')!;

  const cHeight = document.createElement('canvas');
  cHeight.width = s;
  cHeight.height = s;
  const hCtx = cHeight.getContext('2d')!;
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, s, s);

  const cRough = document.createElement('canvas');
  cRough.width = s;
  cRough.height = s;
  const rCtx = cRough.getContext('2d')!;
  rCtx.fillStyle = '#4c4c4c';
  rCtx.fillRect(0, 0, s, s);

  // Anisotropic radial brushed conical sheen
  const conic = ctx.createConicGradient(0.4, cx, cy);
  conic.addColorStop(0, '#727880');
  conic.addColorStop(0.18, '#a6adb6');
  conic.addColorStop(0.38, '#555b63');
  conic.addColorStop(0.58, '#959ca6');
  conic.addColorStop(0.78, '#4c525a');
  conic.addColorStop(1, '#727880');
  ctx.fillStyle = conic;
  ctx.fillRect(0, 0, s, s);

  // Fine concentric CNC lathe grooves
  for (let r = 8; r < 248; r += 2.6) {
    const shade = Math.sin(r * 1.8) * 0.5 + 0.5;
    ctx.strokeStyle = shade > 0.5 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    const hv = Math.round(98 + shade * 60);
    hCtx.strokeStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.lineWidth = 1.2;
    hCtx.beginPath();
    hCtx.arc(cx, cy, r, 0, Math.PI * 2);
    hCtx.stroke();
  }

  // Chamfer bright rim ring
  ctx.strokeStyle = 'rgba(236,242,248,0.45)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.stroke();

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.anisotropy = maxAniso;
  const normalMap = heightCanvasToNormalTexture(cHeight, 1.5, maxAniso, false);
  return { map, normalMap, roughnessMap };
}

function createFrontLowerDeckPbr(maxAniso: number): PbrTextureSet {
  const w = 1024;
  const h = 340;
  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctx = cMap.getContext('2d')!;

  const cHeight = document.createElement('canvas');
  cHeight.width = w;
  cHeight.height = h;
  const hCtx = cHeight.getContext('2d')!;
  hCtx.fillStyle = '#9a9a9a';
  hCtx.fillRect(0, 0, w, h);

  const cRough = document.createElement('canvas');
  cRough.width = w;
  cRough.height = h;
  const rCtx = cRough.getContext('2d')!;
  rCtx.fillStyle = '#5e5e5e';
  rCtx.fillRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#6a7078');
  grad.addColorStop(0.52, '#555b62');
  grad.addColorStop(1, '#444950');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal aluminum grain
  const rnd = makeRng(2029);
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const len = 40 + rnd() * 240;
    const a = 0.02 + rnd() * 0.045;
    ctx.strokeStyle = rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(8,10,14,${a})`;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y);
    ctx.stroke();
  }

  // Subtle recessed key tray troughs under the 4 mechanical keys
  const centers = [132, 280, 428, 576];
  const labels = ['SELECT', 'MENU', 'ENTER', 'BACK'];
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  labels.forEach((lbl, idx) => {
    const cx = centers[idx];
    // Etched crisp legend
    ctx.fillStyle = 'rgba(236, 240, 244, 0.9)';
    ctx.fillText(lbl, cx, 50);

    // Recessed key slot shadow & height indentation
    ctx.fillStyle = 'rgba(14, 16, 20, 0.65)';
    ctx.beginPath();
    ctx.roundRect(cx - 58, 68, 116, 42, 16);
    ctx.fill();

    hCtx.fillStyle = '#282828';
    hCtx.beginPath();
    hCtx.roundRect(cx - 58, 68, 116, 42, 16);
    hCtx.fill();
  });

  // 52 x 8 CNC-drilled micro-perforated speaker grille with true normal-map dimples!
  const cols = 52;
  const rows = 8;
  const startX = 76;
  const startY = 166;
  const dx = 11.75;
  const dy = 14.2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = startX + c * dx;
      const py = startY + r * dy;

      // Dark drilled acoustic hole
      ctx.fillStyle = '#090b0e';
      ctx.beginPath();
      ctx.arc(px, py, 3.25, 0, Math.PI * 2);
      ctx.fill();

      // Subtle machined chamfer highlight on lower lip
      ctx.strokeStyle = 'rgba(220, 228, 238, 0.24)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(px, py + 0.5, 3.6, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();

      // Deep hole in heightmap for real specular normal response
      const hGrad = hCtx.createRadialGradient(px, py, 1.5, px, py, 4.4);
      hGrad.addColorStop(0, '#080808');
      hGrad.addColorStop(0.7, '#222222');
      hGrad.addColorStop(1, '#9a9a9a');
      hCtx.fillStyle = hGrad;
      hCtx.beginPath();
      hCtx.arc(px, py, 4.4, 0, Math.PI * 2);
      hCtx.fill();

      // Holes are matte inside (high roughness)
      rCtx.fillStyle = '#e8e8e8';
      rCtx.beginPath();
      rCtx.arc(px, py, 3.4, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  // Recessed circular pocket around the rotary dial on the right
  ctx.strokeStyle = 'rgba(10,12,16,0.62)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(854, 174, 96, 0, Math.PI * 2);
  ctx.stroke();

  hCtx.strokeStyle = '#252525';
  hCtx.lineWidth = 10;
  hCtx.beginPath();
  hCtx.arc(854, 174, 96, 0, Math.PI * 2);
  hCtx.stroke();

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.anisotropy = maxAniso;
  const normalMap = heightCanvasToNormalTexture(cHeight, 2.6, maxAniso, false);
  return { map, normalMap, roughnessMap };
}

function createPhotorealPcbPbr(maxAniso: number, variant = 1): PbrTextureSet {
  const s = 1024;
  const rnd = makeRng(49157 * variant);

  const cMap = document.createElement('canvas');
  cMap.width = s;
  cMap.height = s;
  const ctx = cMap.getContext('2d')!;

  const cHeight = document.createElement('canvas');
  cHeight.width = s;
  cHeight.height = s;
  const hCtx = cHeight.getContext('2d')!;
  hCtx.fillStyle = '#6c6c6c';
  hCtx.fillRect(0, 0, s, s);

  const cRough = document.createElement('canvas');
  cRough.width = s;
  cRough.height = s;
  const rCtx = cRough.getContext('2d')!;
  // Satin-glossy epoxy solder-mask base
  rCtx.fillStyle = '#585858';
  rCtx.fillRect(0, 0, s, s);

  const cMetal = document.createElement('canvas');
  cMetal.width = s;
  cMetal.height = s;
  const mCtx = cMetal.getContext('2d')!;
  // Dielectric fiberglass substrate (low metalness) except where copper/gold/solder pads are exposed!
  mCtx.fillStyle = '#181818';
  mCtx.fillRect(0, 0, s, s);

  // Rich deep solder-mask gradient with subtle dark board-edge shading
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#1a5a32');
  g.addColorStop(0.5, '#154b2a');
  g.addColorStop(1, '#103b21');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Subtle woven FR-4 fiberglass micro-grid under solder mask
  ctx.strokeStyle = 'rgba(255,255,255,0.025)';
  ctx.lineWidth = 1;
  for (let i = 0; i < s; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
  }

  // Dense multi-lane 45° copper trace buses (visible in Albedo + raised in Normal + slight metallic glint!)
  for (let b = 0; b < 36; b++) {
    const lanes = 2 + Math.floor(rnd() * 4);
    const x0 = Math.floor(rnd() * 32) * 32;
    const y0 = Math.floor(rnd() * 32) * 32;
    const horiz = rnd() > 0.5;
    const len1 = (2 + Math.floor(rnd() * 7)) * 28;
    const diag = (1 + Math.floor(rnd() * 3)) * 24 * (rnd() > 0.5 ? 1 : -1);
    const len2 = (2 + Math.floor(rnd() * 6)) * 28;

    for (let l = 0; l < lanes; l++) {
      const off = l * 7;
      const drawTrace = (tCtx: CanvasRenderingContext2D, stroke: string, lw: number) => {
        tCtx.strokeStyle = stroke;
        tCtx.lineWidth = lw;
        tCtx.beginPath();
        if (horiz) {
          tCtx.moveTo(x0, y0 + off);
          tCtx.lineTo(x0 + len1, y0 + off);
          tCtx.lineTo(x0 + len1 + Math.abs(diag), y0 + off + diag);
          tCtx.lineTo(x0 + len1 + Math.abs(diag) + len2, y0 + off + diag);
        } else {
          tCtx.moveTo(x0 + off, y0);
          tCtx.lineTo(x0 + off, y0 + len1);
          tCtx.lineTo(x0 + off + diag, y0 + len1 + Math.abs(diag));
          tCtx.lineTo(x0 + off + diag, y0 + len1 + Math.abs(diag) + len2);
        }
        tCtx.stroke();
      };
      drawTrace(ctx, 'rgba(62, 162, 98, 0.55)', 2.8);
      drawTrace(hCtx, '#b2b2b2', 3.0);
      drawTrace(rCtx, '#3e3e3e', 2.8);
      drawTrace(mCtx, '#4c4c4c', 2.4);
    }
  }

  // Dense Gold-Plated Via Pads & Through-Holes (truly metallic in metalnessMap!)
  for (let i = 0; i < 340; i++) {
    const vx = 22 + rnd() * (s - 44);
    const vy = 22 + rnd() * (s - 44);
    const vr = 3.4 + rnd() * 2.2;

    ctx.fillStyle = '#d4b464';
    ctx.beginPath();
    ctx.arc(vx, vy, vr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#09180f';
    ctx.beginPath();
    ctx.arc(vx, vy, vr * 0.46, 0, Math.PI * 2);
    ctx.fill();

    // Raised gold pad, sunken drill hole
    hCtx.fillStyle = '#d4d4d4';
    hCtx.beginPath();
    hCtx.arc(vx, vy, vr, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.fillStyle = '#141414';
    hCtx.beginPath();
    hCtx.arc(vx, vy, vr * 0.48, 0, Math.PI * 2);
    hCtx.fill();

    // Shiny metallic gold ring
    mCtx.fillStyle = '#e8e8e8';
    mCtx.beginPath();
    mCtx.arc(vx, vy, vr, 0, Math.PI * 2);
    mCtx.fill();
    rCtx.fillStyle = '#2d2d2d';
    rCtx.beginPath();
    rCtx.arc(vx, vy, vr, 0, Math.PI * 2);
    rCtx.fill();
  }

  // High-density SMD resistor/capacitor solder footprints & silkscreen IC frames
  for (let i = 0; i < 75; i++) {
    const bx = 36 + rnd() * (s - 120);
    const by = 36 + rnd() * (s - 100);
    const isIc = i < 20;
    const bw = isIc ? 42 + rnd() * 88 : 14 + rnd() * 14;
    const bh = isIc ? 32 + rnd() * 72 : 8 + rnd() * 8;

    ctx.strokeStyle = 'rgba(232, 244, 236, 0.72)';
    ctx.lineWidth = isIc ? 2.0 : 1.3;
    ctx.strokeRect(bx, by, bw, bh);

    // Metallic silver-tin solder pads around each footprint
    const drawPad = (px: number, py: number, pw: number, ph: number) => {
      ctx.fillStyle = '#d8dee4';
      ctx.fillRect(px, py, pw, ph);
      hCtx.fillStyle = '#dcdcdc';
      hCtx.fillRect(px, py, pw, ph);
      mCtx.fillStyle = '#f0f0f0';
      mCtx.fillRect(px, py, pw, ph);
      rCtx.fillStyle = '#262626';
      rCtx.fillRect(px, py, pw, ph);
    };

    if (isIc) {
      for (let p = bx + 5; p < bx + bw - 6; p += 9) {
        drawPad(p, by - 6, 4.5, 5.5);
        drawPad(p, by + bh + 1, 4.5, 5.5);
      }
    } else {
      drawPad(bx - 5, by + 1, 5, bh - 2);
      drawPad(bx + bw, by + 1, 5, bh - 2);
    }
  }

  // Crisp White Technical Silkscreen Typography
  ctx.fillStyle = 'rgba(236, 246, 240, 0.85)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('FO9C // H3-MAINBOARD REV.04', 42, 50);
  ctx.fillText('UNIT 4 TELEMETRY BUS  [5V / 12V / GND]', 42, 988);
  ctx.font = '500 13px "JetBrains Mono", monospace';
  const tags = [
    'U14', 'U08', 'C22', 'R41', 'J03', 'JP1', 'CLK_24M', 'GND_REF',
    'BUS_A', 'TP04', 'L12', 'Q07', 'VREG_3V3', 'SPI_MISO', 'I2C_SDA',
  ];
  tags.forEach((tag, i) => {
    ctx.fillText(tag, 58 + ((i * 197) % 880), 120 + ((i * 149) % 810));
  });

  // Subtle ambient occlusion border vignette along board edges
  const edgeGrad = ctx.createRadialGradient(s / 2, s / 2, s * 0.36, s / 2, s / 2, s * 0.68);
  edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(1, 'rgba(4,12,7,0.34)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, s, s);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.anisotropy = maxAniso;
  const metalnessMap = new THREE.CanvasTexture(cMetal);
  metalnessMap.anisotropy = maxAniso;
  const normalMap = heightCanvasToNormalTexture(cHeight, 2.2, maxAniso, false);
  return { map, normalMap, roughnessMap, metalnessMap };
}

function drawQrCode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seedInit = 91
): void {
  ctx.fillStyle = '#eaedf0';
  ctx.fillRect(x, y, size, size);
  const cells = 15;
  const pad = size * 0.08;
  const inner = size - pad * 2;
  const cell = inner / cells;
  const rnd = makeRng(seedInit);

  const drawFinder = (gx: number, gy: number) => {
    ctx.fillStyle = '#121417';
    ctx.fillRect(x + pad + gx * cell, y + pad + gy * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#eaedf0';
    ctx.fillRect(x + pad + (gx + 1) * cell, y + pad + (gy + 1) * cell, 3 * cell, 3 * cell);
    ctx.fillStyle = '#121417';
    ctx.fillRect(x + pad + (gx + 2) * cell, y + pad + (gy + 2) * cell, cell, cell);
  };

  drawFinder(0, 0);
  drawFinder(cells - 5, 0);
  drawFinder(0, cells - 5);

  ctx.fillStyle = '#121417';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTL = r < 6 && c < 6;
      const inTR = r < 6 && c >= cells - 6;
      const inBL = r >= cells - 6 && c < 6;
      if (inTL || inTR || inBL) continue;
      if (rnd() > 0.47) {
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
  ctx.fillStyle = '#16181c';
  ctx.fillRect(0, 0, 256, 310);

  drawQrCode(ctx, 26, 20, 204, seed);

  ctx.fillStyle = '#dce0e5';
  ctx.font = '600 21px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(caption, 128, 266);

  ctx.fillStyle = 'rgba(220,224,229,0.52)';
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText('FO9C // H3-MOD', 128, 290);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createRedTelemetryFacePbr(maxAniso: number): PbrTextureSet {
  const w = 512;
  const h = 340;
  const rnd = makeRng(8821);

  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctx = cMap.getContext('2d')!;

  const cHeight = document.createElement('canvas');
  cHeight.width = w;
  cHeight.height = h;
  const hCtx = cHeight.getContext('2d')!;
  hCtx.fillStyle = '#888888';
  hCtx.fillRect(0, 0, w, h);

  const cRough = document.createElement('canvas');
  cRough.width = w;
  cRough.height = h;
  const rCtx = cRough.getContext('2d')!;
  rCtx.fillStyle = '#848484';
  rCtx.fillRect(0, 0, w, h);

  const cMetal = document.createElement('canvas');
  cMetal.width = w;
  cMetal.height = h;
  const mCtx = cMetal.getContext('2d')!;
  mCtx.fillStyle = '#383838';
  mCtx.fillRect(0, 0, w, h);

  // Industrial brick-red powder-coated aluminum gradient
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#993a28');
  g.addColorStop(0.55, '#832e20');
  g.addColorStop(1, '#6c2419');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Fine powder-coat hammer texture
  for (let i = 0; i < 3200; i++) {
    const px = rnd() * w;
    const py = rnd() * h;
    const bright = rnd() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,215,195,0.035)' : 'rgba(18,5,2,0.055)';
    ctx.fillRect(px, py, 2, 2);
    const hv = bright ? 152 : 114;
    hCtx.fillStyle = `rgb(${hv},${hv},${hv})`;
    hCtx.fillRect(px, py, 2, 2);
  }

  // Authentic chipped / worn bare-metal edge scuffs matching the turnaround!
  for (let i = 0; i < 90; i++) {
    const side = Math.floor(rnd() * 4);
    let sx = 0;
    let sy = 0;
    if (side === 0) {
      sx = rnd() * w;
      sy = rnd() * 12;
    } else if (side === 1) {
      sx = rnd() * w;
      sy = h - rnd() * 12;
    } else if (side === 2) {
      sx = rnd() * 12;
      sy = rnd() * h;
    } else {
      sx = w - rnd() * 12;
      sy = rnd() * h;
    }
    const sw = 3 + rnd() * 14;
    const sh = 2 + rnd() * 6;
    ctx.fillStyle = 'rgba(185, 190, 196, 0.42)';
    ctx.fillRect(sx, sy, sw, sh);
    mCtx.fillStyle = '#d4d4d4';
    mCtx.fillRect(sx, sy, sw, sh);
    rCtx.fillStyle = '#424242';
    rCtx.fillRect(sx, sy, sw, sh);
  }

  // Subtle recessed border seam
  ctx.strokeStyle = 'rgba(255,235,220,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  hCtx.strokeStyle = '#525252';
  hCtx.lineWidth = 3;
  hCtx.strokeRect(10, 10, w - 20, h - 20);

  // Switch legends
  ctx.fillStyle = 'rgba(248, 240, 232, 0.92)';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('INT', 102, 58);
  ctx.fillText('EXT', 186, 58);
  ctx.fillText('LINK', 256, 58);
  ctx.font = '500 12px "JetBrains Mono", monospace';
  ctx.fillText('ON', 102, 206);
  ctx.fillText('OFF', 186, 206);

  // Bottom silkscreen title
  ctx.textAlign = 'left';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(248, 242, 236, 0.94)';
  ctx.fillText('UNIT 4 / TELEMETRY', 34, 294);

  // Crisp QR badge on lower right
  drawQrCode(ctx, 396, 224, 80, 313);
  rCtx.fillStyle = '#9e9e9e';
  rCtx.fillRect(396, 224, 80, 80);

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.anisotropy = maxAniso;
  const metalnessMap = new THREE.CanvasTexture(cMetal);
  metalnessMap.anisotropy = maxAniso;
  const normalMap = heightCanvasToNormalTexture(cHeight, 1.4, maxAniso, false);
  return { map, normalMap, roughnessMap, metalnessMap };
}

function createCassetteDeckFacePbr(maxAniso: number): PbrTextureSet {
  const w = 640;
  const h = 460;
  const rnd = makeRng(7103);

  const cMap = document.createElement('canvas');
  cMap.width = w;
  cMap.height = h;
  const ctx = cMap.getContext('2d')!;

  const cHeight = document.createElement('canvas');
  cHeight.width = w;
  cHeight.height = h;
  const hCtx = cHeight.getContext('2d')!;
  hCtx.fillStyle = '#8a8a8a';
  hCtx.fillRect(0, 0, w, h);

  const cRough = document.createElement('canvas');
  cRough.width = w;
  cRough.height = h;
  const rCtx = cRough.getContext('2d')!;
  rCtx.fillStyle = '#9a9a9a';
  rCtx.fillRect(0, 0, w, h);

  // Vintage warm-olive metallic-grey ABS housing
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#7a7c75');
  g.addColorStop(0.5, '#686a64');
  g.addColorStop(1, '#555751');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 2400; i++) {
    const px = rnd() * w;
    const py = rnd() * h;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
    ctx.fillRect(px, py, 2, 1.5);
  }

  // Molded parting lines & right control channel divider (also in heightmap!)
  ctx.strokeStyle = 'rgba(16,18,20,0.58)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 604, 424);
  ctx.beginPath();
  ctx.moveTo(494, 18);
  ctx.lineTo(494, 442);
  ctx.moveTo(18, 286);
  ctx.lineTo(494, 286);
  ctx.stroke();

  hCtx.strokeStyle = '#282828';
  hCtx.lineWidth = 5;
  hCtx.strokeRect(18, 18, 604, 424);
  hCtx.beginPath();
  hCtx.moveTo(494, 18);
  hCtx.lineTo(494, 442);
  hCtx.moveTo(18, 286);
  hCtx.lineTo(494, 286);
  hCtx.stroke();

  // Recessed mechanical 3-digit counter window (`023`)
  ctx.fillStyle = '#121416';
  ctx.fillRect(352, 134, 98, 46);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(352, 134, 98, 46);
  ctx.fillStyle = '#e4e8e0';
  ctx.font = '700 27px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('023', 401, 166);

  hCtx.fillStyle = '#202020';
  hCtx.fillRect(352, 134, 98, 46);
  rCtx.fillStyle = '#242424';
  rCtx.fillRect(352, 134, 98, 46);

  // Crisp silkscreen instrumentation markings
  ctx.fillStyle = 'rgba(20, 22, 24, 0.88)';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('REC / MONITOR DECK', 346, 56);
  ctx.fillText('COUNTER', 352, 120);
  ctx.fillText('BIAS   NORM / CrO2', 346, 220);

  ctx.textAlign = 'center';
  ctx.fillText('GAIN', 562, 62);
  ctx.fillText('PHONES', 562, 206);
  ctx.fillText('LEVEL', 562, 314);
  ctx.fillText('TONE', 432, 314);

  const icons = ['REC', 'PLAY', 'REW', 'FF', 'STOP'];
  icons.forEach((ic, idx) => {
    ctx.fillStyle = idx === 0 ? '#a82e24' : 'rgba(20,22,24,0.88)';
    ctx.fillText(ic, 74 + idx * 58, 318);
  });

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;
  const roughnessMap = new THREE.CanvasTexture(cRough);
  roughnessMap.anisotropy = maxAniso;
  const normalMap = heightCanvasToNormalTexture(cHeight, 2.0, maxAniso, false);
  return { map, normalMap, roughnessMap };
}

function createMiniLcdTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 180;
  const ctx = c.getContext('2d')!;

  const g = ctx.createLinearGradient(0, 0, 0, 180);
  g.addColorStop(0, '#788270');
  g.addColorStop(1, '#626c5b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 180);

  ctx.strokeStyle = 'rgba(18, 24, 18, 0.52)';
  ctx.lineWidth = 12;
  ctx.strokeRect(4, 4, 504, 172);

  // Authentic segmented character matrix faint background cells
  ctx.fillStyle = 'rgba(18, 24, 18, 0.08)';
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillRect(26 + col * 29, 34 + row * 64, 22, 46);
    }
  }

  ctx.fillStyle = '#182118';
  ctx.font = '700 33px "JetBrains Mono", monospace';
  ctx.fillText('UNIT 4 / SYSTEM', 28, 72);
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('0081  12.4V  OK', 28, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 248);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.86)');
  grad.addColorStop(0.32, 'rgba(0, 0, 0, 0.56)');
  grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

// =========================================================================
// BUILD COMPLETE MATERIAL LIBRARY
// =========================================================================
export function createH3MaterialLibrary(
  renderer: THREE.WebGLRenderer,
  maxAniso: number
): H3MaterialLibrary {
  const envRT = createDarkStudioEnvironment(renderer);
  const disposables: Array<THREE.Texture | THREE.Material> = [];
  const track = <T extends THREE.Texture | THREE.Material>(item: T): T => {
    disposables.push(item);
    return item;
  };
  const trackSet = (set: PbrTextureSet): PbrTextureSet => {
    track(set.map);
    track(set.normalMap);
    track(set.roughnessMap);
    if (set.metalnessMap) track(set.metalnessMap);
    return set;
  };

  const brushedAlumSet = trackSet(
    createBrushedMetalPbr(maxAniso, ['#747a82', '#5f656d', '#494e56'], 1337, 4800)
  );
  const darkAnodizedSet = trackSet(
    createBrushedMetalPbr(maxAniso, ['#3b4048', '#2f343b', '#23272d'], 2411, 3200)
  );
  const steelFootSet = trackSet(
    createBrushedMetalPbr(maxAniso, ['#6a6e74', '#565a60', '#44474c'], 4109, 3600)
  );
  const knobFaceSet = trackSet(createKnobLatheFacePbr(maxAniso));
  const frontDeckSet = trackSet(createFrontLowerDeckPbr(maxAniso));
  const pcbBackSet = trackSet(createPhotorealPcbPbr(maxAniso, 1));
  const pcbDeckSet = trackSet(createPhotorealPcbPbr(maxAniso, 2));
  const redFaceSet = trackSet(createRedTelemetryFacePbr(maxAniso));
  const cassetteFaceSet = trackSet(createCassetteDeckFacePbr(maxAniso));

  const qrLeftTex = track(createQrDecalTexture(maxAniso, 'BATCH: SP04', 77));
  const qrBackTex = track(createQrDecalTexture(maxAniso, 'SN: H3-004', 142));
  const qrBaseTex = track(createQrDecalTexture(maxAniso, 'DECK: 04', 219));
  const miniLcdTex = track(createMiniLcdTexture(maxAniso));
  const contactTex = track(createContactShadowTexture());

  const matBrushedAlum = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc8cfd7,
      map: brushedAlumSet.map,
      normalMap: brushedAlumSet.normalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: brushedAlumSet.roughnessMap,
      metalness: 0.9,
      roughness: 0.34,
      anisotropy: 0.72,
      clearcoat: 0.14,
      clearcoatRoughness: 0.36,
      envMapIntensity: 1.25,
    })
  );

  const matAnodizedCharcoal = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x525862,
      map: darkAnodizedSet.map,
      normalMap: darkAnodizedSet.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: darkAnodizedSet.roughnessMap,
      metalness: 0.82,
      roughness: 0.38,
      anisotropy: 0.45,
      envMapIntensity: 1.15,
    })
  );

  const matFrontLowerDeck = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc8cfd6,
      map: frontDeckSet.map,
      normalMap: frontDeckSet.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: frontDeckSet.roughnessMap,
      metalness: 0.82,
      roughness: 0.36,
      anisotropy: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      envMapIntensity: 1.2,
    })
  );

  const matKnobFace = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd0d6de,
      map: knobFaceSet.map,
      normalMap: knobFaceSet.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: knobFaceSet.roughnessMap,
      metalness: 0.94,
      roughness: 0.24,
      anisotropy: 0.85,
      envMapIntensity: 1.35,
    })
  );

  const matMatteBlackAbs = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x181b20,
      normalMap: darkAnodizedSet.normalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
      metalness: 0.12,
      roughness: 0.72,
      clearcoat: 0.08,
      clearcoatRoughness: 0.65,
      envMapIntensity: 0.85,
    })
  );

  const matHeatsinkBlack = track(
    new THREE.MeshStandardMaterial({
      color: 0x13161b,
      roughnessMap: darkAnodizedSet.roughnessMap,
      metalness: 0.72,
      roughness: 0.42,
      envMapIntensity: 1.1,
    })
  );

  const matSatinBrass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc9b06e,
      normalMap: brushedAlumSet.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: brushedAlumSet.roughnessMap,
      metalness: 0.92,
      roughness: 0.3,
      anisotropy: 0.55,
      clearcoat: 0.16,
      clearcoatRoughness: 0.32,
      envMapIntensity: 1.35,
    })
  );

  const matChromeSteel = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xeaf0f6,
      metalness: 0.98,
      roughness: 0.12,
      clearcoat: 0.3,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5,
    })
  );

  const matFootSteel = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x767b82,
      map: steelFootSet.map,
      normalMap: steelFootSet.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: steelFootSet.roughnessMap,
      metalness: 0.84,
      roughness: 0.48,
      envMapIntensity: 1.15,
    })
  );

  const matRedMetal = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x8b3122,
      normalMap: redFaceSet.normalMap,
      normalScale: new THREE.Vector2(0.25, 0.25),
      metalness: 0.36,
      roughness: 0.54,
      clearcoat: 0.14,
      clearcoatRoughness: 0.52,
      envMapIntensity: 1.05,
    })
  );

  const matRedFace = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: redFaceSet.map,
      normalMap: redFaceSet.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: redFaceSet.roughnessMap,
      metalnessMap: redFaceSet.metalnessMap,
      metalness: 0.9,
      roughness: 0.72,
      clearcoat: 0.12,
      clearcoatRoughness: 0.48,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );

  const matCassetteGrey = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x6c6e68,
      normalMap: darkAnodizedSet.normalMap,
      normalScale: new THREE.Vector2(0.16, 0.16),
      metalness: 0.18,
      roughness: 0.64,
      envMapIntensity: 0.95,
    })
  );

  const matCassetteFace = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: cassetteFaceSet.map,
      normalMap: cassetteFaceSet.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: cassetteFaceSet.roughnessMap,
      metalness: 0.16,
      roughness: 0.68,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );

  const matGreenPcbBack = track(
    new THREE.MeshPhysicalMaterial({
      map: pcbBackSet.map,
      normalMap: pcbBackSet.normalMap,
      normalScale: new THREE.Vector2(0.68, 0.68),
      roughnessMap: pcbBackSet.roughnessMap,
      metalnessMap: pcbBackSet.metalnessMap,
      metalness: 0.95,
      roughness: 0.62,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.25,
    })
  );

  const matGreenPcbDeck = track(
    new THREE.MeshPhysicalMaterial({
      map: pcbDeckSet.map,
      normalMap: pcbDeckSet.normalMap,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: pcbDeckSet.roughnessMap,
      metalnessMap: pcbDeckSet.metalnessMap,
      metalness: 0.95,
      roughness: 0.64,
      clearcoat: 0.28,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.2,
    })
  );

  const matChipBlack = track(
    new THREE.MeshStandardMaterial({
      color: 0x15181d,
      metalness: 0.14,
      roughness: 0.56,
    })
  );

  const matGoldPin = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2c36b,
      metalness: 0.96,
      roughness: 0.2,
    })
  );

  const matDupontHousing = track(
    new THREE.MeshStandardMaterial({
      color: 0x17191d,
      metalness: 0.08,
      roughness: 0.64,
    })
  );

  const matGreenLed = track(
    new THREE.MeshStandardMaterial({
      color: 0x2ef07a,
      emissive: 0x22e86b,
      emissiveIntensity: 3.2,
      roughness: 0.15,
      metalness: 0.05,
    })
  );

  const matRedAccent = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xa42f24,
      metalness: 0.16,
      roughness: 0.5,
      clearcoat: 0.22,
    })
  );

  const matSilverVented = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x9aa0a8,
      map: brushedAlumSet.map,
      normalMap: brushedAlumSet.normalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: brushedAlumSet.roughnessMap,
      metalness: 0.86,
      roughness: 0.34,
      envMapIntensity: 1.2,
    })
  );

  const matMiniLcd = track(
    new THREE.MeshPhysicalMaterial({
      map: miniLcdTex,
      roughness: 0.24,
      metalness: 0.06,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );

  const makeQrMat = (tex: THREE.CanvasTexture) =>
    track(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.64,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );

  const matQrLeft = makeQrMat(qrLeftTex);
  const matQrBack = makeQrMat(qrBackTex);
  const matQrBase = makeQrMat(qrBaseTex);

  const matContactShadow = track(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    })
  );

  // Obsidian coated optical glass display (crisp diagonal softbox reflections!)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 640;
  screenCanvas.height = 420;
  const screenCtx = screenCanvas.getContext('2d')!;
  const screenTex = track(new THREE.CanvasTexture(screenCanvas));
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = maxAniso;

  const matMainScreen = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0c1015,
      map: screenTex,
      emissive: 0xffffff,
      emissiveMap: screenTex,
      emissiveIntensity: 0.0,
      metalness: 0.12,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      envMapIntensity: 1.65,
    })
  );

  const WIRE_COLORS = [
    0xd67432, // Burnt tangerine
    0x2f7bb5, // Steel cobalt
    0x2c9458, // Pine emerald
    0xd4ad46, // Ochre yellow
    0xab3b2e, // Oxide red
    0x262a31, // Matte charcoal
    0x8f8a7d, // Warm sand grey
  ];

  const wireMaterials = WIRE_COLORS.map((col) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.44,
        metalness: 0.06,
        clearcoat: 0.22,
        clearcoatRoughness: 0.48,
      })
    )
  );

  return {
    envRT,
    disposables,
    matBrushedAlum,
    matAnodizedCharcoal,
    matFrontLowerDeck,
    matKnobFace,
    matMatteBlackAbs,
    matHeatsinkBlack,
    matSatinBrass,
    matChromeSteel,
    matFootSteel,
    matRedMetal,
    matRedFace,
    matCassetteGrey,
    matCassetteFace,
    matGreenPcbBack,
    matGreenPcbDeck,
    matChipBlack,
    matGoldPin,
    matDupontHousing,
    matGreenLed,
    matRedAccent,
    matSilverVented,
    matMiniLcd,
    matQrLeft,
    matQrBack,
    matQrBase,
    matContactShadow,
    matMainScreen,
    screenCanvas,
    screenCtx,
    screenTex,
    wireMaterials,
  };
}
