/* ============================================================================
   fo9c — Press-and-Hold Code-Rendering Reveal Engine for Editorial Plates
   Press and hold any showcase image (.ed-tall-plate / .ed-short-plate) to
   dissolve the photograph 1:1 into the homepage's living ASCII/code glyph matrix
   expanding radially from the pointer with an emerald syntax frontier.
   ============================================================================ */

const HEAVY_GLYPHS = ['█', '▓', '#', '@', '%'];
const MID_GLYPHS = ['&', '#', '=', '+', '*', '{', '}'];
const SOFT_GLYPHS = ['/', '\\', ';', ':', '-', '~', '(', ')'];
const LIGHT_GLYPHS = ['·', ':', '.', '\''];
const SYNTAX_CHARS = '<>{}[]()/*+-=;:_~^|01';

interface SampleGrid {
  cols: number;
  rows: number;
  cw: number;
  ch: number;
  w: number;
  h: number;
  lum: Float32Array;
  edge: Float32Array;
}

function pseudo(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function sampleImageToGrid(
  img: HTMLImageElement,
  w: number,
  h: number
): SampleGrid | null {
  if (!img.complete || img.naturalWidth === 0 || w < 8 || h < 8) return null;

  const cw = w > 520 ? 7.5 : 6.5;
  const ch = w > 520 ? 11.0 : 9.5;
  const cols = Math.max(12, Math.ceil(w / cw));
  const rows = Math.max(12, Math.ceil(h / ch));

  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return null;

  // Compute exact object-fit: cover source crop so code glyphs lock 1:1 with the photo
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
    const lum = new Float32Array(total);
    const edge = new Float32Array(total);

    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      lum[i] = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
    }

    // Sobel edge magnitude so typography, hardware silhouettes & architectural lines glow sharply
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
        edge[r * cols + c] = Math.min(1.0, Math.hypot(gx, gy) * 1.45);
      }
    }

    return { cols, rows, cw, ch, w, h, lum, edge };
  } catch {
    return null;
  }
}

function attachCodeHoldEffect(plate: HTMLElement): void {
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
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;

  let isHolding = false;
  let progress = 0; // 0 = pure photograph, 1 = full code-rendered matrix
  let originX = 0.5;
  let originY = 0.5;
  let pointerX = 0.5;
  let pointerY = 0.5;
  let activePointerId: number | null = null;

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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    // Smooth asymmetric hold-to-code expansion & release-to-photo recovery
    const target = isHolding ? 1 : 0;
    const speed = isHolding ? 4.8 : 5.6;
    progress += (target - progress) * (1 - Math.exp(-speed * dt));

    if (!isHolding && progress < 0.004) {
      progress = 0;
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

    const { cols, rows, cw, ch, w, h, lum, edge } = grid;
    const ox = originX * w;
    const oy = originY * h;
    const pxCur = pointerX * w;
    const pyCur = pointerY * h;

    // Max distance from origin to farthest corner so radius = 1 covers entire plate
    const maxR = Math.max(
      Math.hypot(ox, oy),
      Math.hypot(w - ox, oy),
      Math.hypot(ox, h - oy),
      Math.hypot(w - ox, h - oy)
    );
    const waveBand = Math.max(44, maxR * 0.13);
    const activeRadius = progress * (maxR + waveBand);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Clip dark-room code backing to expanding radial aperture from press point
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, Math.max(0, activeRadius), 0, Math.PI * 2);
    ctx.clip();

    // Deep dark-room graphite backdrop matching #121212
    const bgAlpha = Math.min(0.97, 0.25 + progress * 0.78);
    ctx.fillStyle = `rgba(14, 15, 17, ${bgAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    // Subtle scan/matrix micro-tick tempo mirroring homepage Genesis engine
    const slowTick = Math.floor(elapsed * 4.5);
    const fastTick = Math.floor(elapsed * 14.0);
    const fontSize = Math.max(8, Math.round(ch * 0.88));
    ctx.font = `500 ${fontSize}px "JetBrains Mono", "SF Mono", Menlo, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const wakeRadius = Math.max(84, Math.min(w, h) * 0.22);

    for (let r = 0; r < rows; r++) {
      const cy = r * ch + ch * 0.5;
      for (let c = 0; c < cols; c++) {
        const cx = c * cw + cw * 0.5;
        const distOrigin = Math.hypot(cx - ox, cy - oy);
        if (distOrigin > activeRadius) continue;

        const idx = r * cols + c;
        const L = lum[idx];
        const E = edge[idx];

        // Distance inside the expanding frontier (0 at edge -> 1 deep inside)
        const dEdge = activeRadius - distOrigin;
        const frontier = Math.max(0, 1 - dEdge / waveBand);
        const cellAlpha = Math.min(1, dEdge / (waveBand * 0.42));

        // Pointer wake while dragging during hold
        const distPtr = Math.hypot(cx - pxCur, cy - pyCur);
        const wake = isHolding ? Math.max(0, 1 - distPtr / wakeRadius) : 0;

        // Luminous value + crisp edge emphasis (tailored for dark-room #121212 ground)
        const signal = Math.min(1, Math.pow(L, 0.86) * 0.86 + E * 0.58 + frontier * 0.26 + wake * 0.16);
        if (signal < 0.08 && frontier < 0.25) continue;

        const jit = pseudo(c * 13.7 + r * 29.3);
        const isSpark = frontier > 0.46 || (wake > 0.48 && E > 0.16);
        const isMetab = jit < (0.08 + frontier * 0.55 + wake * 0.35);

        let glyph: string;
        if (isSpark) {
          glyph = SYNTAX_CHARS[(c * 3 + r * 5 + fastTick) % SYNTAX_CHARS.length];
        } else if (signal > 0.76) {
          glyph = HEAVY_GLYPHS[(c * 3 + r + (isMetab ? slowTick : 0)) % HEAVY_GLYPHS.length];
        } else if (signal > 0.50) {
          glyph = MID_GLYPHS[(c + r * 3 + (isMetab ? slowTick : 0)) % MID_GLYPHS.length];
        } else if (signal > 0.26) {
          glyph = SOFT_GLYPHS[(c + r * 2 + (isMetab ? slowTick : 0)) % SOFT_GLYPHS.length];
        } else {
          if (((c + r) & 1) !== 0 && E < 0.14 && frontier < 0.2) continue;
          glyph = LIGHT_GLYPHS[(c + r) % LIGHT_GLYPHS.length];
        }

        if (frontier > 0.42 || (wake > 0.52 && E > 0.20)) {
          const emAlpha = Math.min(1, (0.58 + frontier * 0.42 + wake * 0.3) * cellAlpha);
          ctx.fillStyle = `rgba(34, 197, 94, ${emAlpha.toFixed(2)})`;
        } else if (signal > 0.76) {
          const a = Math.min(0.96, (0.78 + (signal - 0.76) * 0.8) * cellAlpha);
          ctx.fillStyle = `rgba(244, 242, 238, ${a.toFixed(2)})`;
        } else if (signal > 0.50) {
          const a = Math.min(0.82, (0.48 + (signal - 0.50) * 1.1) * cellAlpha);
          ctx.fillStyle = `rgba(226, 224, 218, ${a.toFixed(2)})`;
        } else if (signal > 0.26) {
          const a = Math.min(0.56, (0.24 + (signal - 0.26) * 1.0) * cellAlpha);
          ctx.fillStyle = `rgba(184, 182, 176, ${a.toFixed(2)})`;
        } else {
          const a = Math.min(0.32, 0.22 * cellAlpha);
          ctx.fillStyle = `rgba(128, 126, 122, ${a.toFixed(2)})`;
        }

        ctx.fillText(glyph, cx, cy);
      }
    }

    // Crisp breathing emerald cursor block at pointer while holding (signature fo9c mark)
    if (isHolding && progress > 0.18) {
      const breath = 0.38 + 0.62 * (0.5 + 0.5 * Math.cos(elapsed * 4.2));
      ctx.fillStyle = `rgba(34, 197, 94, ${(breath * progress).toFixed(2)})`;
      ctx.shadowColor = 'rgba(34, 197, 94, 0.75)';
      ctx.shadowBlur = 10;
      ctx.fillRect(pxCur - 3, pyCur - 5.5, 6, 11);
      ctx.shadowBlur = 0;
    }

    ctx.restore();

    if (isHolding || progress > 0.004) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function startLoop(): void {
    if (!rafId) {
      lastTime = 0;
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function updateCoords(e: PointerEvent, setOrigin: boolean): void {
    const rect = plate.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    pointerX = nx;
    pointerY = ny;
    if (setOrigin) {
      originX = nx;
      originY = ny;
    }
  }

  function beginHold(e: PointerEvent): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    updateCoords(e, true);
    ensureSampled();

    // Slight touch-safe delay (60ms) so fast vertical page scrolls on touch don't misfire; instant for mouse
    window.clearTimeout(holdTimer);
    if (e.pointerType === 'mouse') {
      try {
        plate.setPointerCapture(e.pointerId);
      } catch {
        // ignore if capture unavailable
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
      }, 65);
    }
  }

  function moveHold(e: PointerEvent): void {
    if (activePointerId !== e.pointerId) return;
    updateCoords(e, false);
  }

  function endHold(e: PointerEvent): void {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    window.clearTimeout(holdTimer);
    activePointerId = null;
    if (isHolding) {
      isHolding = false;
      startLoop();
    }
  }

  plate.addEventListener('pointerdown', beginHold);
  plate.addEventListener('pointermove', moveHold);
  plate.addEventListener('pointerup', endHold);
  plate.addEventListener('pointercancel', endHold);
  plate.addEventListener('lostpointercapture', () => {
    window.clearTimeout(holdTimer);
    activePointerId = null;
    if (isHolding) {
      isHolding = false;
      startLoop();
    }
  });
  plate.addEventListener('contextmenu', (e) => {
    if (isHolding) e.preventDefault();
  });

  // Invalidate cached sample grid on resize
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      grid = null;
    });
    ro.observe(plate);
  }
}

function bootPlateCodeReveal(): void {
  const plates = document.querySelectorAll<HTMLElement>('.ed-tall-plate, .ed-short-plate');
  plates.forEach(attachCodeHoldEffect);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootPlateCodeReveal);
} else {
  bootPlateCodeReveal();
}
