import {
  playDetentClick,
  playFlapClack,
  playKeyThock,
  playStampThud,
  playStringPluck,
} from './lab-audio';
import type { CuratedExhibit } from './lab-exhibits-a';

function setupCanvas(stage: HTMLElement): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  getSize: () => { w: number; h: number };
  cleanupResize: () => void;
} {
  stage.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.touchAction = 'none';
  stage.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  let w = stage.clientWidth || 440;
  let h = stage.clientHeight || 340;
  const resize = () => {
    w = Math.max(120, stage.clientWidth || 440);
    h = Math.max(120, stage.clientHeight || 340);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  return { canvas, ctx, getSize: () => ({ w, h }), cleanupResize: () => ro.disconnect() };
}

// =========================================================================
// THEME 03 · 工业硬件与触觉仪表 (Industrial Hardware & Tactile Instruments)
// =========================================================================

// 03-1: Detented Knurled Rotary Encoder (阻尼滚花旋钮编码器)
function mountRotaryEncoder(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const STEPS = 24;
  let value = 9; // 0..24
  let smoothAngle = (value / STEPS) * Math.PI * 1.5 - Math.PI * 0.75;
  let dragging = false;
  let lastAng = 0;
  let accum = 0;
  let rafId = 0;

  const getPointerAngle = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return Math.atan2(e.clientY - r.top - r.height * 0.52, e.clientX - r.left - r.width * 0.5);
  };

  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastAng = getPointerAngle(e);
    accum = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const ang = getPointerAngle(e);
    let diff = ang - lastAng;
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    lastAng = ang;
    accum += diff;
    const notch = (Math.PI * 1.5) / STEPS;
    while (Math.abs(accum) >= notch) {
      const dir = accum > 0 ? 1 : -1;
      const next = Math.max(0, Math.min(STEPS, value + dir));
      accum -= dir * notch;
      if (next !== value) {
        value = next;
        playDetentClick(0.85 + (value / STEPS) * 0.45);
      }
    }
  };
  const onUp = () => {
    dragging = false;
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const next = Math.max(0, Math.min(STEPS, value + dir));
    if (next !== value) {
      value = next;
      playDetentClick(0.85 + (value / STEPS) * 0.45);
    }
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  const tick = () => {
    const { w, h } = getSize();
    const targetAng = (value / STEPS) * Math.PI * 1.5 - Math.PI * 0.75;
    smoothAngle += (targetAng - smoothAngle) * 0.22;

    ctx.fillStyle = '#14161a';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.53;
    const rad = Math.min(82, Math.min(w, h) * 0.29);

    // 24 Detent LED Ring around dial
    for (let i = 0; i <= STEPS; i++) {
      const a = (i / STEPS) * Math.PI * 1.5 - Math.PI * 1.25;
      const rx = cx + Math.cos(a) * (rad + 22);
      const ry = cy + Math.sin(a) * (rad + 22);
      const lit = i <= value;
      ctx.beginPath();
      ctx.arc(rx, ry, lit ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fillStyle = lit ? (i > 19 ? '#e05a47' : '#22c55e') : 'rgba(255,255,255,0.14)';
      ctx.fill();
    }

    // Dial drop shadow
    ctx.beginPath();
    ctx.arc(cx + 6, cy + 12, rad + 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fill();

    // Knurled outer aluminum grip ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(smoothAngle);
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (rad - 6), Math.sin(a) * (rad - 6));
      ctx.lineTo(Math.cos(a) * (rad + 3), Math.sin(a) * (rad + 3));
      ctx.strokeStyle = i % 2 === 0 ? '#5c626d' : '#1b1e24';
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }

    // Machined top face
    const capG = ctx.createLinearGradient(-rad, -rad, rad, rad);
    capG.addColorStop(0, '#4d525c');
    capG.addColorStop(0.5, '#2b2f37');
    capG.addColorStop(1, '#181b20');
    ctx.beginPath();
    ctx.arc(0, 0, rad - 7, 0, Math.PI * 2);
    ctx.fillStyle = capG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Indicator milled notch (points up at angle 0)
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(-2.5, -(rad - 14), 5, 20);
    ctx.restore();

    // Crisp numeric readout above
    ctx.fillStyle = '#f4f2ee';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`GAIN  ${String(Math.round((value / STEPS) * 100)).padStart(3, '0')}%   [${value}/${STEPS}]`, cx, 28);

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('wheel', onWheel);
    cleanupResize();
  };
}

// 03-2: Mechanical Split-Flap Departure Board (翻页机场时刻牌)
function mountSplitFlapBoard(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&.-/';
  const PHRASES = ['FO9C LAB 03 ', 'CODE&REALITY', 'H3 PROTOTYPE', 'DARKROOM  04', 'SYSTEM READY'];
  const COLS = 12;

  const wrap = document.createElement('div');
  wrap.style.cssText =
    'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:18px;background:radial-gradient(circle at 50% 40%,#1c1f26,#0e1014);user-select:none;';

  const board = document.createElement('div');
  board.style.cssText =
    'display:flex;gap:5px;padding:12px 14px;border-radius:10px;background:#0a0b0e;border:1px solid rgba(255,255,255,0.12);box-shadow:0 16px 34px rgba(0,0,0,0.55);max-width:100%;overflow:hidden;';

  const cells: HTMLDivElement[] = [];
  const curChars = Array.from({ length: COLS }, (_, i) => PHRASES[0][i] || ' ');
  for (let i = 0; i < COLS; i++) {
    const cell = document.createElement('div');
    cell.style.cssText =
      'position:relative;width:28px;height:46px;border-radius:4px;background:linear-gradient(180deg,#242830 0%,#1a1d24 49%,#0d0f13 50%,#1d2128 51%,#15181e 100%);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:22px;font-weight:700;color:#f4f2ee;box-shadow:inset 0 1px 0 rgba(255,255,255,0.08);transition:transform 0.08s ease;';
    cell.textContent = curChars[i];
    const line = document.createElement('span');
    line.style.cssText =
      'position:absolute;left:0;right:0;top:50%;height:1.5px;background:rgba(0,0,0,0.75);pointer-events:none;';
    cell.appendChild(line);
    board.appendChild(cell);
    cells.push(cell);
  }

  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px;';
  let activeIdx = 0;
  const timers: number[] = [];

  const clearTimers = () => {
    while (timers.length) window.clearTimeout(timers.pop());
  };

  const setPhrase = (phrase: string) => {
    clearTimers();
    const padded = phrase.toUpperCase().padEnd(COLS, ' ').slice(0, COLS);
    for (let i = 0; i < COLS; i++) {
      const targetCh = padded[i];
      const steps = 4 + i + Math.floor(Math.random() * 5);
      for (let s = 1; s <= steps; s++) {
        const id = window.setTimeout(() => {
          const ch =
            s === steps
              ? targetCh
              : CHARSET[(CHARSET.indexOf(curChars[i]) + s * 3 + i) % CHARSET.length];
          curChars[i] = ch;
          cells[i].firstChild!.textContent = ch;
          cells[i].style.transform = s === steps ? 'scaleY(1)' : 'scaleY(0.86)';
          if (s % 2 === 0) playFlapClack();
        }, i * 38 + s * 46);
        timers.push(id);
      }
    }
  };

  const btns: HTMLButtonElement[] = [];
  PHRASES.forEach((p, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.trim();
    b.style.cssText =
      'height:26px;padding:0 10px;border-radius:5px;border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.04);color:rgba(244,242,238,0.75);font-family:var(--font-mono);font-size:10px;cursor:pointer;';
    if (idx === 0) {
      b.style.background = 'rgba(34,197,94,0.18)';
      b.style.borderColor = 'rgba(34,197,94,0.5)';
      b.style.color = '#86efac';
    }
    b.addEventListener('click', () => {
      activeIdx = idx;
      btns.forEach((btn, bi) => {
        btn.style.background = bi === activeIdx ? 'rgba(34,197,94,0.18)' : 'rgba(255,255,255,0.04)';
        btn.style.borderColor = bi === activeIdx ? 'rgba(34,197,94,0.5)' : 'rgba(255,255,255,0.12)';
        btn.style.color = bi === activeIdx ? '#86efac' : 'rgba(244,242,238,0.75)';
      });
      setPhrase(p);
    });
    bar.appendChild(b);
    btns.push(b);
  });

  wrap.appendChild(board);
  wrap.appendChild(bar);
  stage.appendChild(wrap);

  return () => clearTimers();
}

// 03-3: Tactile 4x2 Mechanical Keycap Pad (机械轴体 4×2 宏键盘)
function mountMechanicalKeypad(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText =
    'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px;background:radial-gradient(circle at 50% 35%,#1d2027,#101216);user-select:none;';

  const oled = document.createElement('div');
  oled.style.cssText =
    'width:264px;height:34px;border-radius:5px;background:#060c08;border:1px solid rgba(34,197,94,0.34);display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-family:var(--font-mono);font-size:11px;color:#4ade80;box-shadow:inset 0 2px 8px rgba(0,0,0,0.8);';
  oled.innerHTML = `<span>OLED · MACRO-08</span><span data-oled-msg>PRESS ANY KEY</span>`;
  const oledMsg = oled.querySelector('[data-oled-msg]') as HTMLElement;

  const plate = document.createElement('div');
  plate.style.cssText =
    'display:grid;grid-template-columns:repeat(4,58px);gap:10px;padding:14px;border-radius:12px;background:linear-gradient(160deg,#252932,#15181e);border:1px solid rgba(255,255,255,0.12);box-shadow:0 18px 36px rgba(0,0,0,0.58);';

  const keys = [
    { label: 'ESC', sub: 'CLR', bg: '#8a3123', fg: '#f6ede8', msg: 'ABORT // RESET' },
    { label: '01', sub: 'OSC', bg: '#2c303a', fg: '#f4f2ee', msg: 'CH-01 SIN 440HZ' },
    { label: '02', sub: 'LFO', bg: '#2c303a', fg: '#f4f2ee', msg: 'LFO SYNC 1/8' },
    { label: '03', sub: 'REC', bg: '#2c303a', fg: '#f4f2ee', msg: 'TAPE ARM READY' },
    { label: 'A', sub: 'MOD', bg: '#2c303a', fg: '#f4f2ee', msg: 'PATCH ROUTE A' },
    { label: 'B', sub: 'FLT', bg: '#2c303a', fg: '#f4f2ee', msg: 'LOWPASS 2.4KHZ' },
    { label: 'C', sub: 'REV', bg: '#2c303a', fg: '#f4f2ee', msg: 'SPRING VERB 42%' },
    { label: 'EXE', sub: 'RUN', bg: '#1e6e3e', fg: '#e6fce9', msg: 'EXECUTE // OK' },
  ];

  keys.forEach((k, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = `height:54px;border-radius:8px;border:1px solid rgba(255,255,255,0.14);background:linear-gradient(180deg,${k.bg},#171a20);color:${k.fg};font-family:var(--font-mono);cursor:pointer;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;padding:7px 8px;box-shadow:0 6px 0 #0a0c0f,0 9px 14px rgba(0,0,0,0.45);transition:transform 0.06s ease,box-shadow 0.06s ease;`;
    btn.innerHTML = `<span style="font-size:12px;font-weight:700;">${k.label}</span><span style="font-size:8.5px;opacity:0.6;">${k.sub}</span>`;

    const down = () => {
      btn.style.transform = 'translateY(5px)';
      btn.style.boxShadow = '0 1px 0 #0a0c0f,0 2px 5px rgba(0,0,0,0.45)';
      oledMsg.textContent = k.msg;
      playKeyThock(idx);
    };
    const up = () => {
      btn.style.transform = 'translateY(0)';
      btn.style.boxShadow = '0 6px 0 #0a0c0f,0 9px 14px rgba(0,0,0,0.45)';
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    plate.appendChild(btn);
  });

  wrap.appendChild(oled);
  wrap.appendChild(plate);
  stage.appendChild(wrap);
  return () => {};
}

// 03-4: Analog Backlit VU Meter (模拟双表头 VU 电平表)
function mountAnalogVuMeter(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let levelL = 0.25;
  let velL = 0;
  let levelR = 0.22;
  let velR = 0;
  let impulseL = 0.25;
  let impulseR = 0.22;
  let lastMoveX = 0;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const spd = Math.min(1, Math.abs(e.clientX - lastMoveX) / 28);
    lastMoveX = e.clientX;
    impulseL = Math.min(1.05, Math.max(impulseL, 0.25 + spd * 0.78));
    impulseR = Math.min(1.05, Math.max(impulseR, 0.2 + spd * 0.72));
  };
  const onClick = () => {
    impulseL = 1.02;
    impulseR = 0.96;
    playStampThud();
  };
  canvas.style.cursor = 'pointer';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);

  const drawMeter = (cx: number, cy: number, mw: number, mh: number, level: number, chLabel: string) => {
    // Warm amber backlit glass window
    const g = ctx.createRadialGradient(cx, cy + mh * 0.25, 10, cx, cy, mw * 0.75);
    g.addColorStop(0, '#f4d395');
    g.addColorStop(0.65, '#cfa157');
    g.addColorStop(1, '#7c5827');
    ctx.fillStyle = g;
    ctx.fillRect(cx - mw / 2, cy - mh / 2, mw, mh);

    ctx.strokeStyle = '#0e1014';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - mw / 2, cy - mh / 2, mw, mh);

    // Scale arc
    const pivY = cy + mh * 0.56;
    const arcR = mh * 0.88;
    const startA = -Math.PI * 0.76;
    const endA = -Math.PI * 0.24;
    const redA = -Math.PI * 0.37;

    ctx.beginPath();
    ctx.arc(cx, pivY, arcR, startA, redA);
    ctx.strokeStyle = '#1c1814';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, pivY, arcR, redA, endA);
    ctx.strokeStyle = '#a8231a';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Ticks & dB marks
    const marks = ['-20', '-10', '-5', '0', '+3'];
    marks.forEach((m, i) => {
      const a = startA + (i / (marks.length - 1)) * (endA - startA);
      const tx = cx + Math.cos(a) * (arcR - 14);
      const ty = pivY + Math.sin(a) * (arcR - 14);
      ctx.fillStyle = i >= 3 ? '#9a1f17' : '#241e18';
      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(m, tx, ty);
    });

    ctx.fillStyle = '#241e18';
    ctx.font = '700 12px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`VU · ${chLabel}`, cx, cy + mh * 0.22);

    // Ballistic needle
    const clamped = Math.max(0, Math.min(1.06, level));
    const nAng = startA + clamped * (endA - startA);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - mw / 2 + 2, cy - mh / 2 + 2, mw - 4, mh - 4);
    ctx.clip();
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx, pivY);
    ctx.lineTo(cx + Math.cos(nAng) * (arcR + 6), pivY + Math.sin(nAng) * (arcR + 6));
    ctx.stroke();
    ctx.restore();
  };

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const idleL = 0.34 + Math.sin(t * 2.6) * 0.14 + Math.sin(t * 6.3) * 0.08;
    const idleR = 0.3 + Math.cos(t * 2.2) * 0.14 + Math.sin(t * 5.7 + 1) * 0.09;
    impulseL += (idleL - impulseL) * 0.05;
    impulseR += (idleR - impulseR) * 0.05;

    velL += (impulseL - levelL) * 0.22;
    velL *= 0.78;
    levelL += velL;

    velR += (impulseR - levelR) * 0.22;
    velR *= 0.78;
    levelR += velR;

    ctx.fillStyle = '#131519';
    ctx.fillRect(0, 0, w, h);

    const gap = 14;
    const mw = Math.min(182, (w - 48 - gap) * 0.5);
    const mh = mw * 0.68;
    drawMeter(w * 0.5 - mw * 0.5 - gap * 0.5, h * 0.5, mw, mh, levelL, 'L');
    drawMeter(w * 0.5 + mw * 0.5 + gap * 0.5, h * 0.5, mw, mh, levelR, 'R');

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('click', onClick);
    cleanupResize();
  };
}

// 03-5: XY Lissajous CRT Oscilloscope (示波器李萨如旋钮仪)
function mountLissajousCrt(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const RATIOS: [number, number][] = [
    [3, 2],
    [5, 4],
    [7, 5],
    [4, 3],
    [2, 1],
  ];
  let ratioIdx = 0;
  let phaseOffset = 0;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    phaseOffset = ((e.clientX - r.left) / r.width) * Math.PI * 2;
  };
  const onClick = () => {
    ratioIdx = (ratioIdx + 1) % RATIOS.length;
    playDetentClick(1.0 + ratioIdx * 0.08);
  };
  canvas.style.cursor = 'pointer';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const [fx, fy] = RATIOS[ratioIdx];

    ctx.fillStyle = '#0f1215';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const rad = Math.min(w, h) * 0.4;

    // Circular phosphor tube bezel
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fillStyle = '#050e09';
    ctx.fill();
    ctx.clip();

    // Calibration graticule
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - rad, cy);
    ctx.lineTo(cx + rad, cy);
    ctx.moveTo(cx, cy - rad);
    ctx.lineTo(cx, cy + rad);
    ctx.stroke();

    // Glowing phosphor Lissajous curve
    const ph = t * 0.8 + phaseOffset;
    const drawCurve = (lw: number, stroke: string) => {
      ctx.beginPath();
      for (let i = 0; i <= 320; i++) {
        const a = (i / 320) * Math.PI * 2;
        const x = cx + Math.sin(a * fx + ph) * rad * 0.74;
        const y = cy + Math.sin(a * fy) * rad * 0.74;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    drawCurve(6, 'rgba(34, 197, 94, 0.22)');
    drawCurve(2.2, '#4ade80');
    drawCurve(1, '#dcfce7');
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = '#3c424d';
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = 'rgba(134, 239, 172, 0.8)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(`X:Y  ${fx}:${fy}  (CLICK TO STEP RATIO)`, 16, 26);

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('click', onClick);
    cleanupResize();
  };
}

// =========================================================================
// THEME 04 · 印刷暗房与物理材料 (Print Darkroom & Material Craft)
// =========================================================================

// 04-1: Risograph 3-Ink Misregistration Print (荧光孔版套印移位)
function mountRisographPrint(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let ox = 10;
  let oy = -8;
  let tox = 10;
  let toy = -8;
  let active = false;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    tox = ((e.clientX - r.left) / r.width - 0.5) * 34;
    toy = ((e.clientY - r.top) / r.height - 0.5) * 28;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const gx = active ? tox : Math.sin(t * 0.9) * 14;
    const gy = active ? toy : Math.cos(t * 1.1) * 10;
    ox += (gx - ox) * 0.14;
    oy += (gy - oy) * 0.14;

    // Warm archival cotton stock
    ctx.fillStyle = '#eee9de';
    ctx.fillRect(0, 0, w, h);

    const drawLayer = (dx: number, dy: number, color: string) => {
      ctx.save();
      ctx.translate(w * 0.5 + dx, h * 0.5 + dy);
      ctx.fillStyle = color;
      // Bold geometric poster emblem + halftone circle
      ctx.beginPath();
      ctx.arc(-54, -8, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(14, -64, 96, 112);
      ctx.font = '700 52px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RISO', 0, 86);
      ctx.restore();
    };

    ctx.globalCompositeOperation = 'multiply';
    drawLayer(-ox * 0.7, -oy * 0.7, 'rgba(22, 163, 74, 0.72)'); // Fluorescent Emerald Drum
    drawLayer(ox * 0.8, oy * 0.5, 'rgba(225, 65, 48, 0.72)'); // Signal Vermilion Drum
    drawLayer(0, 0, 'rgba(22, 24, 28, 0.82)'); // Carbon Black Drum
    ctx.globalCompositeOperation = 'source-over';

    // Registration crop crosshairs in corners
    ctx.strokeStyle = '#181a1e';
    ctx.lineWidth = 1;
    [
      [20, 20],
      [w - 20, 20],
      [20, h - 20],
      [w - 20, h - 20],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.moveTo(cx - 9, cy);
      ctx.lineTo(cx + 9, cy);
      ctx.moveTo(cx, cy - 9);
      ctx.lineTo(cx, cy + 9);
      ctx.stroke();
    });

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    cleanupResize();
  };
}

// 04-2: Darkroom Silver-Gelatin Developer Tray (暗房显影液显像盘)
function mountDarkroomTray(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let develop = 0.14;
  const ripples: { x: number; y: number; r: number; a: number }[] = [];
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    develop = Math.min(1, develop + 0.016);
    if (ripples.length < 18) {
      ripples.push({ x, y, r: 6, a: 0.55 });
    }
  };
  const onClick = () => {
    develop = 0.08;
    playDetentClick(0.8);
  };
  canvas.style.cursor = 'crosshair';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);

  const tick = () => {
    const { w, h } = getSize();
    // Darkroom crimson safelight tray
    ctx.fillStyle = '#190a0a';
    ctx.fillRect(0, 0, w, h);

    const pw = Math.min(250, w * 0.68);
    const ph = Math.min(200, h * 0.74);
    const px = (w - pw) * 0.5;
    const py = (h - ph) * 0.5;

    // Submerged silver-gelatin photo paper
    ctx.fillStyle = '#ebe3d8';
    ctx.fillRect(px, py, pw, ph);

    // Emerging high-contrast architectural silhouette based on `develop`
    ctx.save();
    ctx.beginPath();
    ctx.rect(px + 12, py + 12, pw - 24, ph - 24);
    ctx.clip();
    ctx.fillStyle = `rgba(18, 16, 18, ${0.06 + develop * 0.88})`;
    ctx.fillRect(px + 12, py + 12, pw - 24, ph - 24);

    // Emerging stark architectural light shaft & horizon
    ctx.fillStyle = `rgba(242, 234, 224, ${develop * 0.92})`;
    ctx.beginPath();
    ctx.moveTo(px + 28, py + ph - 26);
    ctx.lineTo(px + pw * 0.45, py + 34);
    ctx.lineTo(px + pw * 0.68, py + 34);
    ctx.lineTo(px + pw - 26, py + ph - 26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(16, 16, 18, ${develop * 0.95})`;
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SILVER · 04', w * 0.5, py + ph * 0.66);
    ctx.restore();

    // Red safelight liquid glaze + expanding agitation ripples
    ctx.fillStyle = 'rgba(180, 28, 22, 0.22)';
    ctx.fillRect(0, 0, w, h);

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 2.6;
      rp.a *= 0.94;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 160, 140, ${rp.a})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (rp.a < 0.02) ripples.splice(i, 1);
    }

    ctx.fillStyle = 'rgba(255, 180, 168, 0.85)';
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    ctx.fillText(`DEVELOP ${Math.round(develop * 100)}%  ·  SWEEP TO AGITATE · CLICK TO RE-DIP`, 14, 24);

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('click', onClick);
    cleanupResize();
  };
}

// 04-3: Physical Ink Stamp Press (实体印章压印台)
function mountInkStamp(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const stamps: { x: number; y: number; rot: number; ink: number; text: string }[] = [
    { x: 0.35, y: 0.48, rot: -0.11, ink: 0.86, text: 'APPROVED' },
  ];
  const LABELS = ['APPROVED', 'FO9C · 2026', 'ARCHIVE 04', 'VERIFIED'];
  let inkLevel = 1.0;
  let mx = 0.5;
  let my = 0.5;
  let hovering = false;
  let slamScale = 1.0;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = (e.clientY - r.top) / r.height;
    hovering = true;
  };
  const onLeave = () => {
    hovering = false;
  };
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    if (stamps.length > 14) stamps.shift();
    stamps.push({
      x,
      y,
      rot: (Math.random() - 0.5) * 0.32,
      ink: Math.max(0.28, inkLevel),
      text: LABELS[stamps.length % LABELS.length],
    });
    inkLevel = inkLevel <= 0.35 ? 1.0 : inkLevel - 0.14;
    slamScale = 0.84;
    playStampThud();
  };

  canvas.style.cursor = 'none';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);

  const drawStampMark = (x: number, y: number, rot: number, alpha: number, text: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = `rgba(174, 42, 32, ${alpha})`;
    ctx.fillStyle = `rgba(174, 42, 32, ${alpha})`;
    ctx.lineWidth = 2.6;
    ctx.strokeRect(-62, -22, 124, 44);
    ctx.lineWidth = 1;
    ctx.strokeRect(-57, -17, 114, 34);
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  };

  const tick = () => {
    const { w, h } = getSize();
    slamScale += (1 - slamScale) * 0.22;

    ctx.fillStyle = '#ece6da';
    ctx.fillRect(0, 0, w, h);

    // Subtle archival ledger lines
    ctx.strokeStyle = 'rgba(20,22,26,0.08)';
    ctx.lineWidth = 1;
    for (let y = 36; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();
    }

    stamps.forEach((s) => drawStampMark(s.x * w, s.y * h, s.rot, s.ink, s.text));

    if (hovering) {
      ctx.save();
      ctx.translate(mx * w, my * h);
      ctx.scale(slamScale, slamScale);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(-52, -16, 114, 44);
      ctx.fillStyle = '#2b2420';
      ctx.fillRect(-58, -22, 116, 44);
      ctx.fillStyle = '#8b6844';
      ctx.fillRect(-20, -14, 40, 28);
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('pointerdown', onDown);
    cleanupResize();
  };
}

// 04-4: Scratch-Off Metallic Silver Foil Card (刮刮银箔涂层卡)
function mountScratchCard(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText =
    'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#111317;user-select:none;';

  const card = document.createElement('div');
  card.style.cssText =
    'position:relative;width:276px;height:166px;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.16);background:linear-gradient(135deg,#0d1b13,#15281d);box-shadow:0 16px 34px rgba(0,0,0,0.55);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;';
  card.innerHTML = `
    <span style="font-family:var(--font-mono);font-size:10px;color:#4ade80;letter-spacing:0.14em;">ARCHIVAL SECRET KEY</span>
    <span style="font-family:var(--font-display);font-size:26px;font-weight:700;color:#f4f2ee;letter-spacing:-0.02em;">fo9c · 04-2026</span>
    <span style="font-family:var(--font-mono);font-size:10px;color:rgba(244,242,238,0.65);">CODE &amp; REALITY EDITION</span>
  `;

  const foil = document.createElement('canvas');
  foil.width = 276;
  foil.height = 166;
  foil.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;touch-action:none;';
  card.appendChild(foil);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = '重涂银箔';
  resetBtn.style.cssText =
    'position:absolute;right:14px;bottom:14px;height:26px;padding:0 10px;border-radius:5px;border:1px solid rgba(255,255,255,0.15);background:rgba(18,20,25,0.92);color:#e4e7ec;font-family:var(--font-mono);font-size:10px;cursor:pointer;';

  wrap.appendChild(card);
  wrap.appendChild(resetBtn);
  stage.appendChild(wrap);

  const fctx = foil.getContext('2d')!;
  const paintFoil = () => {
    fctx.globalCompositeOperation = 'source-over';
    const g = fctx.createLinearGradient(0, 0, 276, 166);
    g.addColorStop(0, '#a8b0ba');
    g.addColorStop(0.5, '#7e8691');
    g.addColorStop(1, '#5d646e');
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, 276, 166);
    for (let i = 0; i < 600; i++) {
      fctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      fctx.fillRect((i * 41) % 276, (i * 29) % 166, 22, 1.2);
    }
    fctx.fillStyle = 'rgba(20,22,26,0.55)';
    fctx.font = '700 12px "JetBrains Mono", monospace';
    fctx.textAlign = 'center';
    fctx.fillText('SCRATCH METALLIC FOIL', 138, 88);
  };
  paintFoil();

  let scratching = false;
  const scratchAt = (e: PointerEvent) => {
    const r = foil.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 276;
    const y = ((e.clientY - r.top) / r.height) * 166;
    fctx.globalCompositeOperation = 'destination-out';
    fctx.beginPath();
    fctx.arc(x, y, 18, 0, Math.PI * 2);
    fctx.fill();
  };

  const onDown = (e: PointerEvent) => {
    scratching = true;
    foil.setPointerCapture(e.pointerId);
    scratchAt(e);
  };
  const onMove = (e: PointerEvent) => {
    if (!scratching) return;
    scratchAt(e);
  };
  const onUp = () => {
    scratching = false;
  };
  foil.addEventListener('pointerdown', onDown);
  foil.addEventListener('pointermove', onMove);
  foil.addEventListener('pointerup', onUp);
  resetBtn.addEventListener('click', paintFoil);

  return () => {
    foil.removeEventListener('pointerdown', onDown);
    foil.removeEventListener('pointermove', onMove);
    foil.removeEventListener('pointerup', onUp);
    resetBtn.removeEventListener('click', paintFoil);
  };
}

// 04-5: 35mm Film Contact Sheet Light Table (胶片显影放大接触表)
function mountContactSheet(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let mx = 0.5;
  let active = false;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const focusX = (active ? mx : 0.5 + Math.sin(t * 0.7) * 0.34) * w;

    // Illuminated darkroom light table
    ctx.fillStyle = '#15171b';
    ctx.fillRect(0, 0, w, h);

    const stripH = Math.min(138, h * 0.52);
    const stripY = (h - stripH) * 0.5;

    // 35mm black film negative strip
    ctx.fillStyle = '#090a0c';
    ctx.fillRect(16, stripY, w - 32, stripH);

    // Sprocket perforations top & bottom
    ctx.fillStyle = '#24272e';
    for (let sx = 24; sx < w - 28; sx += 16) {
      ctx.fillRect(sx, stripY + 6, 9, 7);
      ctx.fillRect(sx, stripY + stripH - 13, 9, 7);
    }

    // 5 film frames
    const frames = 5;
    const padX = 28;
    const gap = 10;
    const fw = (w - padX * 2 - gap * (frames - 1)) / frames;
    const fh = stripH - 36;
    const fy = stripY + 18;

    for (let i = 0; i < frames; i++) {
      const fx = padX + i * (fw + gap);
      const fcx = fx + fw * 0.5;
      const dist = Math.abs(focusX - fcx);
      const lit = Math.max(0, 1 - dist / (fw * 1.15));

      ctx.fillStyle = `rgb(${Math.round(28 + lit * 185)},${Math.round(30 + lit * 182)},${Math.round(34 + lit * 170)})`;
      ctx.fillRect(fx, fy, fw, fh);

      // Unique high-contrast architectural/optical glyph in each frame
      ctx.save();
      ctx.beginPath();
      ctx.rect(fx, fy, fw, fh);
      ctx.clip();
      ctx.fillStyle = `rgba(14,16,20,${0.75 - lit * 0.1})`;
      if (i % 3 === 0) {
        ctx.beginPath();
        ctx.arc(fx + fw * 0.5, fy + fh * 0.5, fw * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else if (i % 3 === 1) {
        ctx.fillRect(fx + fw * 0.18, fy + fh * 0.22, fw * 0.64, fh * 0.56);
      } else {
        ctx.beginPath();
        ctx.moveTo(fx + fw * 0.5, fy + fh * 0.14);
        ctx.lineTo(fx + fw * 0.82, fy + fh * 0.84);
        ctx.lineTo(fx + fw * 0.18, fy + fh * 0.84);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Grease-pencil red crop outline on focused frame
      if (lit > 0.55) {
        ctx.strokeStyle = '#e04f3d';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(fx - 3, fy - 3, fw + 6, fh + 6);
      }

      ctx.fillStyle = 'rgba(232, 186, 108, 0.78)';
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.fillText(`0${i + 1}A`, fx + 2, stripY - 6);
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    cleanupResize();
  };
}

// =========================================================================
// THEME 05 · 动态字体与独立站微交互 (Kinetic Type & Indie Web Micro-Craft)
// =========================================================================

// 05-1: Gravity Physics Typography Box (重力弹跳字母积木箱)
function mountGravityTypeBox(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const CHARS = ['F', 'O', '9', 'C', 'L', 'A', 'B'];
  const bodies = CHARS.map((ch, i) => ({
    ch,
    x: 60 + i * 44,
    y: 48 + (i % 2) * 32,
    vx: (Math.random() - 0.5) * 3,
    vy: 0,
    r: 24,
    rot: (Math.random() - 0.5) * 0.4,
    vrot: 0,
    accent: i === 2 || i === 4,
  }));

  let grabbed: (typeof bodies)[number] | null = null;
  let lastX = 0;
  let lastY = 0;
  let rafId = 0;

  const getLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: PointerEvent) => {
    const p = getLocal(e);
    for (const b of bodies) {
      if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 10) {
        grabbed = b;
        lastX = p.x;
        lastY = p.y;
        canvas.setPointerCapture(e.pointerId);
        playDetentClick(1.1);
        return;
      }
    }
    // Click empty space = upward impulse shake!
    bodies.forEach((b) => {
      b.vy -= 7 + Math.random() * 5;
      b.vx += (Math.random() - 0.5) * 8;
      b.vrot += (Math.random() - 0.5) * 0.2;
    });
    playStampThud();
  };
  const onMove = (e: PointerEvent) => {
    if (!grabbed) return;
    const p = getLocal(e);
    grabbed.vx = (p.x - lastX) * 0.65;
    grabbed.vy = (p.y - lastY) * 0.65;
    grabbed.x = p.x;
    grabbed.y = p.y;
    lastX = p.x;
    lastY = p.y;
  };
  const onUp = () => {
    grabbed = null;
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);

  const tick = () => {
    const { w, h } = getSize();
    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, w, h);

    // Physics step
    for (const b of bodies) {
      if (b !== grabbed) {
        b.vy += 0.42;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.992;
        b.rot += b.vrot;
        b.vrot *= 0.96;

        if (b.y + b.r > h - 10) {
          b.y = h - 10 - b.r;
          b.vy *= -0.62;
          b.vx *= 0.88;
        }
        if (b.y - b.r < 10) {
          b.y = 10 + b.r;
          b.vy *= -0.6;
        }
        if (b.x - b.r < 10) {
          b.x = 10 + b.r;
          b.vx *= -0.68;
        }
        if (b.x + b.r > w - 10) {
          b.x = w - 10 - b.r;
          b.vx *= -0.68;
        }
      }
    }

    // Circle-circle collision solver
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minD = a.r + b.r + 2;
        if (dist < minD) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minD - dist) * 0.5;
          if (a !== grabbed) {
            a.x -= nx * overlap;
            a.y -= ny * overlap;
          }
          if (b !== grabbed) {
            b.x += nx * overlap;
            b.y += ny * overlap;
          }
          const dvx = b.vx - a.vx;
          const dvy = b.vy - a.vy;
          const vn = dvx * nx + dvy * ny;
          if (vn < 0) {
            const imp = -vn * 0.78;
            a.vx -= nx * imp;
            a.vy -= ny * imp;
            b.vx += nx * imp;
            b.vy += ny * imp;
          }
        }
      }
    }

    // Draw letter tiles
    for (const b of bodies) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.fillStyle = b.accent ? '#22c55e' : '#f4f2ee';
      ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
      ctx.fillStyle = '#111317';
      ctx.font = '700 28px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.ch, 0, 2);
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    cleanupResize();
  };
}

// 05-2: Slit-Scan Time-Displacement Typography (狭缝扫描时间扭曲字)
function mountSlitScanType(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const SLICES = 28;
  const history: number[] = Array(SLICES).fill(0);
  let mx = 0.5;
  let active = false;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  let t = 0;
  const tick = () => {
    t += 0.025;
    const { w, h } = getSize();
    const curShift = active ? (mx - 0.5) * w * 0.42 : Math.sin(t * 1.4) * w * 0.16;
    history.unshift(curShift);
    history.pop();

    ctx.fillStyle = '#0f1115';
    ctx.fillRect(0, 0, w, h);

    const sliceH = h / SLICES;
    const fontSize = Math.round(Math.min(76, w * 0.18));

    for (let i = 0; i < SLICES; i++) {
      const sy = i * sliceH;
      const dx = history[i];
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, sy, w, sliceH + 0.8);
      ctx.clip();
      ctx.font = `700 ${fontSize}px "Space Grotesk", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = i % 7 === 0 ? '#4ade80' : '#f4f2ee';
      ctx.fillText('KINETIC', w * 0.5 + dx, h * 0.5);
      ctx.restore();
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    cleanupResize();
  };
}

// 05-3: Mac-Style Spring Magnification Dock (磁吸物理停靠栏)
function mountSpringDock(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText =
    'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:46px;background:radial-gradient(circle at 50% 80%,#1f232c,#101216);user-select:none;position:relative;';

  const activeReadout = document.createElement('div');
  activeReadout.style.cssText =
    'position:absolute;top:24px;font-family:var(--font-mono);font-size:11px;color:rgba(244,242,238,0.62);letter-spacing:0.06em;';
  activeReadout.textContent = 'HOVER ACROSS DOCK · CLICK TO BOUNCE';

  const dock = document.createElement('div');
  dock.style.cssText =
    'display:flex;align-items:flex-end;gap:10px;padding:10px 14px;border-radius:16px;background:rgba(24,27,34,0.92);border:1px solid rgba(255,255,255,0.14);box-shadow:0 18px 36px rgba(0,0,0,0.55);height:66px;';

  const icons = [
    { code: 'H3', name: '3D Rig', col: '#22c55e' },
    { code: 'PW', name: 'Pixel Wave', col: '#60a5fa' },
    { code: 'VU', name: 'Audio Lab', col: '#eab308' },
    { code: 'RS', name: 'Risograph', col: '#e05a47' },
    { code: 'LP', name: 'Vinyl Deck', col: '#c084fc' },
    { code: 'DR', name: 'Darkroom', col: '#f4f2ee' },
  ];

  const itemEls = icons.map((ic, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.cssText = `width:44px;height:44px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:linear-gradient(160deg,#2d323d,#181b22);color:${ic.col};font-family:var(--font-mono);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transform-origin:bottom center;transition:transform 0.14s cubic-bezier(.22,1,.36,1),width 0.14s ease,height 0.14s ease;flex-shrink:0;`;
    b.textContent = ic.code;
    b.addEventListener('click', () => {
      playKeyThock(idx);
      activeReadout.textContent = `LAUNCHED // ${ic.name.toUpperCase()}`;
      b.style.transform = 'translateY(-18px) scale(1.18)';
      window.setTimeout(() => {
        b.style.transform = '';
      }, 170);
    });
    dock.appendChild(b);
    return b;
  });

  const onMove = (e: PointerEvent) => {
    const mx = e.clientX;
    itemEls.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const dist = Math.abs(mx - cx);
      const gauss = Math.exp(-(dist * dist) / (2 * 64 * 64));
      const sz = Math.round(44 + gauss * 28);
      el.style.width = `${sz}px`;
      el.style.height = `${sz}px`;
      if (gauss > 0.72) activeReadout.textContent = icons[idx].name.toUpperCase();
    });
  };
  const onLeave = () => {
    itemEls.forEach((el) => {
      el.style.width = '44px';
      el.style.height = '44px';
    });
  };

  dock.addEventListener('pointermove', onMove);
  dock.addEventListener('pointerleave', onLeave);

  wrap.appendChild(activeReadout);
  wrap.appendChild(dock);
  stage.appendChild(wrap);

  return () => {
    dock.removeEventListener('pointermove', onMove);
    dock.removeEventListener('pointerleave', onLeave);
  };
}

// 05-4: Dynamic Morphing Island State Machine (灵动岛态变胶囊)
function mountDynamicIsland(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText =
    'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;background:radial-gradient(circle at 50% 45%,#1d2027,#101216);user-select:none;';

  const island = document.createElement('div');
  island.style.cssText =
    'background:#050608;border:1px solid rgba(255,255,255,0.14);box-shadow:0 20px 44px rgba(0,0,0,0.68);color:#f4f2ee;font-family:var(--font-mono);display:flex;align-items:center;justify-content:space-between;overflow:hidden;transition:width 0.48s cubic-bezier(.34,1.4,.64,1),height 0.48s cubic-bezier(.34,1.4,.64,1),border-radius 0.42s ease,padding 0.4s ease;';

  const states = [
    {
      label: '待机',
      w: 132,
      h: 36,
      r: 18,
      html: `<span style="font-size:10px;color:#4ade80;">fo9c</span><span style="font-size:10px;color:rgba(244,242,238,0.55);">IDLE</span>`,
    },
    {
      label: '音频',
      w: 256,
      h: 58,
      r: 26,
      html: `<div style="display:flex;align-items:center;gap:10px;"><span style="width:30px;height:30px;border-radius:8px;background:#8a3123;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">LP</span><div><div style="font-size:11px;font-weight:600;">Code &amp; Reality</div><div style="font-size:9px;color:rgba(244,242,238,0.5);">33⅓ RPM · Playing</div></div></div><div style="display:flex;gap:3px;align-items:flex-end;height:18px;"><span style="width:3px;height:14px;background:#4ade80;border-radius:2px;"></span><span style="width:3px;height:8px;background:#4ade80;border-radius:2px;"></span><span style="width:3px;height:18px;background:#4ade80;border-radius:2px;"></span></div>`,
    },
    {
      label: '计时',
      w: 218,
      h: 48,
      r: 24,
      html: `<span style="font-size:10px;color:rgba(244,242,238,0.65);">EXPOSURE</span><span style="font-size:17px;font-weight:700;color:#f59e0b;font-variant-numeric:tabular-nums;">00:42.8</span>`,
    },
    {
      label: '传输',
      w: 274,
      h: 82,
      r: 22,
      html: `<div style="width:100%;display:flex;flex-direction:column;gap:8px;"><div style="display:flex;justify-content:space-between;font-size:10.5px;"><span>H3_MESH.GLB</span><span style="color:#4ade80;">100%</span></div><div style="height:5px;border-radius:3px;background:rgba(255,255,255,0.12);overflow:hidden;"><div style="width:100%;height:100%;background:#22c55e;"></div></div><div style="font-size:9px;color:rgba(244,242,238,0.5);">TRANSFER VERIFIED · 60 FPS</div></div>`,
    },
  ];

  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;gap:6px;';
  const btns: HTMLButtonElement[] = [];

  const applyState = (idx: number) => {
    const s = states[idx];
    island.style.width = `${s.w}px`;
    island.style.height = `${s.h}px`;
    island.style.borderRadius = `${s.r}px`;
    island.style.padding = '0 16px';
    island.innerHTML = s.html;
    btns.forEach((b, bi) => {
      b.style.background = bi === idx ? '#f4f2ee' : 'rgba(255,255,255,0.05)';
      b.style.color = bi === idx ? '#111317' : 'rgba(244,242,238,0.75)';
    });
  };

  states.forEach((s, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s.label;
    b.style.cssText =
      'height:28px;padding:0 12px;border-radius:6px;border:1px solid rgba(255,255,255,0.12);font-family:var(--font-mono);font-size:11px;cursor:pointer;font-weight:500;';
    b.addEventListener('click', () => {
      playDetentClick(0.95 + idx * 0.1);
      applyState(idx);
    });
    bar.appendChild(b);
    btns.push(b);
  });

  applyState(1);
  wrap.appendChild(island);
  wrap.appendChild(bar);
  stage.appendChild(wrap);
  return () => {};
}

// 05-5: Pluckable Guitar-String Typography (可拉扯弹性文字弦)
function mountPluckableType(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const STRINGS = [
    { text: 'CODE & REALITY', freq: 261.63, disp: 0, vel: 0, lastY: 0 },
    { text: 'TACTILE INTERFACES', freq: 329.63, disp: 0, vel: 0, lastY: 0 },
    { text: 'BUILT BY FO9C', freq: 392.0, disp: 0, vel: 0, lastY: 0 },
  ];
  let prevPy = -1;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const py = e.clientY - r.top;
    const h = r.height;
    if (prevPy >= 0) {
      STRINGS.forEach((s, i) => {
        const sy = h * (0.28 + i * 0.22);
        const crossed = (prevPy < sy && py >= sy) || (prevPy > sy && py <= sy);
        if (crossed) {
          const dir = py > prevPy ? 1 : -1;
          s.vel += dir * 13;
          playStringPluck(s.freq);
        }
      });
    }
    prevPy = py;
  };
  const onLeave = () => {
    prevPy = -1;
  };
  canvas.style.cursor = 'ns-resize';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  const tick = () => {
    const { w, h } = getSize();
    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, w, h);

    STRINGS.forEach((s, i) => {
      const sy = h * (0.28 + i * 0.22);
      s.vel += -s.disp * 0.22;
      s.vel *= 0.91;
      s.disp += s.vel;

      // Taut vibrating wire
      ctx.beginPath();
      ctx.moveTo(22, sy);
      ctx.quadraticCurveTo(w * 0.5, sy + s.disp * 2.1, w - 22, sy);
      const energy = Math.min(1, Math.abs(s.disp) / 14);
      ctx.strokeStyle = energy > 0.15 ? `rgba(74, 222, 128, ${0.4 + energy * 0.6})` : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.4 + energy * 1.4;
      ctx.stroke();

      // Characters riding smoothly along the quadratic bezier string
      ctx.font = '600 18px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = energy > 0.15 ? '#dcfce7' : '#f4f2ee';
      const chars = s.text.split('');
      const spanW = Math.min(w - 72, chars.length * 17);
      const startX = (w - spanW) * 0.5;
      chars.forEach((ch, ci) => {
        const u = chars.length > 1 ? ci / (chars.length - 1) : 0.5;
        const cx = startX + u * spanW;
        const bend = 2 * (1 - u) * u * s.disp * 2.1;
        ctx.fillText(ch, cx, sy + bend - 9);
      });
    });

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    cleanupResize();
  };
}

export const EXHIBITS_THEMES_3_TO_5: CuratedExhibit[] = [
  // Theme 03: Industrial Hardware & Tactile Instruments
  {
    id: 't3-rotary',
    code: '03-1',
    themeId: 'hardware',
    title: '阻尼滚花旋钮编码器',
    titleEn: 'Detented Rotary Encoder',
    inspiration: 'Teenage Engineering / Braun',
    hint: '环形拖拽或滚轮旋转铝制旋钮，每格触发机械棘轮声',
    desc: '24 档磁吸阻尼棘轮旋钮配外圈 LED 指示环，每越过一格实时合成清脆棘轮音效。',
    span: 'half',
    mount: mountRotaryEncoder,
  },
  {
    id: 't3-splitflap',
    code: '03-2',
    themeId: 'hardware',
    title: '机械翻页时刻牌',
    titleEn: 'Mechanical Split-Flap Board',
    inspiration: 'Solari Udine / Departure Board',
    hint: '点击下方词条，触发 12 位机械翻页瀑布切换与清脆翻牌声',
    desc: '经典机场机械翻页字牌，逐列延迟翻动并伴随带通噪声合成的真实塑料页片敲击声。',
    span: 'half',
    mount: mountSplitFlapBoard,
  },
  {
    id: 't3-keypad',
    code: '03-3',
    themeId: 'hardware',
    title: '机械轴体 4×2 宏键盘',
    titleEn: 'Tactile Mechanical Macro Pad',
    inspiration: 'Custom Mechanical Keyboards',
    hint: '点按任意 PBT 键帽感受键程回弹、低频 Thock 声与 OLED 联动',
    desc: '实体键程阴影按压 + 合成低频麻将音轴体反馈，同步驱动顶部荧光 OLED 状态条。',
    span: 'half',
    mount: mountMechanicalKeypad,
  },
  {
    id: 't3-vu',
    code: '03-4',
    themeId: 'hardware',
    title: '模拟双表头 VU 电平表',
    titleEn: 'Analog Backlit VU Meter',
    inspiration: '90s Broadcast Audio Rack',
    hint: '快速划动指针或点击冲顶，观察双指针过冲与阻尼回落',
    desc: '暖琥珀背光玻璃窗配合真实弹道学指针弹簧惯性，超载切入红色 +3 dB 区。',
    span: 'half',
    mount: mountAnalogVuMeter,
  },
  {
    id: 't3-lissajous',
    code: '03-5',
    themeId: 'hardware',
    title: '示波器李萨如旋钮仪',
    titleEn: 'XY Lissajous CRT Scope',
    inspiration: 'Tektronix Round CRT Lab',
    hint: '左右移动调节相位漂移，点击切换 X:Y 谐波频率比',
    desc: '深绿荧光圆管示波器与三层辉光叠加，实时描绘不同整数谐波比下的李萨如曲线。',
    span: 'wide',
    mount: mountLissajousCrt,
  },

  // Theme 04: Print Darkroom & Material Craft
  {
    id: 't4-riso',
    code: '04-1',
    themeId: 'darkroom',
    title: '荧光孔版套印移位',
    titleEn: 'Risograph Misregistration',
    inspiration: 'Independent Riso Print Studio',
    hint: '移动指针物理错开翠绿 / 朱红 / 炭黑三滚筒油墨套印',
    desc: '正片叠底混合模式模拟真实大豆油墨套印错位，并保留四角印刷套准十字线。',
    span: 'half',
    mount: mountRisographPrint,
  },
  {
    id: 't4-developer',
    code: '04-2',
    themeId: 'darkroom',
    title: '暗房显影液显像盘',
    titleEn: 'Silver-Gelatin Developer Tray',
    inspiration: 'Analog Darkroom Photography',
    hint: '在红光液面上来回晃动显影，点击重新浸入白纸',
    desc: '安全红光下的显影液涟漪随手势扩散，相纸上的高反差银盐建筑影像逐步显出。',
    span: 'half',
    mount: mountDarkroomTray,
  },
  {
    id: 't4-stamp',
    code: '04-3',
    themeId: 'darkroom',
    title: '实体印章压印台',
    titleEn: 'Archival Ink Stamp Press',
    inspiration: 'Physical Print & Archival Stationery',
    hint: '在米白档案纸任意位置点击盖章，油墨会逐次变淡再自动蘸墨',
    desc: '木柄印章跟随指针悬停，点击触发按压缩放与沉闷落章声，留存随机倾角印记。',
    span: 'half',
    mount: mountInkStamp,
  },
  {
    id: 't4-scratch',
    code: '04-4',
    themeId: 'darkroom',
    title: '刮刮银箔涂层卡',
    titleEn: 'Metallic Scratch-Off Foil',
    inspiration: 'Editorial Invite / Print Toy',
    hint: '按住像硬币一样刮开拉丝银箔涂层，揭开底层档案彩蛋',
    desc: '基于 destination-out 擦除蒙版还原金属银浆涂层刮开手感，支持随时重涂。',
    span: 'half',
    mount: mountScratchCard,
  },
  {
    id: 't4-contact',
    code: '04-5',
    themeId: 'darkroom',
    title: '35mm 胶片显影接触表',
    titleEn: '35mm Contact Sheet Light Table',
    inspiration: 'Magnum Contact Sheets',
    hint: '左右移动照亮观片台上的 35mm 胶片格，触发红蜡笔裁切框',
    desc: '带齿孔与帧号的胶片底片条在观片灯箱下逐格点亮，焦点格自动浮现暗房红蜡笔选框。',
    span: 'wide',
    mount: mountContactSheet,
  },

  // Theme 05: Kinetic Type & Indie Web Micro-Craft
  {
    id: 't5-gravity',
    code: '05-1',
    themeId: 'kinetic',
    title: '重力弹跳字母积木箱',
    titleEn: 'Physics Gravity Type Box',
    inspiration: 'Creative Dev Playgrounds',
    hint: '抓住任意字母抛出碰撞，点击空白处给整箱积木施加弹跳冲击',
    desc: '轻量 2D 刚体碰撞与重力恢复系数求解，把静态站点标识变成可以随手抛玩的实体积木。',
    span: 'half',
    mount: mountGravityTypeBox,
  },
  {
    id: 't5-slitscan',
    code: '05-2',
    themeId: 'kinetic',
    title: '狭缝扫描时间扭曲字',
    titleEn: 'Slit-Scan Time Displacement',
    inspiration: 'Experimental Poster / Processing',
    hint: '左右快速摆动指针，看 28 条时间延迟切片像液态丝绸一样拉扯字体',
    desc: '经典狭缝相机时间环形缓冲效果，越靠近底部的水平切片采样越早的指针位移。',
    span: 'half',
    mount: mountSlitScanType,
  },
  {
    id: 't5-dock',
    code: '05-3',
    themeId: 'kinetic',
    title: '磁吸物理停靠栏',
    titleEn: 'Spring Magnification Dock',
    inspiration: 'Rauno Freiberg / macOS Craft',
    hint: '横向扫过底部图标感受高斯衰减放大曲线，点击触发弹跳启动',
    desc: '基于高斯核距离函数连续缩放相邻图标尺寸，配合独立点击弹跳反馈与微声效。',
    span: 'half',
    mount: mountSpringDock,
  },
  {
    id: 't5-island',
    code: '05-4',
    themeId: 'kinetic',
    title: '灵动岛态变胶囊',
    titleEn: 'Dynamic Morphing Island',
    inspiration: 'Emil Kowalski / iOS Micro-UI',
    hint: '切换 4 种状态，观察过冲弹簧曲线下的尺寸、圆角与内容态变',
    desc: '模拟真实弹簧过冲形变状态机，在待机、音频播放、暗房计时与文件传输间顺滑切换。',
    span: 'half',
    mount: mountDynamicIsland,
  },
  {
    id: 't5-pluck',
    code: '05-5',
    themeId: 'kinetic',
    title: '可拉扯弹性文字弦',
    titleEn: 'Pluckable Guitar-String Type',
    inspiration: 'Interactive Editorial Typography',
    hint: '上下扫过三根文字琴弦，拨动字体振动并弹出五声音阶和弦',
    desc: '指针跨线触发二阶阻尼谐振，字母沿二次贝塞尔曲线弹跳并同步合成清透拨弦音。',
    span: 'wide',
    mount: mountPluckableType,
  },
];
