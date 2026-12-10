/* ============================================================================
   fo9c — Locked Scheme 02: Crisp Film-Grain Organic Code Reveal
   - Separate tunable enter (hold) & exit (release) speed parameters
   - Retina-crisp, integer-pixel-snapped JetBrains Mono glyphs matching Hero DNA
   ============================================================================ */

export const PLATE_SPEED_CONFIG = {
  enterSec: 1.0, // 按住进入完整渲染耗时（秒）
  exitSec: 0.5,  // 松手退出复原耗时（秒）
};

const HEAVY_GLYPHS = ['█', '▓', '#', '@', '%'];
const MID_GLYPHS = ['&', '#', '=', '+', '*', '{', '}'];
const SOFT_GLYPHS = ['/', '\\', ';', ':', '-', '~', '(', ')'];
const LIGHT_GLYPHS = ['·', ':', '.'];
const SYNTAX_CHARS = '<>{}[]()/*+-=;:~';

interface SampleGrid {
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  w: number;
  h: number;
  rCol: Uint8Array;
  gCol: Uint8Array;
  bCol: Uint8Array;
  lum: Float32Array;
  edge: Float32Array;
  softNoise: Float32Array;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2D(x: number, y: number): number {
  let v = 0;
  let amp = 0.54;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    v += amp * valueNoise2D(x * freq, y * freq);
    freq *= 2.04;
    amp *= 0.48;
  }
  return v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function sampleImageToGrid(img: HTMLImageElement, w: number, h: number): SampleGrid | null {
  if (!img.complete || img.naturalWidth === 0 || w < 8 || h < 8) return null;

  const cw = w > 520 ? 9 : 8;
  const ch = w > 520 ? 12 : 11;
  const cols = Math.max(12, Math.ceil(w / cw));
  const rows = Math.max(12, Math.ceil(h / ch));

  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const natAspect = natW / natH;
  const boxAspect = w / h;

  let sx = 0;
  let sy = 0;
  let sw = natW;
  let sh = natH;

  if (natAspect > boxAspect) {
    sw = natH * boxAspect;
    sx = (natW - sw) * 0.5;
  } else {
    sh = natW / boxAspect;
    sy = (natH - sh) * 0.5;
  }

  try {
    octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
    const { data } = octx.getImageData(0, 0, cols, rows);
    const total = cols * rows;
    const rCol = new Uint8Array(total);
    const gCol = new Uint8Array(total);
    const bCol = new Uint8Array(total);
    const lum = new Float32Array(total);
    const edge = new Float32Array(total);
    const softNoise = new Float32Array(total);

    const seedOffset = (natW % 31) * 0.67;

    for (let r = 0; r < rows; r++) {
      const ny = r / rows;
      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        const i = r * cols + c;
        const idx = i * 4;
        const R = data[idx];
        const G = data[idx + 1];
        const B = data[idx + 2];
        rCol[i] = R;
        gCol[i] = G;
        bCol[i] = B;
        lum[i] = (0.299 * R + 0.587 * G + 0.114 * B) / 255;

        const wx = fbm2D(nx * 2.2 + seedOffset, ny * 2.2 + 1.3);
        const wy = fbm2D(nx * 2.2 + 5.1, ny * 2.2 + seedOffset);
        softNoise[i] = fbm2D(nx * 2.3 + wx * 1.15, ny * 2.3 + wy * 1.15);
      }
    }

    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        const tl = lum[(r - 1) * cols + (c - 1)];
        const tc = lum[(r - 1) * cols + c];
        const tr = lum[(r - 1) * cols + (c + 1)];
        const ml = lum[r * cols + (c - 1)];
        const mr = lum[r * cols + (c + 1)];
        const bl = lum[(r + 1) * cols + (c - 1)];
        const bc = lum[(r + 1) * cols + c];
        const br = lum[(r + 1) * cols + (c + 1)];
        const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        edge[r * cols + c] = Math.min(1, Math.hypot(gx, gy) * 1.45);
      }
    }

    return { cols, rows, cw, ch, w, h, rCol, gCol, bCol, lum, edge, softNoise };
  } catch {
    return null;
  }
}

function attachFilmCodeReveal(plate: HTMLElement): void {
  const foundImg = plate.querySelector<HTMLImageElement>('img');
  if (!foundImg) return;
  const img: HTMLImageElement = foundImg;
  img.draggable = false;

  const canvas = document.createElement('canvas');
  canvas.className = 'ed-code-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  plate.appendChild(canvas);

  const foundCtx = canvas.getContext('2d');
  if (!foundCtx) return;
  const ctx: CanvasRenderingContext2D = foundCtx;

  let grid: SampleGrid | null = null;
  let dpr = Math.min(window.devicePixelRatio || 1, 3);
  let width = 0;
  let height = 0;

  let isHolding = false;
  let activePointerId: number | null = null;
  let reveal = 0;
  let originX = 0.5;
  let originY = 0.5;

  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let holdTimer = 0;

  function ensureSampled(): boolean {
    const rect = plate.getBoundingClientRect();
    const nextW = Math.round(rect.width);
    const nextH = Math.round(rect.height);
    if (nextW < 8 || nextH < 8) return false;

    if (!grid || Math.abs(nextW - width) > 2 || Math.abs(nextH - height) > 2) {
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      grid = sampleImageToGrid(img, width, height);
    }
    return grid !== null;
  }

  function renderFrame(now: number): void {
    rafId = 0;
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    elapsed += dt;

    if (isHolding) {
      const enterDur = Math.max(0.05, PLATE_SPEED_CONFIG.enterSec);
      reveal = Math.min(1, reveal + dt / enterDur);
    } else {
      const exitDur = Math.max(0.04, PLATE_SPEED_CONFIG.exitSec);
      reveal = Math.max(0, reveal - dt / exitDur);
    }

    if (!isHolding && reveal <= 0.004) {
      reveal = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      plate.classList.remove('is-code-active');
      lastTime = 0;
      return;
    }

    if (!ensureSampled() || !grid) {
      if (isHolding) rafId = requestAnimationFrame(renderFrame);
      return;
    }

    const { cols, rows, cw, ch, w, h, rCol, gCol, bCol, lum, edge, softNoise } = grid;

    // Enter uses smooth S-curve; Exit uses direct zero-plateau ease-out so release feels immediately responsive
    const sweepVal = isHolding
      ? reveal * reveal * (3 - 2 * reveal)
      : Math.pow(reveal, 0.82);
    const masterFade = isHolding
      ? smoothstep(0.0, 0.20, reveal)
      : Math.min(1, reveal * 1.15);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Crisp integer font size & medium weight for sharp, legible Retina characters
    const fontSize = w > 520 ? 11 : 10;
    ctx.font = `500 ${fontSize}px "JetBrains Mono", "SF Mono", Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const slowTick = Math.floor(elapsed * 3.2);
    const sweep = sweepVal * 1.38;
    const halfCw = cw * 0.5;
    const halfCh = ch * 0.5;

    for (let r = 0; r < rows; r++) {
      const ny = r / rows;
      const cy = Math.round(r * ch + halfCh);
      const tileY = r * ch;
      for (let c = 0; c < cols; c++) {
        const nx = c / cols;
        const i = r * cols + c;

        const L = lum[i];
        const E = edge[i];
        const dist = Math.hypot(nx - originX, ny - originY);

        // Organic film-grain cross-dissolve field (soft fBM + highlight luminance + gentle radial bias)
        const field = softNoise[i] * 0.58 + (1 - L) * 0.26 + dist * 0.16;
        const cellMask = smoothstep(field - 0.30, field + 0.20, sweep) * masterFade;
        if (cellMask < 0.03) continue;

        const tileX = c * cw;
        const cx = Math.round(tileX + halfCw);

        // Clean deep graphite backing (0.91 max) so characters stay razor-sharp without blurry photo bleed
        const bgAlpha = cellMask * 0.91;
        ctx.fillStyle = `rgba(14, 15, 17, ${bgAlpha.toFixed(3)})`;
        ctx.fillRect(tileX, tileY, cw, ch);

        const signal = Math.min(1, Math.pow(L, 0.82) * 0.88 + E * 0.56);
        if (signal < 0.07) {
          if (((c + r) & 1) === 0 && cellMask > 0.4) {
            ctx.fillStyle = `rgba(130, 128, 124, ${(0.22 * cellMask).toFixed(2)})`;
            ctx.fillText('·', cx, cy);
          }
          continue;
        }

        const R = rCol[i];
        const G = gCol[i];
        const B = bCol[i];
        const frontier = cellMask * (1 - cellMask) * 4;
        const jit = hash2(c * 13.7, r * 29.3);
        const isMetab = jit < (0.045 + frontier * 0.20);

        let glyph: string;
        if (frontier > 0.62 && E > 0.18) {
          glyph = SYNTAX_CHARS[(c * 3 + r + slowTick) % SYNTAX_CHARS.length];
        } else if (signal > 0.72) {
          glyph = HEAVY_GLYPHS[(c * 3 + r + (isMetab ? slowTick : 0)) % HEAVY_GLYPHS.length];
        } else if (signal > 0.45) {
          glyph = MID_GLYPHS[(c + r * 3 + (isMetab ? slowTick : 0)) % MID_GLYPHS.length];
        } else if (signal > 0.22) {
          glyph = SOFT_GLYPHS[(c + r * 2 + (isMetab ? slowTick : 0)) % SOFT_GLYPHS.length];
        } else {
          if (((c + r) & 1) !== 0 && E < 0.14) continue;
          glyph = LIGHT_GLYPHS[(c + r) % LIGHT_GLYPHS.length];
        }

        // Preserve subtle warm original color tone with high crispness & contrast
        const cr = Math.min(255, Math.round(R * 0.62 + 104));
        const cg = Math.min(255, Math.round(G * 0.62 + 102));
        const cb = Math.min(255, Math.round(B * 0.60 + 96));
        const glyphAlpha = Math.min(0.98, (0.36 + signal * 0.66) * cellMask);
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${glyphAlpha.toFixed(2)})`;
        ctx.fillText(glyph, cx, cy);
      }
    }

    if (isHolding || reveal > 0.005) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function startLoop(): void {
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function releaseNow(): void {
    window.clearTimeout(holdTimer);
    activePointerId = null;
    if (isHolding) {
      isHolding = false;
      startLoop();
    }
  }

  plate.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    const rect = plate.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      originX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      originY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    }
    ensureSampled();

    window.clearTimeout(holdTimer);
    if (e.pointerType === 'mouse') {
      try {
        plate.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      isHolding = true;
      plate.classList.add('is-code-active');
      startLoop();
    } else {
      holdTimer = window.setTimeout(() => {
        if (activePointerId !== e.pointerId) return;
        isHolding = true;
        plate.classList.add('is-code-active');
        startLoop();
      }, 60);
    }
  });

  plate.addEventListener('pointerup', (e: PointerEvent) => {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    releaseNow();
  });

  plate.addEventListener('pointercancel', releaseNow);
  plate.addEventListener('lostpointercapture', releaseNow);
  plate.addEventListener('pointerleave', (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !plate.hasPointerCapture(e.pointerId)) {
      releaseNow();
    }
  });
  plate.addEventListener('contextmenu', (e) => {
    if (isHolding) e.preventDefault();
  });

  // Safety release if window loses focus while holding
  window.addEventListener('blur', releaseNow);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      grid = null;
    });
    ro.observe(plate);
  }
}

function bootPlateCodeReveal(): void {
  const plates = document.querySelectorAll<HTMLElement>('.ed-tall-plate, .ed-short-plate');
  plates.forEach(attachFilmCodeReveal);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootPlateCodeReveal);
} else {
  bootPlateCodeReveal();
}
