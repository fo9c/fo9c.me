import { playDetentClick, playPaperTear, playStampThud } from './lab-audio';

export interface CuratedExhibit {
  id: string;
  code: string;
  themeId: string;
  title: string;
  titleEn: string;
  inspiration: string;
  hint: string;
  desc: string;
  span?: 'wide' | 'half';
  mount: (stage: HTMLElement) => () => void;
}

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
  return {
    canvas,
    ctx,
    getSize: () => ({ w, h }),
    cleanupResize: () => ro.disconnect(),
  };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// =========================================================================
// THEME 01 · 物理拟物与交互吊牌 (Physical Objects & Tactile Cards)
// =========================================================================

// 01-1: Hanging Verlet Lanyard ID Badge (物理悬垂工牌吊绳)
function mountHangingLanyard(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const N = 11;
  const segLen = 15;
  const nodes = Array.from({ length: N }, (_, i) => ({
    x: 220,
    y: 12 + i * segLen,
    ox: 220,
    oy: 12 + i * segLen,
  }));

  let badgeAngle = 0;
  let badgeAngVel = 0;
  let dragging = false;
  let pointerX = 220;
  let pointerY = 210;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let foilPhase = 0;
  let rafId = 0;

  const badgeW = 148;
  const badgeH = 204;

  const getLocal = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: PointerEvent) => {
    const p = getLocal(e);
    const tip = nodes[N - 1];
    const cx = tip.x - Math.sin(badgeAngle) * (badgeH * 0.52);
    const cy = tip.y + Math.cos(badgeAngle) * (badgeH * 0.52);
    if (Math.hypot(p.x - cx, p.y - cy) < 115) {
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      pointerX = p.x;
      pointerY = p.y;
      grabOffsetX = p.x - tip.x;
      grabOffsetY = p.y - tip.y;
      playDetentClick(1.1);
    }
  };

  const onMove = (e: PointerEvent) => {
    const p = getLocal(e);
    if (dragging) {
      const dx = p.x - pointerX;
      badgeAngVel += dx * 0.0038;
      pointerX = p.x;
      pointerY = p.y;
    }
  };

  const onUp = () => {
    dragging = false;
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  const tick = () => {
    const { w, h } = getSize();
    const anchorX = w * 0.5;
    const anchorY = 12;

    // Verlet integration
    nodes[0].x = anchorX;
    nodes[0].y = anchorY;
    for (let i = 1; i < N; i++) {
      const n = nodes[i];
      const vx = (n.x - n.ox) * 0.985;
      const vy = (n.y - n.oy) * 0.985;
      n.ox = n.x;
      n.oy = n.y;
      n.x += vx;
      n.y += vy + (i === N - 1 ? 0.92 : 0.48);
    }

    if (dragging) {
      const tip = nodes[N - 1];
      tip.x = pointerX - grabOffsetX * 0.45;
      tip.y = Math.max(40, pointerY - grabOffsetY * 0.45);
    }

    // Distance constraints
    for (let iter = 0; iter < 10; iter++) {
      nodes[0].x = anchorX;
      nodes[0].y = anchorY;
      for (let i = 0; i < N - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - segLen) / d;
        if (i === 0) {
          b.x -= dx * diff;
          b.y -= dy * diff;
        } else {
          a.x += dx * diff * 0.5;
          a.y += dy * diff * 0.5;
          b.x -= dx * diff * 0.5;
          b.y -= dy * diff * 0.5;
        }
      }
    }

    // Badge pendulum torque
    const tip = nodes[N - 1];
    const prev = nodes[N - 2];
    const ropeAngle = Math.atan2(tip.x - prev.x, tip.y - prev.y);
    const targetAng = -ropeAngle * 0.9;
    badgeAngVel += (targetAng - badgeAngle) * 0.14;
    badgeAngVel *= 0.88;
    badgeAngle += badgeAngVel;
    foilPhase = badgeAngle * 2.6 + (tip.x - anchorX) * 0.008;

    // Render dark studio wall
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    bg.addColorStop(0, '#1d2027');
    bg.addColorStop(1, '#101216');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle background technical calibration crosshairs
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(anchorX, 0);
    ctx.lineTo(anchorX, h);
    ctx.stroke();

    // Ceiling mounting stud
    ctx.fillStyle = '#3a3e46';
    ctx.beginPath();
    ctx.arc(anchorX, anchorY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b929c';
    ctx.beginPath();
    ctx.arc(anchorX, anchorY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Woven ribbon lanyard (two subtle parallel straps)
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    nodes.forEach((n, i) => (i === 0 ? ctx.moveTo(n.x + 6, n.y + 8) : ctx.lineTo(n.x + 6, n.y + 8)));
    ctx.stroke();

    ctx.strokeStyle = '#1f2329';
    ctx.lineWidth = 12;
    ctx.beginPath();
    nodes.forEach((n, i) => (i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y)));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    nodes.forEach((n, i) => (i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y)));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Draw hanging badge with dynamic cast shadow + metallic clip
    ctx.save();
    ctx.translate(tip.x, tip.y);
    ctx.rotate(badgeAngle);

    // Soft cast shadow
    ctx.save();
    ctx.translate(12, 16);
    roundRectPath(ctx, -badgeW / 2, 14, badgeW, badgeH, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    ctx.restore();

    // Brushed steel lanyard clip
    const clipGrad = ctx.createLinearGradient(-14, -6, 14, 18);
    clipGrad.addColorStop(0, '#cfd5dd');
    clipGrad.addColorStop(0.5, '#686e78');
    clipGrad.addColorStop(1, '#2d3138');
    roundRectPath(ctx, -13, -4, 26, 24, 5);
    ctx.fillStyle = clipGrad;
    ctx.fill();

    // Main badge card body (Matte Obsidian + Foil Edge)
    const cardGrad = ctx.createLinearGradient(-badgeW / 2, 14, badgeW / 2, 14 + badgeH);
    cardGrad.addColorStop(0, '#22262e');
    cardGrad.addColorStop(0.55, '#15181d');
    cardGrad.addColorStop(1, '#0e1014');
    roundRectPath(ctx, -badgeW / 2, 14, badgeW, badgeH, 12);
    ctx.fillStyle = cardGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Punch slot cutout
    roundRectPath(ctx, -18, 24, 36, 7, 3.5);
    ctx.fillStyle = '#0c0e12';
    ctx.fill();

    // Dynamic holographic foil reflection sweep across badge
    ctx.save();
    roundRectPath(ctx, -badgeW / 2, 14, badgeW, badgeH, 12);
    ctx.clip();
    const sheenX = Math.sin(foilPhase) * 140;
    const foil = ctx.createLinearGradient(sheenX - 70, 14, sheenX + 70, 14 + badgeH);
    foil.addColorStop(0, 'rgba(255,255,255,0)');
    foil.addColorStop(0.35, 'rgba(34,197,94,0.14)');
    foil.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    foil.addColorStop(0.65, 'rgba(96,165,250,0.14)');
    foil.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = foil;
    ctx.fillRect(-badgeW / 2, 14, badgeW, badgeH);
    ctx.restore();

    // Badge typography & metallic microchip graphics
    ctx.fillStyle = '#4ade80';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.fillText('LAB ACCESS · 04', -badgeW / 2 + 16, 54);

    ctx.fillStyle = '#f4f2ee';
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillText('fo9c', -badgeW / 2 + 16, 84);

    ctx.fillStyle = 'rgba(244,242,238,0.52)';
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.fillText('CODE & REALITY', -badgeW / 2 + 16, 100);

    // Subtle geometric emblem / metallic chip
    ctx.strokeStyle = 'rgba(244,242,238,0.18)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, -badgeW / 2 + 16, 118, 32, 24, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-badgeW / 2 + 26, 118);
    ctx.lineTo(-badgeW / 2 + 26, 142);
    ctx.moveTo(-badgeW / 2 + 38, 118);
    ctx.lineTo(-badgeW / 2 + 38, 142);
    ctx.stroke();

    // Barcode strip along bottom
    const barY = 172;
    let bx = -badgeW / 2 + 16;
    const widths = [3, 1.5, 4, 2, 1.5, 3, 2, 4, 1.5, 2, 3.5, 1.5, 3, 2, 4, 1.5, 3, 2];
    ctx.fillStyle = 'rgba(244,242,238,0.78)';
    widths.forEach((bw, idx) => {
      if (idx % 2 === 0) ctx.fillRect(bx, barY, bw, 22);
      bx += bw + 2.6;
    });
    ctx.fillStyle = 'rgba(244,242,238,0.45)';
    ctx.font = '500 8.5px "JetBrains Mono", monospace';
    ctx.fillText('FO9C.US & ALSTARG.3A', -badgeW / 2 + 16, 206);

    ctx.restore();

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onUp);
    cleanupResize();
  };
}

// 01-2: Holographic Metallic Pass (全息镭射黑卡)
function mountHolographicPass(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let hovering = false;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    hovering = true;
  };
  const onLeave = () => {
    hovering = false;
    tx = 0;
    ty = 0;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const aimX = hovering ? tx : Math.sin(t * 0.9) * 0.45;
    const aimY = hovering ? ty : Math.cos(t * 0.7) * 0.35;
    cx += (aimX - cx) * 0.1;
    cy += (aimY - cy) * 0.1;

    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, w, h);

    const cw = Math.min(310, w * 0.74);
    const ch = cw * 0.63;
    const centerX = w * 0.5;
    const centerY = h * 0.5;

    ctx.save();
    ctx.translate(centerX, centerY);
    // Perspective skew approximation on 2D canvas for ultra-crisp vector foil
    const scaleX = 1 - Math.abs(cx) * 0.06;
    const scaleY = 1 - Math.abs(cy) * 0.06;
    ctx.transform(scaleX, cy * 0.055, -cx * 0.055, scaleY, cx * 10, cy * 8);

    // Shadow
    ctx.save();
    ctx.translate(-cx * 16, 18 - cy * 12);
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fill();
    ctx.restore();

    // Titanium body
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 14);
    const bodyGrad = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2);
    bodyGrad.addColorStop(0, '#2a2e36');
    bodyGrad.addColorStop(0.5, '#171a20');
    bodyGrad.addColorStop(1, '#0f1116');
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Clipped holographic diffraction layer + guilloché wave lines
    ctx.save();
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 14);
    ctx.clip();

    // Micro guilloché interference curves
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 0.8;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      for (let x = -cw / 2; x <= cw / 2; x += 6) {
        const y = i * 11 + Math.sin(x * 0.032 + i * 0.35 + cx * 1.4) * 14;
        if (x === -cw / 2) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Iridescent Fresnel rainbow spectrum sweep
    const shift = cx * cw * 0.65 + cy * ch * 0.45;
    const holo = ctx.createLinearGradient(-cw * 0.6 + shift, -ch * 0.6, cw * 0.6 + shift, ch * 0.6);
    holo.addColorStop(0.0, 'rgba(255,255,255,0)');
    holo.addColorStop(0.28, 'rgba(56, 189, 248, 0.22)');
    holo.addColorStop(0.42, 'rgba(52, 211, 153, 0.30)');
    holo.addColorStop(0.52, 'rgba(253, 224, 71, 0.24)');
    holo.addColorStop(0.64, 'rgba(244, 114, 182, 0.24)');
    holo.addColorStop(0.85, 'rgba(255,255,255,0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = holo;
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch);

    // Specular point light glare
    const gx = cx * cw * 0.42;
    const gy = cy * ch * 0.42;
    const glare = ctx.createRadialGradient(gx, gy, 4, gx, gy, cw * 0.55);
    glare.addColorStop(0, 'rgba(255,255,255,0.28)');
    glare.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glare;
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    ctx.restore();

    // Brushed metallic border rim
    roundRectPath(ctx, -cw / 2, -ch / 2, cw, ch, 14);
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Gold EMV chip
    const chipX = -cw / 2 + 24;
    const chipY = -12;
    const chipG = ctx.createLinearGradient(chipX, chipY, chipX + 38, chipY + 28);
    chipG.addColorStop(0, '#e8d49a');
    chipG.addColorStop(0.5, '#bfa25a');
    chipG.addColorStop(1, '#856d34');
    roundRectPath(ctx, chipX, chipY, 38, 28, 5);
    ctx.fillStyle = chipG;
    ctx.fill();

    ctx.fillStyle = '#f4f2ee';
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    ctx.fillText('fo9c · ARCHIVE', -cw / 2 + 24, -ch / 2 + 36);

    ctx.fillStyle = 'rgba(244,242,238,0.62)';
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillText('4096  0084  2026  H304', -cw / 2 + 24, ch / 2 - 42);
    ctx.fillStyle = '#4ade80';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('TITANIUM FOIL · EDITION 01', -cw / 2 + 24, ch / 2 - 22);

    ctx.restore();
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

// 01-3: Tearable Thermal Receipt Printer (可撕热敏小票打印机)
function mountThermalReceipt(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.style.cssText =
    'position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:16px;background:radial-gradient(circle at 50% 20%,#1e2128,#111317);overflow:hidden;user-select:none;';

  // Printer head slot
  const head = document.createElement('div');
  head.style.cssText =
    'width:246px;height:38px;border-radius:8px;background:linear-gradient(180deg,#2d3139,#1b1e24);border:1px solid rgba(255,255,255,0.14);box-shadow:0 10px 24px rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:space-between;padding:0 12px;z-index:3;position:relative;';
  head.innerHTML = `<span style="font-family:var(--font-mono);font-size:10px;color:rgba(244,242,238,0.7);letter-spacing:0.08em;">THM-80 PRINTER</span>
    <button type="button" data-print-btn style="height:22px;padding:0 9px;border-radius:4px;border:1px solid rgba(34,197,94,0.5);background:rgba(34,197,94,0.16);color:#86efac;font-family:var(--font-mono);font-size:10px;cursor:pointer;">出纸 PRINT</button>`;

  const slot = document.createElement('div');
  slot.style.cssText = 'width:214px;height:5px;background:#07080a;border-radius:3px;margin-top:-3px;z-index:4;box-shadow:inset 0 2px 4px #000;';

  const paperWrap = document.createElement('div');
  paperWrap.style.cssText = 'width:206px;overflow:visible;z-index:2;margin-top:-2px;position:relative;';

  const paper = document.createElement('div');
  paper.style.cssText =
    'width:206px;background:#f4f1ea;color:#17181b;font-family:var(--font-mono);font-size:10.5px;line-height:1.5;padding:12px 14px 16px;box-shadow:0 14px 32px rgba(0,0,0,0.45);transform-origin:top center;cursor:grab;transition:transform 0.28s cubic-bezier(.22,1,.36,1),opacity 0.25s ease;clip-path:polygon(0 0,100% 0,100% calc(100% - 6px),95% 100%,90% calc(100% - 6px),85% 100%,80% calc(100% - 6px),75% 100%,70% calc(100% - 6px),65% 100%,60% calc(100% - 6px),55% 100%,50% calc(100% - 6px),45% 100%,40% calc(100% - 6px),35% 100%,30% calc(100% - 6px),25% 100%,20% calc(100% - 6px),15% 100%,10% calc(100% - 6px),5% 100%,0 calc(100% - 6px));';

  paperWrap.appendChild(paper);
  wrap.appendChild(head);
  wrap.appendChild(slot);
  wrap.appendChild(paperWrap);
  stage.appendChild(wrap);

  let ticketNo = 42;
  let isTorn = false;
  let dragging = false;
  let startY = 0;
  let pullY = 0;

  const renderTicket = () => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    paper.innerHTML = `
      <div style="text-align:center;font-weight:700;letter-spacing:0.1em;border-bottom:1px dashed #999;padding-bottom:6px;margin-bottom:6px;">
        fo9c · DARKROOM LAB<br/>
        <span style="font-weight:500;font-size:9px;color:#555;">TICKET #00${ticketNo} · ${ts}</span>
      </div>
      <div style="display:flex;justify-content:space-between;"><span>01 H3-CHASSIS</span><span>1.00</span></div>
      <div style="display:flex;justify-content:space-between;"><span>02 VERLET ROPE</span><span>60FPS</span></div>
      <div style="display:flex;justify-content:space-between;"><span>03 AUDIO FOLEY</span><span>ON</span></div>
      <div style="border-top:1px dashed #999;margin-top:6px;padding-top:6px;font-size:9px;color:#444;display:flex;justify-content:space-between;">
        <span>往下拽超过 55px 撕断</span><span>↓</span>
      </div>
      <div style="margin-top:6px;height:18px;background:repeating-linear-gradient(90deg,#111 0 2px,transparent 2px 4px,#111 4px 5px,transparent 5px 8px,#111 8px 11px,transparent 11px 13px);"></div>
    `;
  };

  const printNew = () => {
    ticketNo++;
    isTorn = false;
    pullY = 0;
    renderTicket();
    paper.style.transition = 'none';
    paper.style.opacity = '1';
    paper.style.transform = 'translateY(-135px)';
    void paper.offsetHeight;
    paper.style.transition = 'transform 0.55s steps(10, end)';
    paper.style.transform = 'translateY(0px)';
    for (let i = 0; i < 4; i++) {
      window.setTimeout(() => playDetentClick(1.25 + i * 0.04), i * 85);
    }
  };

  renderTicket();
  const printBtn = head.querySelector('[data-print-btn]') as HTMLButtonElement;
  printBtn.addEventListener('click', printNew);

  const onDown = (e: PointerEvent) => {
    if (isTorn) return;
    dragging = true;
    startY = e.clientY;
    paper.setPointerCapture(e.pointerId);
    paper.style.transition = 'none';
    paper.style.cursor = 'grabbing';
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging || isTorn) return;
    pullY = Math.max(0, e.clientY - startY);
    const tilt = Math.min(8, pullY * 0.08);
    paper.style.transform = `translateY(${pullY}px) rotate(${tilt * 0.4}deg)`;
    if (pullY > 62) {
      isTorn = true;
      dragging = false;
      playPaperTear();
      paper.style.transition = 'transform 0.42s cubic-bezier(.4,0,.2,1), opacity 0.35s ease';
      paper.style.transform = `translateY(${pullY + 130}px) rotate(10deg)`;
      paper.style.opacity = '0';
      window.setTimeout(printNew, 680);
    }
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    paper.style.cursor = 'grab';
    if (!isTorn) {
      paper.style.transition = 'transform 0.3s cubic-bezier(.22,1,.36,1)';
      paper.style.transform = 'translateY(0px)';
    }
  };

  paper.addEventListener('pointerdown', onDown);
  paper.addEventListener('pointermove', onMove);
  paper.addEventListener('pointerup', onUp);

  return () => {
    printBtn.removeEventListener('click', printNew);
    paper.removeEventListener('pointerdown', onDown);
    paper.removeEventListener('pointermove', onMove);
    paper.removeEventListener('pointerup', onUp);
  };
}

// 01-4: Pull-Out Vinyl Record Sleeve (黑胶唱片抽拉唱套)
function mountVinylSleeve(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let pullTarget = 0.38;
  let pullCur = 0.38;
  let spinning = true;
  let discAngle = 0;
  let dragging = false;
  let startX = 0;
  let startPull = 0;
  let rafId = 0;

  const onDown = (e: PointerEvent) => {
    dragging = true;
    startX = e.clientX;
    startPull = pullTarget;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    pullTarget = Math.max(0.08, Math.min(0.92, startPull + dx / 130));
  };
  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(e.clientX - startX) < 6) {
      spinning = !spinning;
      pullTarget = spinning ? 0.65 : 0.14;
      playDetentClick(spinning ? 1.15 : 0.85);
    }
  };

  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);

  const tick = () => {
    const { w, h } = getSize();
    pullCur += (pullTarget - pullCur) * 0.12;
    if (spinning) discAngle += 0.032 * (0.4 + pullCur * 0.8);

    ctx.fillStyle = '#121418';
    ctx.fillRect(0, 0, w, h);

    const sleeveSize = Math.min(200, h * 0.72, w * 0.44);
    const sx = w * 0.5 - sleeveSize * 0.62 - pullCur * sleeveSize * 0.12;
    const sy = (h - sleeveSize) * 0.5;
    const r = sleeveSize * 0.47;
    const discX = sx + sleeveSize * 0.52 + pullCur * sleeveSize * 0.56;
    const discY = sy + sleeveSize * 0.5;

    // Vinyl disc shadow
    ctx.save();
    ctx.beginPath();
    ctx.arc(discX + 8, discY + 12, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fill();

    // Glossy grooved vinyl record
    ctx.translate(discX, discY);
    ctx.rotate(discAngle);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0e1013';
    ctx.fill();

    // Concentric micro grooves
    for (let gr = r * 0.38; gr < r * 0.96; gr += 2.6) {
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.strokeStyle = gr % 5.2 < 2.6 ? 'rgba(255,255,255,0.065)' : 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Anisotropic vinyl specular cone highlight (stays fixed relative to studio light!)
    ctx.rotate(-discAngle);
    const cone = ctx.createConicGradient(0.4, 0, 0);
    cone.addColorStop(0.0, 'rgba(255,255,255,0)');
    cone.addColorStop(0.08, 'rgba(255,255,255,0.16)');
    cone.addColorStop(0.16, 'rgba(255,255,255,0)');
    cone.addColorStop(0.5, 'rgba(255,255,255,0)');
    cone.addColorStop(0.58, 'rgba(255,255,255,0.14)');
    cone.addColorStop(0.66, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = cone;
    ctx.fill();

    // Center record label (rotates with vinyl)
    ctx.rotate(discAngle);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#8b3124';
    ctx.fill();
    ctx.fillStyle = '#f4f2ee';
    ctx.font = '600 8px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SIDE A · 33⅓', 0, -r * 0.14);
    ctx.fillText('fo9c', 0, r * 0.21);
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#111317';
    ctx.fill();
    ctx.restore();

    // Matte archival paper record sleeve on top (left side)
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(sx + 8, sy + 10, sleeveSize, sleeveSize);

    const sleeveGrad = ctx.createLinearGradient(sx, sy, sx + sleeveSize, sy + sleeveSize);
    sleeveGrad.addColorStop(0, '#eae6dc');
    sleeveGrad.addColorStop(1, '#d6d0c4');
    ctx.fillStyle = sleeveGrad;
    ctx.fillRect(sx, sy, sleeveSize, sleeveSize);

    // Sleeve spine crease & Swiss typography
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(sx + 10, sy, 1.5, sleeveSize);

    ctx.fillStyle = '#15171b';
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText('CODE &', sx + 20, sy + 38);
    ctx.fillText('REALITY', sx + 20, sy + 58);

    ctx.fillStyle = '#15171b';
    ctx.fillRect(sx + 20, sy + 72, sleeveSize - 40, 2);

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(sx + sleeveSize - 28, sy + 32, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4c4f54';
    ctx.font = '500 9px "JetBrains Mono", monospace';
    ctx.fillText('LP-004 // STEREO', sx + 20, sy + sleeveSize - 30);
    ctx.fillText(spinning ? '● PLAYING 33⅓ RPM' : '○ PAUSED · DRAG OUT', sx + 20, sy + sleeveSize - 16);
    ctx.restore();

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

// 01-5: Peel & Slap Vinyl Stickers (磁吸物理贴纸墙)
function mountStickerWall(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const desk = document.createElement('div');
  desk.style.cssText =
    'position:relative;width:100%;height:100%;background:radial-gradient(circle at 50% 50%,#1d2026,#111317);background-image:radial-gradient(rgba(255,255,255,0.06) 1px,transparent 1px);background-size:18px 18px;overflow:hidden;user-select:none;';
  stage.appendChild(desk);

  const items = [
    { text: 'fo9c LAB', bg: '#f4f2ee', fg: '#111317', rot: -6, x: 18, y: 24, radius: '8px' },
    { text: 'UNIT 4 // H3', bg: '#8a3224', fg: '#f6f0ea', rot: 7, x: 52, y: 18, radius: '4px' },
    { text: '★ 2026', bg: '#22c55e', fg: '#09150d', rot: -11, x: 64, y: 58, radius: '999px' },
    { text: 'FRAGILE · OPTICS', bg: '#d9b54a', fg: '#141518', rot: 4, x: 14, y: 60, radius: '3px' },
    { text: 'CODE & REALITY', bg: '#1e2430', fg: '#e5ecf6', rot: -3, x: 38, y: 42, radius: '6px' },
  ];

  let topZ = 10;
  const cleanups: (() => void)[] = [];

  items.forEach((it) => {
    const el = document.createElement('div');
    el.textContent = it.text;
    el.style.cssText = `position:absolute;left:${it.x}%;top:${it.y}%;padding:10px 16px;border-radius:${it.radius};background:${it.bg};color:${it.fg};font-family:var(--font-mono);font-size:12px;font-weight:700;letter-spacing:0.06em;border:3px solid #f7f6f2;box-shadow:0 8px 18px rgba(0,0,0,0.45);transform:rotate(${it.rot}deg);cursor:grab;transition:box-shadow 0.16s ease,scale 0.16s ease;touch-action:none;`;
    desk.appendChild(el);

    let dragging = false;
    let ox = 0;
    let oy = 0;
    let curRot = it.rot;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      topZ++;
      el.style.zIndex = String(topZ);
      const rect = el.getBoundingClientRect();
      const parent = desk.getBoundingClientRect();
      ox = e.clientX - rect.left;
      oy = e.clientY - rect.top;
      el.style.left = `${rect.left - parent.left}px`;
      el.style.top = `${rect.top - parent.top}px`;
      el.style.cursor = 'grabbing';
      el.style.boxShadow = '0 22px 36px rgba(0,0,0,0.62)';
      el.style.transform = `rotate(${curRot * 0.4}deg) scale(1.09)`;
      el.setPointerCapture(e.pointerId);
      playDetentClick(1.25);
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const parent = desk.getBoundingClientRect();
      const nx = Math.max(4, Math.min(parent.width - el.offsetWidth - 4, e.clientX - parent.left - ox));
      const ny = Math.max(4, Math.min(parent.height - el.offsetHeight - 4, e.clientY - parent.top - oy));
      el.style.left = `${nx}px`;
      el.style.top = `${ny}px`;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      curRot = (Math.random() - 0.5) * 18;
      el.style.cursor = 'grab';
      el.style.boxShadow = '0 8px 18px rgba(0,0,0,0.45)';
      el.style.transform = `rotate(${curRot}deg) scale(1)`;
      playStampThud();
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    cleanups.push(() => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
    });
  });

  return () => cleanups.forEach((fn) => fn());
}

// =========================================================================
// THEME 02 · 3D 空间与光学材质 (3D Sculptural & Optical Materials)
// =========================================================================

// 02-1: Refractive Optical Glass Loupe (实时折射光学透镜)
function mountOpticalLoupe(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  let lx = 0.5;
  let ly = 0.5;
  let tx = 0.5;
  let ty = 0.5;
  let active = false;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width;
    ty = (e.clientY - r.top) / r.height;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  const drawEditorialSheet = (c: CanvasRenderingContext2D, w: number, h: number, tint = '#f2efe9') => {
    c.fillStyle = '#121418';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,0.06)';
    c.lineWidth = 1;
    for (let x = 24; x < w; x += 36) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 24; y < h; y += 36) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.fillStyle = tint;
    c.font = `700 ${Math.round(Math.min(54, w * 0.11))}px "Space Grotesk", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('OPTICAL', w * 0.5, h * 0.38);
    c.fillText('REFRACTION', w * 0.5, h * 0.62);

    c.fillStyle = 'rgba(74, 222, 128, 0.72)';
    c.font = '500 10px "JetBrains Mono", monospace';
    c.fillText('F/1.4 · ASPHERICAL CROWN GLASS · IOR 1.52', w * 0.5, h * 0.84);
  };

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const goalX = active ? tx : 0.5 + Math.cos(t * 0.8) * 0.24;
    const goalY = active ? ty : 0.5 + Math.sin(t * 1.1) * 0.16;
    lx += (goalX - lx) * 0.14;
    ly += (goalY - ly) * 0.14;

    drawEditorialSheet(ctx, w, h);

    const cx = lx * w;
    const cy = ly * h;
    const rad = Math.min(78, Math.min(w, h) * 0.28);

    // Shadow under lens
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + 10, cy + 14, rad, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.fill();

    // Clipped magnified chromatic interior (RGB channel slight radial shift!)
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.clip();

    const drawMag = (scale: number, ox: number, oy: number, tint: string, alpha: number) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx + ox, cy + oy);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
      drawEditorialSheet(ctx, w, h, tint);
      ctx.restore();
    };
    drawMag(1.56, 0, 0, '#f4f2ee', 1);
    ctx.globalCompositeOperation = 'screen';
    drawMag(1.62, 3.2, 0, 'rgba(248,113,113,0.55)', 0.55);
    drawMag(1.50, -3.2, 0, 'rgba(56,189,248,0.55)', 0.55);
    ctx.globalCompositeOperation = 'source-over';

    // Convex dome glass sheen
    const glare = ctx.createRadialGradient(cx - rad * 0.34, cy - rad * 0.34, 4, cx, cy, rad);
    glare.addColorStop(0, 'rgba(255,255,255,0.34)');
    glare.addColorStop(0.55, 'rgba(255,255,255,0.04)');
    glare.addColorStop(1, 'rgba(0,0,0,0.38)');
    ctx.fillStyle = glare;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    ctx.restore();

    // Machined anodized black aluminum lens bezel ring
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = '#9aa1ab';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 3, 0, Math.PI * 2);
    ctx.strokeStyle = '#252830';
    ctx.lineWidth = 3;
    ctx.stroke();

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

// 02-2: 3D Magnetic Compass Needle Field (3D 磁偶极罗盘阵)
function mountMagneticCompassField(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const COLS = 9;
  const ROWS = 6;
  const needles = Array.from({ length: COLS * ROWS }, () => ({ a: 0, v: 0 }));
  let mx = 0.5;
  let my = 0.5;
  let active = false;
  let polarity = 1;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = (e.clientY - r.top) / r.height;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  const onClick = () => {
    polarity *= -1;
    needles.forEach((n) => (n.v += (Math.random() - 0.5) * 0.45));
    playDetentClick(polarity > 0 ? 1.1 : 0.8);
  };

  canvas.style.cursor = 'pointer';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    const px = (active ? mx : 0.5 + Math.cos(t * 0.9) * 0.34) * w;
    const py = (active ? my : 0.5 + Math.sin(t * 1.2) * 0.28) * h;

    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, w, h);

    const padX = w * 0.1;
    const padY = h * 0.14;
    const stepX = (w - padX * 2) / (COLS - 1);
    const stepY = (h - padY * 2) / (ROWS - 1);
    const len = Math.min(stepX, stepY) * 0.42;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const n = needles[idx];
        const nx = padX + c * stepX;
        const ny = padY + r * stepY;
        const target = Math.atan2(py - ny, px - nx) + (polarity < 0 ? Math.PI : 0);

        // Shortest-angle spring physics
        let diff = target - n.a;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        n.v += diff * 0.14;
        n.v *= 0.82;
        n.a += n.v;

        const dist = Math.hypot(px - nx, py - ny);
        const prox = Math.max(0, 1 - dist / (w * 0.45));

        ctx.save();
        ctx.translate(nx, ny);

        // Subtle bearing ring
        ctx.beginPath();
        ctx.arc(0, 0, len * 0.72, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.05 + prox * 0.09})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.rotate(n.a);
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.moveTo(len + 2, 3);
        ctx.lineTo(-len * 0.8 + 2, 5.5);
        ctx.lineTo(-len * 0.8 + 2, 0.5);
        ctx.closePath();
        ctx.fill();

        // South tail (brushed steel)
        ctx.fillStyle = '#5a606b';
        ctx.beginPath();
        ctx.moveTo(0, -3.2);
        ctx.lineTo(-len * 0.85, 0);
        ctx.lineTo(0, 3.2);
        ctx.closePath();
        ctx.fill();

        // North tip (emerald or signal vermilion on polarity flip)
        ctx.fillStyle = polarity > 0 ? (prox > 0.35 ? '#4ade80' : '#22c55e') : '#e05a47';
        ctx.beginPath();
        ctx.moveTo(0, -3.2);
        ctx.lineTo(len, 0);
        ctx.lineTo(0, 3.2);
        ctx.closePath();
        ctx.fill();

        // Brass jewel pivot pin
        ctx.beginPath();
        ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#d4bd7e';
        ctx.fill();
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('click', onClick);
    cleanupResize();
  };
}

// 02-3: Ribbed Lenticular Glass Poster (光栅条纹透镜海报)
function mountLenticularGlass(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const bufA = document.createElement('canvas');
  const bufB = document.createElement('canvas');
  let phase = 0.5;
  let targetPhase = 0.5;
  let active = false;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    targetPhase = (e.clientX - r.left) / r.width;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  let lastW = 0;
  let lastH = 0;
  const renderSources = (w: number, h: number) => {
    bufA.width = bufB.width = w;
    bufA.height = bufB.height = h;
    const ca = bufA.getContext('2d')!;
    const cb = bufB.getContext('2d')!;

    // Poster A: Warm paper editorial CODE
    ca.fillStyle = '#ece8df';
    ca.fillRect(0, 0, w, h);
    ca.fillStyle = '#121418';
    ca.font = `700 ${Math.round(Math.min(82, w * 0.22))}px "Space Grotesk", sans-serif`;
    ca.textAlign = 'center';
    ca.textBaseline = 'middle';
    ca.fillText('CODE', w * 0.5, h * 0.5);

    // Poster B: Deep darkroom emerald REALITY
    cb.fillStyle = '#0d1512';
    cb.fillRect(0, 0, w, h);
    cb.fillStyle = '#22c55e';
    cb.font = `700 ${Math.round(Math.min(74, w * 0.18))}px "Space Grotesk", sans-serif`;
    cb.textAlign = 'center';
    cb.textBaseline = 'middle';
    cb.fillText('REALITY', w * 0.5, h * 0.5);
  };

  let t = 0;
  const tick = () => {
    t += 0.016;
    const { w, h } = getSize();
    if (w !== lastW || h !== lastH) {
      lastW = w;
      lastH = h;
      renderSources(w, h);
    }
    const aim = active ? targetPhase : 0.5 + Math.sin(t * 0.9) * 0.48;
    phase += (aim - phase) * 0.12;

    const reedW = 14;
    const reeds = Math.ceil(w / reedW);
    for (let i = 0; i < reeds; i++) {
      const rx = i * reedW;
      const split = Math.max(0, Math.min(1, phase + Math.sin(i * 0.15 + phase * 3.14) * 0.08));
      const wA = Math.round(reedW * split);
      const wB = reedW - wA;

      if (wA > 0) {
        ctx.drawImage(bufA, rx, 0, reedW, h, rx, 0, wA, h);
      }
      if (wB > 0) {
        ctx.drawImage(bufB, rx, 0, reedW, h, rx + wA, 0, wB, h);
      }

      // Cylindrical glass reed specular shading
      const g = ctx.createLinearGradient(rx, 0, rx + reedW, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.34)');
      g.addColorStop(0.24, 'rgba(255,255,255,0.20)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.02)');
      g.addColorStop(1, 'rgba(0,0,0,0.38)');
      ctx.fillStyle = g;
      ctx.fillRect(rx, 0, reedW, h);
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

// 02-4: 3D Isometric Kinetic Architectural Plinths (3D 悬浮建筑体块阵)
function mountIsometricPlinths(stage: HTMLElement): () => void {
  const { canvas, ctx, getSize, cleanupResize } = setupCanvas(stage);
  const N = 6;
  const heights = Array.from({ length: N * N }, () => 18);
  const vels = Array.from({ length: N * N }, () => 0);
  let mx = 0.5;
  let my = 0.5;
  let active = false;
  let pulseT = -10;
  let rafId = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = (e.clientY - r.top) / r.height;
    active = true;
  };
  const onLeave = () => {
    active = false;
  };
  const onClick = () => {
    pulseT = 0;
    playDetentClick(0.95);
  };
  canvas.style.cursor = 'pointer';
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);

  let t = 0;
  const tick = () => {
    t += 0.016;
    if (pulseT >= 0) pulseT += 0.06;
    const { w, h } = getSize();

    ctx.fillStyle = '#111317';
    ctx.fillRect(0, 0, w, h);

    const tileW = Math.min(36, w / 11);
    const tileH = tileW * 0.54;
    const originX = w * 0.5;
    const originY = h * 0.36;

    const px = (active ? mx : 0.5 + Math.cos(t * 0.8) * 0.25) * w;
    const py = (active ? my : 0.52 + Math.sin(t * 1.0) * 0.16) * h;

    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        const idx = gy * N + gx;
        const isoX = originX + (gx - gy) * tileW;
        const isoY = originY + (gx + gy) * tileH;
        const d = Math.hypot(px - isoX, py - isoY);
        const prox = Math.max(0, 1 - d / 150);
        const radialD = Math.hypot(gx - (N - 1) / 2, gy - (N - 1) / 2);
        const wave =
          pulseT >= 0 && pulseT < 6
            ? Math.max(0, Math.cos((radialD - pulseT * 1.4) * 1.8) * Math.exp(-pulseT * 0.5)) * 42
            : 0;

        const targetH = 16 + prox * 62 + wave + Math.sin(t * 1.8 + gx * 0.6 + gy * 0.6) * 5;
        vels[idx] += (targetH - heights[idx]) * 0.16;
        vels[idx] *= 0.78;
        heights[idx] += vels[idx];

        const bh = Math.max(6, heights[idx]);
        const topY = isoY - bh;
        const s = tileW * 0.88;
        const sh = tileH * 0.88;

        // Top face (warm emerald highlight on elevated blocks)
        const hi = Math.min(1, Math.max(0, (bh - 22) / 58));
        ctx.beginPath();
        ctx.moveTo(isoX, topY - sh);
        ctx.lineTo(isoX + s, topY);
        ctx.lineTo(isoX, topY + sh);
        ctx.lineTo(isoX - s, topY);
        ctx.closePath();
        const rCol = Math.round(48 + hi * 40);
        const gCol = Math.round(52 + hi * 155);
        const bCol = Math.round(60 + hi * 58);
        ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
        ctx.fill();

        // Left face
        ctx.beginPath();
        ctx.moveTo(isoX - s, topY);
        ctx.lineTo(isoX, topY + sh);
        ctx.lineTo(isoX, isoY + sh);
        ctx.lineTo(isoX - s, isoY);
        ctx.closePath();
        ctx.fillStyle = '#242830';
        ctx.fill();

        // Right face
        ctx.beginPath();
        ctx.moveTo(isoX + s, topY);
        ctx.lineTo(isoX, topY + sh);
        ctx.lineTo(isoX, isoY + sh);
        ctx.lineTo(isoX + s, isoY);
        ctx.closePath();
        ctx.fillStyle = '#181b21';
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('click', onClick);
    cleanupResize();
  };
}

// 02-5: 3D Spatial Card Stack Fan (3D 空间翻转索引卡片堆)
function mountSpatialCardDeck(stage: HTMLElement): () => void {
  stage.innerHTML = '';
  const root = document.createElement('div');
  root.style.cssText =
    'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;perspective:900px;background:radial-gradient(circle at 50% 45%,#1d2129,#101216);overflow:hidden;user-select:none;';
  stage.appendChild(root);

  const cardsData = [
    { num: '01 / 05', title: 'H3 Hardware', sub: 'Modular Brushed Aluminum', accent: '#22c55e' },
    { num: '02 / 05', title: 'Optical Rail', sub: 'Calibrated Darkroom Rig', accent: '#60a5fa' },
    { num: '03 / 05', title: 'Verlet Rope', sub: 'Constraint Solver Pass', accent: '#e05a47' },
    { num: '04 / 05', title: 'Riso Overprint', sub: '3-Drum Soy Ink Study', accent: '#eab308' },
    { num: '05 / 05', title: 'Kinetic Type', sub: 'Time-Slit Displacement', accent: '#c084fc' },
  ];

  let order = [0, 1, 2, 3, 4];
  let dragX = 0;
  let dragging = false;
  let startX = 0;

  const cardEls = cardsData.map((d) => {
    const el = document.createElement('div');
    el.style.cssText =
      'position:absolute;width:214px;height:142px;border-radius:12px;background:linear-gradient(155deg,#242933,#15181e);border:1px solid rgba(255,255,255,0.16);box-shadow:0 16px 34px rgba(0,0,0,0.48);padding:16px 18px;display:flex;flex-direction:column;justify-content:space-between;cursor:grab;transition:transform 0.42s cubic-bezier(.22,1,.36,1),opacity 0.35s ease;touch-action:none;';
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font-family:var(--font-mono);font-size:10px;color:rgba(244,242,238,0.55);">
        <span>${d.num}</span>
        <span style="width:16px;height:3px;border-radius:2px;background:${d.accent};display:inline-block;"></span>
      </div>
      <div>
        <div style="font-family:var(--font-display);font-size:19px;font-weight:600;color:#f4f2ee;letter-spacing:-0.02em;">${d.title}</div>
        <div style="font-family:var(--font-mono);font-size:10px;color:rgba(244,242,238,0.52);margin-top:4px;">${d.sub}</div>
      </div>
      <div style="font-family:var(--font-mono);font-size:9px;color:rgba(244,242,238,0.38);">左右拖拽或点击切牌 →</div>
    `;
    root.appendChild(el);
    return el;
  });

  const layout = () => {
    order.forEach((cardIdx, pos) => {
      const el = cardEls[cardIdx];
      el.style.zIndex = String(10 - pos);
      const tx = pos === 0 ? dragX : pos * 18 - 10;
      const ty = pos * -10 + 14;
      const tz = -pos * 54;
      const ry = pos === 0 ? dragX * 0.14 : -10 - pos * 2;
      const rot = pos === 0 ? dragX * 0.05 : pos * 2.4;
      el.style.transition = dragging && pos === 0 ? 'none' : 'transform 0.42s cubic-bezier(.22,1,.36,1),opacity 0.35s ease';
      el.style.transform = `translate3d(${tx}px, ${ty}px, ${tz}px) rotateY(${ry}deg) rotateZ(${rot}deg)`;
      el.style.opacity = String(1 - pos * 0.14);
    });
  };
  layout();

  const cycleNext = () => {
    const first = order.shift()!;
    order.push(first);
    dragX = 0;
    playDetentClick(1.1);
    layout();
  };

  const onDown = (e: PointerEvent) => {
    dragging = true;
    startX = e.clientX;
    dragX = 0;
    root.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    dragX = e.clientX - startX;
    layout();
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(dragX) > 48 || Math.abs(dragX) < 5) {
      cycleNext();
    } else {
      dragX = 0;
      layout();
    }
  };

  root.addEventListener('pointerdown', onDown);
  root.addEventListener('pointermove', onMove);
  root.addEventListener('pointerup', onUp);

  return () => {
    root.removeEventListener('pointerdown', onDown);
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointerup', onUp);
  };
}

export const EXHIBITS_THEMES_1_AND_2: CuratedExhibit[] = [
  // Theme 01: Physical Objects & Tactile Cards
  {
    id: 't1-lanyard',
    code: '01-1',
    themeId: 'objects',
    title: '物理悬垂工牌吊绳',
    titleEn: 'Hanging Lanyard ID Badge',
    inspiration: 'Vercel Ship / Basement Studio',
    hint: '按住工牌拖拽甩动，感受 Verlet 绳索物理与镭射扫光',
    desc: '多节点 Verlet 绳索约束 + 摆锤力矩 + 实时动态全息扫光，模拟真实金属卡扣与哑光工牌的重量感。',
    span: 'half',
    mount: mountHangingLanyard,
  },
  {
    id: 't1-holo',
    code: '01-2',
    themeId: 'objects',
    title: '全息镭射钛金黑卡',
    titleEn: 'Holographic Titanium Pass',
    inspiration: 'Apple Card / Stripe Press',
    hint: '移动指针倾斜卡面，观察菲涅尔彩虹衍射与微雕扭索纹',
    desc: '金属拉丝底纹叠加扭索干涉线与实时彩虹菲涅尔折射带，还原高定实体会员卡的镜面质感。',
    span: 'half',
    mount: mountHolographicPass,
  },
  {
    id: 't1-receipt',
    code: '01-3',
    themeId: 'objects',
    title: '可撕热敏小票打印机',
    titleEn: 'Tearable Thermal Receipt',
    inspiration: 'Teenage Engineering / Indie Studio',
    hint: '点击「出纸」步进打印，按住纸条往下拉超过阈值撕断',
    desc: '步进马达顿挫出纸节奏配合锯齿刀口、实时时间戳与撕纸音效，模拟真实桌面票据机的触感。',
    span: 'half',
    mount: mountThermalReceipt,
  },
  {
    id: 't1-vinyl',
    code: '01-4',
    themeId: 'objects',
    title: '黑胶唱片抽拉唱套',
    titleEn: 'Pull-Out Vinyl Sleeve',
    inspiration: 'Sound Designer Portfolio',
    hint: '左右拖拽抽出黑胶唱片，点击切换 33⅓ RPM 旋转播放',
    desc: '哑光纸质唱套搭配各向异性锥形反光黑胶纹路，抽拉位移与转速联动，还原实体唱片仪式感。',
    span: 'half',
    mount: mountVinylSleeve,
  },
  {
    id: 't1-stickers',
    code: '01-5',
    themeId: 'objects',
    title: '磁吸物理贴纸墙',
    titleEn: 'Peel & Slap Vinyl Stickers',
    inspiration: 'Read.cv / Playful Indie Desk',
    hint: '任意撕起、拖动并拍贴任意一张 PVC 模切贴纸',
    desc: '抓取时抬升投影与微缩放，松手以随机偏角「拍」回桌垫并触发低频拍击声，带出轻松个人性格。',
    span: 'wide',
    mount: mountStickerWall,
  },

  // Theme 02: 3D Sculptural & Optical Materials
  {
    id: 't2-loupe',
    code: '02-1',
    themeId: 'spatial',
    title: '实时折射光学放大镜',
    titleEn: 'Refractive Optical Loupe',
    inspiration: 'Swiss Print / Codrops Optics',
    hint: '移动光学透镜扫过排版底纸，观察色散与凸镜放大',
    desc: '模拟非球面冕牌玻璃的 1.56× 放大、边缘 RGB 色散偏移与顶部球面反光。',
    span: 'half',
    mount: mountOpticalLoupe,
  },
  {
    id: 't2-compass',
    code: '02-2',
    themeId: 'spatial',
    title: '3D 磁偶极罗盘矩阵',
    titleEn: 'Magnetic Compass Field',
    inspiration: 'Kinetic Art Installation',
    hint: '移动指针牵引 54 枚磁针偏转，点击翻转南北磁极',
    desc: '每枚指针独立解算最短角弹簧阻尼，点按切换红/绿磁极方向触发机械复位波。',
    span: 'half',
    mount: mountMagneticCompassField,
  },
  {
    id: 't2-lenticular',
    code: '02-3',
    themeId: 'spatial',
    title: '光栅条纹透镜海报',
    titleEn: 'Ribbed Lenticular Glass',
    inspiration: 'Architectural Fluted Glass',
    hint: '左右划过竖向条纹玻璃，在 CODE 与 REALITY 间光学变图',
    desc: '柱面长虹玻璃对双海报进行逐条相位切片并叠加柱面高光，随视线水平角无缝切换两幅画面。',
    span: 'half',
    mount: mountLenticularGlass,
  },
  {
    id: 't2-plinths',
    code: '02-4',
    themeId: 'spatial',
    title: '3D 悬浮建筑体块阵',
    titleEn: 'Isometric Kinetic Plinths',
    inspiration: 'Active Theory / Brutalist 3D',
    hint: '悬停抬升建筑柱阵，点击释放径向高程冲击波',
    desc: '36 根等轴测深色体块具备独立弹性高度求解，抬升时顶面过渡至暗房荧光绿。',
    span: 'half',
    mount: mountIsometricPlinths,
  },
  {
    id: 't2-deck',
    code: '02-5',
    themeId: 'spatial',
    title: '3D 空间翻转索引卡堆',
    titleEn: '3D Spatial Index Deck',
    inspiration: 'Apple Vision / Archival UI',
    hint: '左右拖拽或轻点前卡，将其甩回纵深卡堆底部',
    desc: '真实 CSS 3D 纵深透视栈，拖拽随位移产生偏航与倾角，松手以弹簧曲线重排层级。',
    span: 'wide',
    mount: mountSpatialCardDeck,
  },
];
