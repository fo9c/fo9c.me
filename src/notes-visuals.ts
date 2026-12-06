import type { VisualKey } from './notes-data';

export type BackdropMode = 'laminar' | 'cascade' | 'ripple';

export interface NotesBackdropController {
  setMode: (mode: BackdropMode) => void;
  setDarkness: (t: number) => void;
  setScrollRatio: (s: number) => void;
  setTopic: (topic: string) => void;
  destroy: () => void;
}

/**
 * Pure Ultra-Fine Borderless Micro-Square Luminance Field for Notes.
 *
 * Visual Language:
 *  - Delicate 12px borderless micro-square matrix (8.5px tiles, zero wireframe edges,
 *    zero letters or text inside cells), feathered softly to 0% opacity at viewport edges.
 *  - Silky, invisible flow ribbons glide across the matrix, smoothly activating
 *    multi-level tonal shifts (warm-charcoal ink shadow + paper-light highlight relief +
 *    sparse Emerald Signal #16A34A leading micro-squares) with velvety exponential decay.
 *  - Gentle pointer proximity ripple softly awakens nearby micro-squares.
 *
 * Sub-modes:
 *  - 'laminar' : Silky horizontal micro-square luminance ribbons drifting silently across Warm Paper
 *  - 'cascade' : Orthogonal horizontal + vertical micro-square pulses blooming softly at intersections
 *  - 'ripple'  : Slow diagonal light-shadow tides sweeping across the fine square fabric
 */
export function mountNotesBackdrop(
  canvas: HTMLCanvasElement,
  initialMode: BackdropMode = 'laminar'
): NotesBackdropController {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      setMode: () => {},
      setDarkness: () => {},
      setScrollRatio: () => {},
      setTopic: () => {},
      destroy: () => {}
    };
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  interface StreamPulse {
    axis: 'h' | 'v';
    line: number; // row if 'h', col if 'v'
    pos: number; // float column if 'h', float row if 'v'
    speed: number; // cells per second
    length: number; // tail length in cells
    thickness: number; // 0 = 1px ribbon, 1 = soft 3-cell wide ribbon
    polarity: 1 | -1; // 1 = dark tonal wake, -1 = luminous paper highlight wake
    isSignal: boolean;
    intensity: number;
  }

  const CELL = 12;
  const GAP = 3.2;
  const TILE = CELL - GAP;

  let width = 1280;
  let height = 800;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cols = 108;
  let rows = 68;
  let mode: BackdropMode = initialMode;
  let darkness = 0;
  let scrollRatio = 0;
  let topicBoost = 1.0;
  let t = 0;
  let lastTime = performance.now();
  let rafId = 0;
  let destroyed = false;

  // Dual luminance fields: dark shade energy, light highlight relief, and emerald accent energy
  let shade = new Float32Array(1);
  let glow = new Float32Array(1);
  let signal = new Float32Array(1);
  let cellPhase = new Float32Array(1);
  let pulses: StreamPulse[] = [];

  const pointer = {
    x: -9999,
    y: -9999,
    sx: -9999,
    sy: -9999,
    active: false
  };

  function makePulse(axis: 'h' | 'v', stagger = false): StreamPulse {
    const maxLine = axis === 'h' ? Math.max(4, rows - 4) : Math.max(4, cols - 4);
    const maxPos = axis === 'h' ? cols : rows;
    const length = axis === 'h' ? 14 + Math.floor(Math.random() * 26) : 10 + Math.floor(Math.random() * 18);
    const isSignal = Math.random() < 0.16;
    const polarity: 1 | -1 = Math.random() < 0.72 ? 1 : -1;
    return {
      axis,
      line: 2 + Math.floor(Math.random() * (maxLine - 2)),
      pos: stagger
        ? Math.random() * (maxPos + length) - length * 0.5
        : -length - Math.random() * 24,
      speed: axis === 'h' ? 9 + Math.random() * 13 : 6.5 + Math.random() * 9.5,
      length,
      thickness: Math.random() < 0.35 ? 1 : 0,
      polarity,
      isSignal,
      intensity: 0.55 + Math.random() * 0.45
    };
  }

  function seedPulses() {
    pulses = [];
    const hCount = Math.max(18, Math.min(34, Math.floor(rows * 0.42)));
    for (let i = 0; i < hCount; i++) {
      pulses.push(makePulse('h', true));
    }
    const vCount = Math.max(10, Math.min(20, Math.floor(cols * 0.16)));
    for (let i = 0; i < vCount; i++) {
      pulses.push(makePulse('v', true));
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    height = Math.max(320, Math.floor(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(width / CELL) + 1;
    rows = Math.ceil(height / CELL) + 1;
    const total = cols * rows;
    shade = new Float32Array(total);
    glow = new Float32Array(total);
    signal = new Float32Array(total);
    cellPhase = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      // Deterministic micro-variation so adjacent idle tiles feel like fine woven linen/grain
      const hash = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      cellPhase[i] = hash - Math.floor(hash);
    }
    seedPulses();
  }

  function onPointerMove(e: PointerEvent) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (!pointer.active) {
      pointer.sx = e.clientX;
      pointer.sy = e.clientY;
    }
    pointer.active = true;
  }

  function onPointerLeave() {
    pointer.active = false;
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  resize();

  const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

  function stampCell(
    c: number,
    r: number,
    power: number,
    polarity: 1 | -1,
    sigPower: number
  ) {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return;
    const idx = r * cols + c;
    if (polarity === 1) {
      if (power > shade[idx]) shade[idx] = power;
    } else {
      if (power > glow[idx]) glow[idx] = power;
    }
    if (sigPower > signal[idx]) signal[idx] = sigPower;
  }

  function step(now: number) {
    if (destroyed) return;
    rafId = requestAnimationFrame(step);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    if (!prefersReduced) t += dt;

    if (pointer.active) {
      pointer.sx += (pointer.x - pointer.sx) * 0.16;
      pointer.sy += (pointer.y - pointer.sy) * 0.16;
    }

    // 1. Smooth phosphor-like exponential decay across the micro-square field
    const decayShade = Math.exp(-dt * (mode === 'ripple' ? 1.45 : 2.05));
    const decayGlow = Math.exp(-dt * 1.85);
    const decaySignal = Math.exp(-dt * 2.5);
    const total = cols * rows;
    for (let i = 0; i < total; i++) {
      shade[i] *= decayShade;
      glow[i] *= decayGlow;
      signal[i] *= decaySignal;
      if (shade[i] < 0.004) shade[i] = 0;
      if (glow[i] < 0.004) glow[i] = 0;
      if (signal[i] < 0.004) signal[i] = 0;
    }

    // 2. Advance invisible stream ribbons and imprint pure tonal light/dark values on micro-squares
    if (!prefersReduced) {
      for (let pIdx = 0; pIdx < pulses.length; pIdx++) {
        const pk = pulses[pIdx];
        if (pk.axis === 'v' && mode === 'laminar') continue;
        if (mode === 'ripple' && pIdx % 2 === 0) continue;

        pk.pos += pk.speed * topicBoost * dt;
        const limit = pk.axis === 'h' ? cols + pk.length + 4 : rows + pk.length + 4;
        if (pk.pos > limit) {
          pulses[pIdx] = makePulse(pk.axis, false);
          continue;
        }

        const head = Math.floor(pk.pos);
        const len = pk.length;
        for (let k = 0; k < len; k++) {
          const coord = head - k;
          const c = pk.axis === 'h' ? coord : pk.line;
          const r = pk.axis === 'h' ? pk.line : coord;
          if (c < 0 || c >= cols || r < 0 || r >= rows) continue;

          const falloff = 1 - k / len;
          // Crisp head with velvety exponential tail
          const localPower = Math.pow(falloff, 1.55) * pk.intensity;
          const idx = r * cols + c;
          const isCrossBloom = mode === 'cascade' && shade[idx] > 0.36 && k < 5;
          const sigVal =
            (pk.isSignal && k < 4) || isCrossBloom
              ? Math.min(1, falloff * 1.1)
              : 0;

          stampCell(c, r, localPower, pk.polarity, sigVal);

          // Soft 1-cell lateral bleed for delicate anti-aliased light/shadow ribbons
          if (pk.thickness > 0 && k < len * 0.65) {
            const bleed = localPower * 0.42;
            const sigBleed = sigVal * 0.32;
            if (pk.axis === 'h') {
              stampCell(c, r - 1, bleed, pk.polarity, sigBleed);
              stampCell(c, r + 1, bleed, pk.polarity, sigBleed);
            } else {
              stampCell(c - 1, r, bleed, pk.polarity, sigBleed);
              stampCell(c + 1, r, bleed, pk.polarity, sigBleed);
            }
          }
        }
      }
    }

    // 3. Soft circular cursor ripple across fine micro-squares
    if (pointer.active) {
      const pc = Math.floor(pointer.sx / CELL);
      const pr = Math.floor(pointer.sy / CELL);
      const rad = 9;
      for (let oy = -rad; oy <= rad; oy++) {
        const r = pr + oy;
        if (r < 0 || r >= rows) continue;
        for (let ox = -rad; ox <= rad; ox++) {
          const c = pc + ox;
          if (c < 0 || c >= cols) continue;
          const dist = Math.hypot(ox, oy);
          if (dist > rad) continue;
          const u = 1 - dist / rad;
          const lift = u * u * 0.62;
          const idx = r * cols + c;
          if (lift > shade[idx]) shade[idx] = lift;
          if (dist < 2.6) {
            signal[idx] = Math.max(signal[idx], (1 - dist / 2.6) * 0.68);
          }
        }
      }
    }

    // 4. Render Pure Borderless Micro-Square Matrix (ZERO borders, ZERO text/characters)
    ctx!.clearRect(0, 0, width, height);

    const isPureWhite = document.documentElement.dataset.paper !== 'warm';
    const inkR = Math.round(lerp(isPureWhite ? 15 : 18, 242, darkness));
    const inkG = Math.round(lerp(isPureWhite ? 17 : 19, 239, darkness));
    const inkB = Math.round(lerp(isPureWhite ? 22 : 21, 233, darkness));

    // Highlight micro-square: warm ivory sheen on Warm Paper, cool pale mist on Pure White
    const hiR = Math.round(lerp(isPureWhite ? 226 : 255, 255, darkness));
    const hiG = Math.round(lerp(isPureWhite ? 229 : 254, 252, darkness));
    const hiB = Math.round(lerp(isPureWhite ? 235 : 250, 248, darkness));

    const accentR = darkness > 0.48 ? 34 : 22;
    const accentG = darkness > 0.48 ? 197 : 163;
    const accentB = darkness > 0.48 ? 94 : 74;

    const scrollPhase = scrollRatio * 5.2;
    const halfGap = GAP * 0.5;

    for (let r = 0; r < rows; r++) {
      const y = r * CELL + halfGap;
      const ny = (r * CELL + CELL * 0.5) / height;
      const fadeY = Math.min(1, ny / 0.08, (1 - ny) / 0.08);
      if (fadeY <= 0.015) continue;

      for (let c = 0; c < cols; c++) {
        const x = c * CELL + halfGap;
        const nx = (c * CELL + CELL * 0.5) / width;
        const fadeX = Math.min(1, nx / 0.05, (1 - nx) / 0.05);
        const edgeFade = fadeX * fadeY;
        if (edgeFade <= 0.015) continue;

        const idx = r * cols + c;
        let dVal = shade[idx];
        let lVal = glow[idx];
        const sVal = signal[idx];
        const micro = cellPhase[idx];

        // Gentle organic interference tide breathing silently through the micro-squares
        const wave1 = 0.5 + 0.5 * Math.sin(c * 0.095 - r * 0.065 - t * 0.85 + scrollPhase);
        const wave2 = 0.5 + 0.5 * Math.cos(c * 0.055 + r * 0.085 + t * 0.42);
        const tide = wave1 * 0.65 + wave2 * 0.35;

        if (mode === 'ripple') {
          const crest = Math.pow(tide, 3.0);
          dVal = Math.max(dVal, crest * 0.58);
          if (tide < 0.32) {
            lVal = Math.max(lVal, (0.32 - tide) * 1.45);
          }
        }

        // Whisper-delicate resting micro-tile lattice (no lines, just ultra-fine tone variation)
        const baseAlpha = lerp(isPureWhite ? 0.016 : 0.018, 0.024, darkness) * (0.45 + micro * 0.35 + tide * 0.45);

        if (sVal > 0.09) {
          const sigAlpha = (sVal * lerp(0.18, 0.24, darkness) + baseAlpha) * edgeFade;
          ctx!.fillStyle = `rgba(${accentR}, ${accentG}, ${accentB}, ${sigAlpha.toFixed(3)})`;
          ctx!.fillRect(x, y, TILE, TILE);
        } else if (lVal > dVal && lVal > 0.05) {
          // Subtle contrasting micro-square (gentle light/dark relief on both Pure White and Warm Paper)
          const hiGain = isPureWhite ? lerp(0.28, 0.14, darkness) : lerp(0.55, 0.14, darkness);
          const hiAlpha = Math.min(0.68, lVal * hiGain) * edgeFade;
          ctx!.fillStyle = `rgba(${hiR}, ${hiG}, ${hiB}, ${hiAlpha.toFixed(3)})`;
          ctx!.fillRect(x, y, TILE, TILE);
        } else {
          // Subtle darker-than-paper micro-square activated by drifting stream
          const shadeAlpha = (baseAlpha + dVal * lerp(isPureWhite ? 0.10 : 0.115, 0.16, darkness)) * edgeFade;
          if (shadeAlpha > 0.008) {
            ctx!.fillStyle = `rgba(${inkR}, ${inkG}, ${inkB}, ${shadeAlpha.toFixed(3)})`;
            ctx!.fillRect(x, y, TILE, TILE);
          }
        }
      }
    }
  }

  rafId = requestAnimationFrame(step);

  return {
    setMode(nextMode: BackdropMode) {
      mode = nextMode;
    },
    setDarkness(val: number) {
      darkness = Math.max(0, Math.min(1, val));
    },
    setScrollRatio(s: number) {
      scrollRatio = Math.max(0, Math.min(1, s));
    },
    setTopic(topic: string) {
      if (topic === '物理动效') topicBoost = 1.28;
      else if (topic === '视觉工程') topicBoost = 1.16;
      else if (topic === '色彩哲学') topicBoost = 0.85;
      else topicBoost = 1.0;
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    }
  };
}

export interface FigureOptions {
  mode: 'preview' | 'interactive';
  theme?: 'light' | 'dark';
}

/**
 * Mounts a bespoke, real animated/interactive diagram or data chart for any of the 7 essays.
 * Returns a cleanup callback to stop rAF loops when unmounted.
 */
export function mountNoteFigure(
  container: HTMLElement,
  visualKey: VisualKey,
  options: FigureOptions
): () => void {
  const cleanups: Array<() => void> = [];
  const isInteractive = options.mode === 'interactive';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  container.innerHTML = '';

  const setupHiDpiCanvas = (canvas: HTMLCanvasElement, fallbackW: number, fallbackH: number) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width || fallbackW));
      const h = Math.max(120, Math.floor(rect.height || fallbackH));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };
    const dims = resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    cleanups.push(() => ro.disconnect());
    return {
      ctx,
      getDims: () => ({
        w: canvas.width / Math.min(window.devicePixelRatio || 1, 2),
        h: canvas.height / Math.min(window.devicePixelRatio || 1, 2)
      }),
      initial: dims
    };
  };

  if (visualKey === 'halftone') {
    let pitch = 5.0;
    let sparkleRate = 3.2;

    container.innerHTML = `
      <div class="nf-stage ${isInteractive ? 'is-interactive' : 'is-preview'}">
        <canvas class="nf-canvas" aria-label="Micro-dot halftone shader diagram"></canvas>
        ${
          isInteractive
            ? `
          <div class="nf-controls">
            <label class="nf-ctrl">
              <span>点阵间距 Pitch</span>
              <input type="range" min="3.5" max="8.0" step="0.5" value="5.0" data-ctrl="pitch" />
              <output class="tabular" data-out="pitch">5.0px</output>
            </label>
            <label class="nf-ctrl">
              <span>翡翠信号密度</span>
              <input type="range" min="0" max="8" step="0.4" value="3.2" data-ctrl="sparkle" />
              <output class="tabular" data-out="sparkle">3.2%</output>
            </label>
          </div>
        `
            : ''
        }
      </div>
    `;

    const canvas = container.querySelector('canvas')!;
    const setup = setupHiDpiCanvas(canvas, 560, isInteractive ? 240 : 210);
    if (setup) {
      const { ctx, getDims } = setup;
      let t = 0;
      let raf = 0;

      if (isInteractive) {
        const pitchIn = container.querySelector<HTMLInputElement>('[data-ctrl="pitch"]');
        const sparkIn = container.querySelector<HTMLInputElement>('[data-ctrl="sparkle"]');
        const pitchOut = container.querySelector<HTMLOutputElement>('[data-out="pitch"]');
        const sparkOut = container.querySelector<HTMLOutputElement>('[data-out="sparkle"]');
        pitchIn?.addEventListener('input', () => {
          pitch = parseFloat(pitchIn.value);
          if (pitchOut) pitchOut.textContent = `${pitch.toFixed(1)}px`;
        });
        sparkIn?.addEventListener('input', () => {
          sparkleRate = parseFloat(sparkIn.value);
          if (sparkOut) sparkOut.textContent = `${sparkleRate.toFixed(1)}%`;
        });
      }

      const hash = (x: number, y: number) => {
        const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
        return s - Math.floor(s);
      };

      const draw = () => {
        raf = requestAnimationFrame(draw);
        if (!prefersReduced) t += 0.022;
        const { w, h } = getDims();

        ctx.fillStyle = '#F3F1EC';
        ctx.fillRect(0, 0, w, h);

        const step = Math.max(4, pitch * 1.45);
        const cols = Math.ceil(w / step);
        const rows = Math.ceil(h / step);
        const thresh = 1 - sparkleRate / 100;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * step + step * 0.5;
            const y = r * step + step * 0.5;
            const nx = x / w;
            const ny = y / h;
            const warp =
              Math.sin(nx * 5.2 + t * 0.9 + Math.cos(ny * 4.1 - t * 0.6)) * 0.16 +
              Math.sin(nx * 11.4 - t * 1.2) * 0.05;
            const m = Math.max(0, Math.min(1, (nx + warp - 0.18) / 0.64));
            const radius = m * step * 0.56;

            if (radius > 0.35) {
              const isSpark = m > 0.24 && m < 0.74 && hash(c + Math.floor(t * 2), r) > thresh;
              ctx.fillStyle = isSpark ? '#22C55E' : '#141518';
              ctx.beginPath();
              ctx.arc(x, y, Math.min(step * 0.52, radius), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        ctx.fillStyle = 'rgba(18,19,21,0.58)';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText('WARM PAPER #F3F1EC', 12, h - 12);
        ctx.fillStyle = 'rgba(243,241,236,0.72)';
        ctx.textAlign = 'right';
        ctx.fillText('DARK ROOM #141518', w - 12, h - 12);
        ctx.textAlign = 'left';
      };

      raf = requestAnimationFrame(draw);
      cleanups.push(() => cancelAnimationFrame(raf));
    }
  } else if (visualKey === 'spring') {
    let omega = 15.5;
    let target = 1.0;
    let springPos = 0.0;
    let springVel = 0.0;
    let bezStart = 0.0;
    let bezElapsed = 0.0;
    const bezDur = 0.55;
    let autoTimer = 0;

    const springHist: number[] = Array(140).fill(0);
    const bezHist: number[] = Array(140).fill(0);

    container.innerHTML = `
      <div class="nf-stage ${isInteractive ? 'is-interactive' : 'is-preview'}">
        <canvas class="nf-canvas" aria-label="Critically damped spring vs cubic bezier simulator"></canvas>
        ${
          isInteractive
            ? `
          <div class="nf-controls">
            <button type="button" class="nf-btn" data-act="interrupt">中途打断目标 (Interrupt)</button>
            <label class="nf-ctrl">
              <span>固有频率 ω</span>
              <input type="range" min="8" max="26" step="0.5" value="15.5" data-ctrl="omega" />
              <output class="tabular" data-out="omega">15.5</output>
            </label>
          </div>
        `
            : ''
        }
      </div>
    `;

    const canvas = container.querySelector('canvas')!;
    const setup = setupHiDpiCanvas(canvas, 560, isInteractive ? 240 : 210);
    if (setup) {
      const { ctx, getDims } = setup;
      let raf = 0;

      const triggerInterrupt = () => {
        bezStart = bezHist[bezHist.length - 1];
        bezElapsed = 0;
        target = target > 0.5 ? 0.12 : 0.92;
      };

      if (isInteractive) {
        container.querySelector('[data-act="interrupt"]')?.addEventListener('click', triggerInterrupt);
        const omegaIn = container.querySelector<HTMLInputElement>('[data-ctrl="omega"]');
        const omegaOut = container.querySelector<HTMLOutputElement>('[data-out="omega"]');
        omegaIn?.addEventListener('input', () => {
          omega = parseFloat(omegaIn.value);
          if (omegaOut) omegaOut.textContent = omega.toFixed(1);
        });
      }

      const easeOutExpo = (u: number) => (u >= 1 ? 1 : 1 - Math.pow(2, -9 * u));

      const draw = () => {
        raf = requestAnimationFrame(draw);
        const dt = 0.016;
        autoTimer += dt;
        if (autoTimer > (isInteractive ? 2.4 : 1.75)) {
          autoTimer = 0;
          triggerInterrupt();
        }

        springVel += ((target - springPos) * omega * omega - 2 * omega * springVel) * dt;
        springPos += springVel * dt;

        bezElapsed = Math.min(bezDur, bezElapsed + dt);
        const bezVal = bezStart + (target - bezStart) * easeOutExpo(bezElapsed / bezDur);

        springHist.push(springPos);
        springHist.shift();
        bezHist.push(bezVal);
        bezHist.shift();

        const { w, h } = getDims();
        ctx.fillStyle = '#121316';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(242, 239, 233, 0.06)';
        ctx.lineWidth = 1;
        for (let gy = 36; gy < h - 24; gy += 36) {
          ctx.beginPath();
          ctx.moveTo(16, gy);
          ctx.lineTo(w - 16, gy);
          ctx.stroke();
        }

        const padX = 24;
        const padY = 34;
        const plotW = w - padX * 2 - 48;
        const plotH = h - padY * 2;
        const toY = (v: number) => padY + (1 - v) * plotH;

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(242, 239, 233, 0.22)';
        ctx.beginPath();
        ctx.moveTo(padX, toY(target));
        ctx.lineTo(padX + plotW, toY(target));
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = 'rgba(242, 239, 233, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        bezHist.forEach((v, idx) => {
          const x = padX + (idx / (bezHist.length - 1)) * plotW;
          const y = toY(v);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        springHist.forEach((v, idx) => {
          const x = padX + (idx / (springHist.length - 1)) * plotW;
          const y = toY(v);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        const trackX = padX + plotW + 24;
        ctx.strokeStyle = 'rgba(242,239,233,0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(trackX, padY);
        ctx.lineTo(trackX, padY + plotH);
        ctx.stroke();

        ctx.fillStyle = 'rgba(242,239,233,0.55)';
        ctx.fillRect(trackX - 8, toY(bezVal) - 2, 6, 4);
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.arc(trackX + 6, toY(springPos), 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '500 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#22C55E';
        ctx.fillText(`SPRING (ω=${omega.toFixed(1)}, v=${springVel.toFixed(2)})`, 16, 18);
        ctx.fillStyle = 'rgba(242, 239, 233, 0.5)';
        ctx.textAlign = 'right';
        ctx.fillText('CUBIC-BEZIER (VELOCITY CLIFF)', w - 16, 18);
        ctx.textAlign = 'left';
      };

      raf = requestAnimationFrame(draw);
      cleanups.push(() => cancelAnimationFrame(raf));
    }
  } else if (visualKey === 'oasis') {
    const stages = [
      { label: '01 原始高精度模型', mb: 48.0, pct: 100, note: 'Uncompressed GLB · 4K PNG' },
      { label: '02 法线加权减面 (-74%)', mb: 12.4, pct: 25.8, note: 'Weighted Normals + Lightmap' },
      { label: '03 Draco 14-bit 量化', mb: 4.1, pct: 8.5, note: 'Quantized Mesh Buffers' },
      {
        label: '04 KTX2 UASTC 最终交付',
        mb: 2.71,
        pct: 5.6,
        note: 'Geo 0.84 + Tex 1.62 + Anim 0.25',
        accent: true
      }
    ];

    container.innerHTML = `
      <div class="nf-stage nf-oasis-grid ${isInteractive ? 'is-interactive' : 'is-preview'}">
        <div class="nf-waterfall">
          <div class="nf-wf-head tabular">
            <span>OASIS 资产管线压缩漏斗</span>
            <span class="nf-emerald">-94.4% 体积</span>
          </div>
          ${stages
            .map(
              (s) => `
            <div class="nf-wf-row ${s.accent ? 'is-accent' : ''}">
              <div class="nf-wf-meta">
                <span>${s.label}</span>
                <span class="tabular">${s.mb.toFixed(s.mb < 3 ? 2 : 1)} MB</span>
              </div>
              <div class="nf-wf-track">
                <div class="nf-wf-bar" style="width:${Math.max(4, s.pct)}%"></div>
              </div>
              ${isInteractive ? `<div class="nf-wf-sub">${s.note}</div>` : ''}
            </div>
          `
            )
            .join('')}
        </div>
        <div class="nf-oasis-wire">
          <canvas class="nf-canvas" aria-label="Isometric brutalist monolith wireframe"></canvas>
        </div>
      </div>
    `;

    const canvas = container.querySelector('canvas')!;
    const setup = setupHiDpiCanvas(canvas, 220, isInteractive ? 230 : 210);
    if (setup) {
      const { ctx, getDims } = setup;
      let rot = 0.55;
      let raf = 0;

      const boxes = [
        { cx: 0, cy: 0, cz: 0, sx: 1.25, sy: 0.32, sz: 0.95 },
        { cx: -0.18, cy: 0.45, cz: 0.06, sx: 0.72, sy: 0.88, sz: 0.62 },
        { cx: 0.34, cy: 0.32, cz: -0.12, sx: 0.46, sy: 0.58, sz: 0.52 },
        { cx: -0.1, cy: 0.98, cz: 0.04, sx: 0.42, sy: 0.28, sz: 0.38 }
      ];
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];

      const draw = () => {
        raf = requestAnimationFrame(draw);
        if (!prefersReduced) rot += 0.006;
        const { w, h } = getDims();
        ctx.fillStyle = '#121316';
        ctx.fillRect(0, 0, w, h);

        const grad = ctx.createLinearGradient(0, h, 0, 0);
        grad.addColorStop(0, 'rgba(34, 197, 94, 0.12)');
        grad.addColorStop(0.5, 'rgba(243, 241, 236, 0.02)');
        grad.addColorStop(1, 'rgba(18, 19, 22, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        const scale = Math.min(w, h) * 0.36;
        const cosR = Math.cos(rot);
        const sinR = Math.sin(rot);
        const tilt = 0.48;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        const proj = (x: number, y: number, z: number) => {
          const rx = x * cosR - z * sinR;
          const rz = x * sinR + z * cosR;
          const py = y * cosT - rz * sinT;
          return {
            x: w * 0.5 + rx * scale,
            y: h * 0.68 - py * scale
          };
        };

        boxes.forEach((b, bi) => {
          const hx = b.sx * 0.5;
          const hy = b.sy * 0.5;
          const hz = b.sz * 0.5;
          const verts = [
            proj(b.cx - hx, b.cy - hy, b.cz - hz),
            proj(b.cx + hx, b.cy - hy, b.cz - hz),
            proj(b.cx + hx, b.cy - hy, b.cz + hz),
            proj(b.cx - hx, b.cy - hy, b.cz + hz),
            proj(b.cx - hx, b.cy + hy, b.cz - hz),
            proj(b.cx + hx, b.cy + hy, b.cz - hz),
            proj(b.cx + hx, b.cy + hy, b.cz + hz),
            proj(b.cx - hx, b.cy + hy, b.cz + hz)
          ];

          ctx.strokeStyle = bi === 3 ? '#22C55E' : 'rgba(242, 239, 233, 0.45)';
          ctx.lineWidth = bi === 3 ? 1.4 : 1;
          ctx.beginPath();
          edges.forEach(([a, c]) => {
            ctx.moveTo(verts[a].x, verts[a].y);
            ctx.lineTo(verts[c].x, verts[c].y);
          });
          ctx.stroke();
        });

        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(242,239,233,0.52)';
        ctx.fillText('2.71 MB · EXP FOG', 10, h - 10);
      };

      raf = requestAnimationFrame(draw);
      cleanups.push(() => cancelAnimationFrame(raf));
    }
  } else if (visualKey === 'spatial') {
    const nodes = [
      { id: 'rule-1', x: 18, y: 24, label: '三色宪法规则', kind: 'rule', tokens: 380, parents: [] as string[] },
      { id: 'rule-2', x: 18, y: 70, label: '排版网格约束', kind: 'rule', tokens: 420, parents: [] as string[] },
      { id: 'card-a', x: 52, y: 26, label: '草图方案 A', kind: 'card', tokens: 860, parents: ['rule-1'] },
      { id: 'card-b', x: 52, y: 72, label: '草图方案 B', kind: 'card', tokens: 910, parents: ['rule-1', 'rule-2'] },
      { id: 'branch', x: 84, y: 49, label: '并行合成视图', kind: 'out', tokens: 640, parents: ['card-a', 'card-b'] }
    ];
    let selected = new Set<string>(['card-a', 'branch']);

    const renderGraph = () => {
      const activeIds = new Set<string>(selected);
      nodes.forEach((n) => {
        if (selected.has(n.id)) n.parents.forEach((p) => activeIds.add(p));
      });
      const usedTokens = nodes.filter((n) => activeIds.has(n.id)).reduce((s, n) => s + n.tokens, 0);
      const pct = Math.min(100, Math.round((usedTokens / 4096) * 100));

      const edgesSvg = nodes
        .flatMap((n) =>
          n.parents.map((pid) => {
            const p = nodes.find((x) => x.id === pid)!;
            const active = activeIds.has(n.id) && activeIds.has(pid);
            return `<line x1="${p.x}%" y1="${p.y}%" x2="${n.x}%" y2="${n.y}%" stroke="${
              active ? '#22C55E' : 'rgba(242,239,233,0.16)'
            }" stroke-width="${active ? '1.8' : '1'}" stroke-dasharray="${
              active ? 'none' : '3 3'
            }" />`;
          })
        )
        .join('');

      container.innerHTML = `
        <div class="nf-stage nf-spatial-box ${isInteractive ? 'is-interactive' : 'is-preview'}">
          <div class="nf-spatial-canvas">
            <svg class="nf-spatial-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${edgesSvg}</svg>
            ${nodes
              .map((n) => {
                const isSel = selected.has(n.id);
                const isUp = !isSel && activeIds.has(n.id);
                return `
                  <button type="button" class="nf-sp-node ${isSel ? 'is-sel' : ''} ${isUp ? 'is-up' : ''}" data-node="${n.id}" style="left:${n.x}%;top:${n.y}%">
                    <span class="nf-sp-title">${n.label}</span>
                    <span class="nf-sp-tok tabular">${n.tokens}t</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="nf-spatial-bar tabular">
            <span>局部上下文切片: <strong>${usedTokens}</strong> / 4,096 tok (${pct}%)</span>
            <span>${isInteractive ? '点击节点切换框选' : '线性历史节省 62%'}</span>
          </div>
        </div>
      `;

      if (isInteractive) {
        container.querySelectorAll<HTMLButtonElement>('[data-node]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.node!;
            if (selected.has(id) && selected.size > 1) selected.delete(id);
            else selected.add(id);
            renderGraph();
          });
        });
      }
    };
    renderGraph();
  } else if (visualKey === 'reflow') {
    let p = 0.65;
    let autoPlay = !isInteractive;

    container.innerHTML = `
      <div class="nf-stage nf-reflow-box ${isInteractive ? 'is-interactive' : 'is-preview'}">
        <div class="nf-reflow-top">
          <div class="nf-shell-track">
            <div class="nf-shell-demo" data-shell>
              <span>fo9c</span>
              <span>Works · Lab · Notes</span>
              <span class="tabular" data-p-read>p=0.65</span>
            </div>
          </div>
          <div class="nf-reflow-metrics tabular">
            <div class="nf-bar-row">
              <span>传统 Layout+Paint</span>
              <div class="nf-mini-track"><div class="nf-mini-fill is-slow" style="width:86%"></div></div>
              <span>14.2 ms</span>
            </div>
            <div class="nf-bar-row">
              <span>单壳体 Composite</span>
              <div class="nf-mini-track"><div class="nf-mini-fill is-fast" style="width:11%"></div></div>
              <span class="nf-emerald">1.8 ms</span>
            </div>
          </div>
        </div>
        ${
          isInteractive
            ? `
          <div class="nf-controls">
            <label class="nf-ctrl">
              <span>变形标量 p ∈ [0, 1]</span>
              <input type="range" min="0" max="1" step="0.01" value="0.65" data-ctrl="p" />
              <output class="tabular" data-out="p">0.65</output>
            </label>
            <span class="nf-clip-readout tabular" data-clip>inset(10px 62px 9px round 15px)</span>
          </div>
        `
            : ''
        }
      </div>
    `;

    const shell = container.querySelector<HTMLElement>('[data-shell]');
    const pRead = container.querySelector<HTMLElement>('[data-p-read]');
    const pIn = container.querySelector<HTMLInputElement>('[data-ctrl="p"]');
    const pOut = container.querySelector<HTMLOutputElement>('[data-out="p"]');
    const clipOut = container.querySelector<HTMLElement>('[data-clip]');

    const applyP = (val: number) => {
      const topI = 10 * val;
      const sideI = 56 * val;
      const rad = Math.max(0.01, 22 * val);
      if (shell) {
        shell.style.clipPath = `inset(${topI.toFixed(1)}px ${sideI.toFixed(1)}px ${topI.toFixed(
          1
        )}px ${sideI.toFixed(1)}px round ${rad.toFixed(2)}px)`;
      }
      if (pRead) pRead.textContent = `p=${val.toFixed(2)}`;
      if (pOut) pOut.textContent = val.toFixed(2);
      if (clipOut)
        clipOut.textContent = `inset(${topI.toFixed(1)}px ${sideI.toFixed(1)}px round ${rad.toFixed(2)}px)`;
    };

    pIn?.addEventListener('input', () => {
      autoPlay = false;
      p = parseFloat(pIn.value);
      applyP(p);
    });

    let t = 0;
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (autoPlay && !prefersReduced) {
        t += 0.02;
        p = 0.5 + Math.sin(t) * 0.48;
        applyP(p);
      }
    };
    applyP(p);
    if (autoPlay) raf = requestAnimationFrame(tick);
    cleanups.push(() => cancelAnimationFrame(raf));
  } else if (visualKey === 'palette') {
    container.innerHTML = `
      <div class="nf-stage nf-palette-box ${isInteractive ? 'is-interactive' : 'is-preview'}">
        <div class="nf-pal-bars">
          <div class="nf-pal-col is-paper" style="flex: 60">
            <span class="nf-pal-pct tabular">60%</span>
            <span class="nf-pal-name">Warm Paper</span>
            <span class="nf-pal-hex tabular">#F3F1EC</span>
          </div>
          <div class="nf-pal-col is-dark" style="flex: 30">
            <span class="nf-pal-pct tabular">30%</span>
            <span class="nf-pal-name">Dark Room</span>
            <span class="nf-pal-hex tabular">#16171A</span>
          </div>
          <div class="nf-pal-col is-green" style="flex: 10">
            <span class="nf-pal-pct tabular">10%</span>
            <span class="nf-pal-name">Signal</span>
            <span class="nf-pal-hex tabular">#22C55E</span>
          </div>
        </div>
        <div class="nf-pal-matrix tabular">
          <span>Ink / Paper · 16.8:1 AAA</span>
          <span>Paper / Dark · 15.9:1 AAA</span>
          <span>Emerald / Dark · 8.1:1 AAA</span>
        </div>
      </div>
    `;
  } else if (visualKey === 'brdf') {
    let roughness = 0.34;
    let bevel = 1.4;

    container.innerHTML = `
      <div class="nf-stage ${isInteractive ? 'is-interactive' : 'is-preview'}">
        <canvas class="nf-canvas" aria-label="Micro-bevel and GGX roughness specular lobe simulator"></canvas>
        ${
          isInteractive
            ? `
          <div class="nf-controls">
            <label class="nf-ctrl">
              <span>粗糙度 Roughness</span>
              <input type="range" min="0.08" max="0.82" step="0.02" value="0.34" data-ctrl="rough" />
              <output class="tabular" data-out="rough">0.34</output>
            </label>
            <label class="nf-ctrl">
              <span>微倒角 Bevel</span>
              <input type="range" min="0.1" max="2.4" step="0.1" value="1.4" data-ctrl="bevel" />
              <output class="tabular" data-out="bevel">1.4mm</output>
            </label>
          </div>
        `
            : ''
        }
      </div>
    `;

    const canvas = container.querySelector('canvas')!;
    const setup = setupHiDpiCanvas(canvas, 560, isInteractive ? 236 : 210);
    if (setup) {
      const { ctx, getDims } = setup;
      let t = 0;
      let raf = 0;

      if (isInteractive) {
        const rIn = container.querySelector<HTMLInputElement>('[data-ctrl="rough"]');
        const bIn = container.querySelector<HTMLInputElement>('[data-ctrl="bevel"]');
        const rOut = container.querySelector<HTMLOutputElement>('[data-out="rough"]');
        const bOut = container.querySelector<HTMLOutputElement>('[data-out="bevel"]');
        rIn?.addEventListener('input', () => {
          roughness = parseFloat(rIn.value);
          if (rOut) rOut.textContent = roughness.toFixed(2);
        });
        bIn?.addEventListener('input', () => {
          bevel = parseFloat(bIn.value);
          if (bOut) bOut.textContent = `${bevel.toFixed(1)}mm`;
        });
      }

      const draw = () => {
        raf = requestAnimationFrame(draw);
        if (!prefersReduced) t += 0.018;
        const { w, h } = getDims();
        ctx.fillStyle = '#121316';
        ctx.fillRect(0, 0, w, h);

        const cx = w * 0.52;
        const cy = h * 0.72;
        const rPx = bevel * 14;

        ctx.fillStyle = '#1D1F24';
        ctx.strokeStyle = 'rgba(242, 239, 233, 0.36)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(24, h);
        ctx.lineTo(24, cy);
        ctx.lineTo(cx - rPx, cy);
        ctx.quadraticCurveTo(cx, cy, cx + rPx * 0.65, cy + rPx * 0.85);
        ctx.lineTo(cx + 80, h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const glintAlpha = Math.min(1, 0.25 + bevel * 0.32);
        ctx.strokeStyle = `rgba(34, 197, 94, ${glintAlpha})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(cx - rPx * 0.9, cy);
        ctx.quadraticCurveTo(cx, cy, cx + rPx * 0.55, cy + rPx * 0.72);
        ctx.stroke();

        const lightAngle = -2.25 + Math.sin(t * 0.8) * 0.14;
        const rayLen = Math.min(w, h) * 0.55;
        const lx = cx + Math.cos(lightAngle) * rayLen;
        const ly = cy + Math.sin(lightAngle) * rayLen;
        ctx.strokeStyle = 'rgba(243, 241, 236, 0.52)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(cx, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        const reflCenter = -Math.PI - lightAngle;
        const spread = 0.08 + roughness * 0.88;
        const lobeLen = rayLen * (1.15 - roughness * 0.45);
        ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const steps = 42;
        for (let i = 0; i <= steps; i++) {
          const u = (i / steps) * 2 - 1;
          const ang = reflCenter + u * spread;
          const intensity = Math.exp(-u * u * 3.4);
          const len = lobeLen * intensity;
          ctx.lineTo(cx + Math.cos(ang) * len, cy + Math.sin(ang) * len);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(242,239,233,0.6)';
        ctx.fillText(`GGX LOBE · Ra ${roughness.toFixed(2)}`, 14, 20);
        ctx.fillStyle = '#22C55E';
        ctx.textAlign = 'right';
        ctx.fillText(`BEVEL R${bevel.toFixed(1)}mm`, w - 14, 20);
        ctx.textAlign = 'left';
      };

      raf = requestAnimationFrame(draw);
      cleanups.push(() => cancelAnimationFrame(raf));
    }
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
