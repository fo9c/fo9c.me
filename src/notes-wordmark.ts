export type NotesArtId =
  | 'ruled-bars'
  | 'folio-stack'
  | 'stencil-cut'
  | 'code-matrix'
  | 'iso-contour';

export interface NotesArtSpec {
  id: NotesArtId;
  num: string;
  label: string;
  tag: string;
  desc: string;
}

export const NOTES_ART_SCHEMES: NotesArtSpec[] = [
  {
    id: 'ruled-bars',
    num: '01',
    label: '横格纸韵',
    tag: 'Procedural Ruled Bars',
    desc: '全字母程序化横格切片：22 道笔记横格线由顶至底渐进加厚，呼应笔记本与秩序代码'
  },
  {
    id: 'folio-stack',
    num: '02',
    label: '叠页重影',
    tag: 'Layered Folio Stack',
    desc: '五个字母整体呈现四层渐进书页叠影，底端严格平切齐平基线，悬停轻柔错层展开'
  },
  {
    id: 'stencil-cut',
    num: '03',
    label: '纸雕模数',
    tag: 'Modular Paper Cut',
    desc: '全字母建筑纸雕模数：以精准负形切缝与基线标尺贯穿 Notes，利落克制'
  },
  {
    id: 'code-matrix',
    num: '04',
    label: '码阵微点',
    tag: 'Programmatic Matrix',
    desc: '实时采样字形并程序化重建为高精瑞士微方格矩阵，呼应首页 Code & Reality 视觉基因'
  },
  {
    id: 'iso-contour',
    num: '05',
    label: '等高线谱',
    tag: 'Architectural Contours',
    desc: '实心字骨外逐层衍生三道渐淡建筑等高细线，配极细字高标尺，宛如印刷标本图版'
  }
];

const TEXT_ATTRS =
  'x="0" y="124" font-family="Inter, PingFang SC, -apple-system, sans-serif" font-size="132" font-weight="600" letter-spacing="-6.4"';

// ---------------------------------------------------------------------------
// 01 · 横格纸韵 : Procedural 22-bar graduated horizontal notebook stripes across ALL 5 letters
// ---------------------------------------------------------------------------
function renderRuledBarsWordmark(): string {
  const barCount = 22;
  const yStart = 24;
  const yEnd = 125;
  const pitch = (yEnd - yStart) / barCount;
  const bars: string[] = [];

  for (let i = 0; i < barCount; i++) {
    const t = i / (barCount - 1);
    const y = yStart + i * pitch;
    // Progressive thickness: delicate fine notebook rules near top -> rich grounded ink at bottom
    const h = pitch * (0.46 + 0.36 * Math.pow(t, 1.15));
    const op = 0.64 + 0.36 * t;
    bars.push(
      `<rect class="nm-rbar" style="--bar-i:${i};" x="0" y="${y.toFixed(2)}" width="460" height="${h.toFixed(2)}" fill="currentColor" opacity="${op.toFixed(3)}" />`
    );
  }

  return `
    <div class="nm-proc-wrap is-proc-ruled" aria-hidden="true">
      <svg class="nm-proc-svg" viewBox="0 0 430 138" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <mask id="nm-ruled-mask">
            <rect x="0" y="0" width="430" height="138" fill="#000" />
            <text ${TEXT_ATTRS} fill="#fff">Notes</text>
          </mask>
        </defs>
        <g mask="url(#nm-ruled-mask)">
          ${bars.join('')}
        </g>
        <!-- Razor-fine baseline calibration hairline anchoring the ruled bars -->
        <line x1="0" y1="125.5" x2="366" y2="125.5" stroke="currentColor" stroke-width="0.75" opacity="0.18" />
      </svg>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// 02 · 叠页重影 : All 5 letters as a 4-sheet graduated book-page stack, strictly flat at baseline
// ---------------------------------------------------------------------------
function renderFolioStackWordmark(): string {
  return `
    <div class="nm-proc-wrap is-proc-folio" aria-hidden="true">
      <svg class="nm-proc-svg" viewBox="0 0 444 138" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <!-- Hard clip strictly at baseline y=126 so zero sheet ever droops below the page line -->
          <clipPath id="nm-fs-base">
            <rect x="0" y="0" width="444" height="126.5" />
          </clipPath>
        </defs>
        <g clip-path="url(#nm-fs-base)">
          <text class="nm-fs-layer nm-fs-3" ${TEXT_ATTRS} transform="translate(11.5 -7.5)" fill="none" stroke="currentColor" stroke-width="1.05" opacity="0.16">Notes</text>
          <text class="nm-fs-layer nm-fs-2" ${TEXT_ATTRS} transform="translate(7.2 -4.6)" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.32">Notes</text>
          <text class="nm-fs-layer nm-fs-1" ${TEXT_ATTRS} transform="translate(3.4 -2.1)" fill="none" stroke="currentColor" stroke-width="1.35" opacity="0.54">Notes</text>
          <text class="nm-fs-core" ${TEXT_ATTRS} fill="currentColor">Notes</text>
        </g>
      </svg>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// 03 · 纸雕模数 : Architectural laser-cut modular stencil slits across all 5 letters
// ---------------------------------------------------------------------------
function renderStencilCutWordmark(): string {
  // Precision architectural registration slits cut cleanly through horizontal crossbars & diagonal axes
  return `
    <div class="nm-proc-wrap is-proc-stencil" aria-hidden="true">
      <svg class="nm-proc-svg" viewBox="0 0 436 138" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <mask id="nm-stencil-mask">
            <rect x="0" y="0" width="436" height="138" fill="#000" />
            <text ${TEXT_ATTRS} fill="#fff">Notes</text>
            <!-- Clean architectural stencil cuts across the wordmark -->
            <rect x="0" y="55.2" width="436" height="2.6" fill="#000" />
            <rect x="0" y="88.5" width="436" height="2.2" fill="#000" />
            <!-- Crisp diagonal drafting incisions aligned with N's diagonal angle -->
            <polygon points="18,22 21.2,22 82,126 78.8,126" fill="#000" />
            <polygon points="165,48 167.8,48 140,126 137.2,126" fill="#000" />
            <polygon points="282,48 284.8,48 258,126 255.2,126" fill="#000" />
          </mask>
        </defs>
        <!-- Subtle architectural cap-height & x-height drafting hairlines -->
        <line class="nm-st-rule" x1="0" y1="27.5" x2="366" y2="27.5" stroke="currentColor" stroke-width="0.6" opacity="0.14" />
        <line class="nm-st-rule" x1="0" y1="56.5" x2="366" y2="56.5" stroke="currentColor" stroke-width="0.6" opacity="0.16" />
        <line class="nm-st-rule" x1="0" y1="125.5" x2="366" y2="125.5" stroke="currentColor" stroke-width="0.7" opacity="0.22" />
        <rect class="nm-st-fill" x="0" y="0" width="436" height="138" fill="currentColor" mask="url(#nm-stencil-mask)" />
      </svg>
    </div>
  `;
}

// ---------------------------------------------------------------------------
// 04 · 码阵微点 : Live Programmatic Micro-Square Matrix (Interactive Canvas)
// Samples real Inter SemiBold `Notes` and rebuilds ALL 5 letters as a crisp
// architectural micro-square grid with pointer ripple & sparse emerald glints
// ---------------------------------------------------------------------------
function mountCodeMatrixWordmark(host: HTMLElement): () => void {
  host.innerHTML = `
    <div class="nm-proc-wrap is-proc-matrix" aria-hidden="true">
      <canvas class="nm-matrix-canvas"></canvas>
    </div>
  `;
  const wrap = host.querySelector<HTMLElement>('.nm-proc-wrap');
  const canvas = host.querySelector<HTMLCanvasElement>('.nm-matrix-canvas');
  if (!wrap || !canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const W_LOG = 436;
  const H_LOG = 138;
  const PITCH = 3.2; // ultra-fine crisp architectural matrix pitch

  interface Cell {
    x: number;
    y: number;
    alpha: number;
    normX: number;
    normY: number;
    seed: number;
  }

  let cells: Cell[] = [];
  let rafId = 0;
  let pointerX = -999;
  let pointerY = -999;
  let pointerActive = false;
  let energy = 0;
  let disposed = false;

  const sampleText = () => {
    const off = document.createElement('canvas');
    off.width = W_LOG * 2;
    off.height = H_LOG * 2;
    const octx = off.getContext('2d');
    if (!octx) return;
    octx.scale(2, 2);
    octx.fillStyle = '#000';
    octx.font = '600 132px "Inter", "PingFang SC", -apple-system, sans-serif';
    // Match tight display tracking (-0.048em) manually for crisp kerning
    const chars = ['N', 'o', 't', 'e', 's'];
    let curX = 0;
    const track = -6.4;
    chars.forEach((ch, idx) => {
      octx.fillText(ch, curX, 124);
      const m = octx.measureText(ch);
      curX += m.width + (idx < chars.length - 1 ? track : 0);
    });

    const img = octx.getImageData(0, 0, off.width, off.height).data;
    const nextCells: Cell[] = [];
    let idxCounter = 0;
    for (let y = 20; y <= 127; y += PITCH) {
      for (let x = 0; x < W_LOG; x += PITCH) {
        const px = Math.min(off.width - 1, Math.round(x * 2));
        const py = Math.min(off.height - 1, Math.round(y * 2));
        const a = img[(py * off.width + px) * 4 + 3] / 255;
        if (a > 0.22) {
          const seed = Math.sin(idxCounter * 12.9898 + x * 0.31 + y * 0.17) * 43758.5453;
          nextCells.push({
            x,
            y,
            alpha: a,
            normX: x / W_LOG,
            normY: (y - 20) / 107,
            seed: seed - Math.floor(seed)
          });
        }
        idxCounter++;
      }
    }
    cells = nextCells;
  };

  const render = (now: number) => {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(240, rect.width || W_LOG);
    const cssH = cssW * (H_LOG / W_LOG);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(cssW * dpr);
    const ph = Math.round(cssH * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }

    const scale = (cssW / W_LOG) * dpr;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W_LOG, H_LOG);

    const style = getComputedStyle(host);
    const inkColor = style.color || '#141414';
    const t = now * 0.001;

    // Smooth energy decay when pointer leaves
    const targetE = pointerActive ? 1 : 0;
    energy += (targetE - energy) * 0.12;

    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      let dx = 0;
      let dy = 0;
      let boost = 0;

      if (energy > 0.01) {
        const vx = c.x - pointerX;
        const vy = c.y - pointerY;
        const dist = Math.hypot(vx, vy);
        const radius = 52;
        if (dist < radius && dist > 0.1) {
          const k = (1 - dist / radius) * energy;
          const wave = Math.sin(dist * 0.16 - t * 6.5) * 0.5 + 0.5;
          dx = (vx / dist) * k * 4.5 * (0.4 + 0.6 * wave);
          dy = (vy / dist) * k * 2.8 * (0.4 + 0.6 * wave);
          boost = k;
        }
      }

      // Subtle vertical gradation: denser & solid toward baseline, airy micro-grid near top
      const size = PITCH * (0.64 + 0.24 * c.normY) * (0.72 + 0.28 * c.alpha);
      const isGlint = boost > 0.34 && c.seed > 0.91;

      if (isGlint) {
        ctx.fillStyle = '#16A34A';
        ctx.globalAlpha = 0.92;
      } else {
        ctx.fillStyle = inkColor;
        ctx.globalAlpha = Math.min(1, (0.76 + 0.24 * c.normY) * c.alpha);
      }

      const drawY = Math.min(125.5 - size, c.y + dy - size * 0.5);
      ctx.fillRect(c.x + dx - size * 0.5, drawY, size, size);
    }

    ctx.globalAlpha = 1;

    if (pointerActive || energy > 0.015) {
      rafId = requestAnimationFrame(render);
    } else {
      rafId = 0;
    }
  };

  const kick = () => {
    if (!rafId && !disposed) {
      rafId = requestAnimationFrame(render);
    }
  };

  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    pointerX = ((e.clientX - rect.left) / rect.width) * W_LOG;
    pointerY = ((e.clientY - rect.top) / rect.height) * H_LOG;
    pointerActive = true;
    kick();
  };

  const onLeave = () => {
    pointerActive = false;
    kick();
  };

  const onResize = () => {
    render(performance.now());
  };

  sampleText();
  render(performance.now());
  document.fonts?.ready?.then(() => {
    if (!disposed) {
      sampleText();
      render(performance.now());
    }
  });

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', onResize);

  return () => {
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', onResize);
    host.innerHTML = '';
  };
}

// ---------------------------------------------------------------------------
// 05 · 等高线谱 : Solid architectural core + 3 progressive offset contour hairlines + ticks
// ---------------------------------------------------------------------------
function renderIsoContourWordmark(): string {
  return `
    <div class="nm-proc-wrap is-proc-iso" aria-hidden="true">
      <svg class="nm-proc-svg" viewBox="0 0 436 142" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="nm-iso-clip">
            <rect x="0" y="0" width="436" height="127" />
          </clipPath>
        </defs>
        <!-- Typographic specimen registration hairlines (Cap / X / Baseline) -->
        <g stroke="currentColor" stroke-width="0.6" opacity="0.16">
          <line x1="0" y1="27.5" x2="386" y2="27.5" stroke-dasharray="2 4" />
          <line x1="0" y1="54.5" x2="386" y2="54.5" stroke-dasharray="2 4" />
          <line x1="0" y1="125.5" x2="386" y2="125.5" opacity="1.5" />
        </g>
        <!-- Progressive architectural contour echoes clipped razor-flat at baseline -->
        <g clip-path="url(#nm-iso-clip)">
          <text class="nm-iso-ring nm-iso-3" ${TEXT_ATTRS} fill="none" stroke="currentColor" stroke-width="11" stroke-linejoin="round" opacity="0.06">Notes</text>
          <text class="nm-iso-ring nm-iso-2" ${TEXT_ATTRS} fill="none" stroke="currentColor" stroke-width="6.2" stroke-linejoin="round" opacity="0.12">Notes</text>
          <text class="nm-iso-ring nm-iso-1" ${TEXT_ATTRS} fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" opacity="0.22">Notes</text>
          <!-- Crisp inner knockout rim separating contours from the solid ink core -->
          <text ${TEXT_ATTRS} fill="none" stroke="var(--notes-bg, #F7F7F5)" stroke-width="4.4" stroke-linejoin="round">Notes</text>
          <text ${TEXT_ATTRS} fill="none" stroke="currentColor" stroke-width="0.9" stroke-linejoin="round" opacity="0.52">Notes</text>
          <text class="nm-iso-core" ${TEXT_ATTRS} fill="currentColor">Notes</text>
        </g>
      </svg>
    </div>
  `;
}

/**
 * Mounts one of the 5 ALL-LETTER procedural/architectural "Notes" wordmarks inside `host`.
 */
export function mountNotesArtWordmark(host: HTMLElement, artId: NotesArtId): () => void {
  if (artId === 'code-matrix') {
    return mountCodeMatrixWordmark(host);
  }

  if (artId === 'ruled-bars') host.innerHTML = renderRuledBarsWordmark();
  else if (artId === 'folio-stack') host.innerHTML = renderFolioStackWordmark();
  else if (artId === 'stencil-cut') host.innerHTML = renderStencilCutWordmark();
  else host.innerHTML = renderIsoContourWordmark();

  return () => {
    host.innerHTML = '';
  };
}
