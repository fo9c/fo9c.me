export type NotesArtId = 'p-minimal' | 'p-balanced' | 'p-fine' | 'p-sweep' | 'p-bold';

export interface NotesArtSpec {
  id: NotesArtId;
  num: string;
  label: string;
  tag: string;
  desc: string;
}

interface InnerCurlConfig {
  count: number;
  baseWidth: number;
  widthDecay: number;
  taperTop: number;
  gapStart: number;
  stepX: number;
  curlBase: number;
  curlAccel: number;
  curlQuad: number;
  topStart: number;
  topStep: number;
  opBotStart: number;
  opBotDecay: number;
  opTopRatio: number;
}

export const NOTES_ART_SCHEMES: NotesArtSpec[] = [
  {
    id: 'p-minimal',
    num: '01',
    label: '三页克制',
    tag: '3P · 缓弧 · 2.35px',
    desc: '3 层舒朗页距与克制缓弧，留白通透，适合极简耐看的高级出版气质'
  },
  {
    id: 'p-balanced',
    num: '02',
    label: '四页均衡',
    tag: '4P · 柔弧 · 2.15px',
    desc: '4 层黄金比例精校：页厚、层距与渐进对比达到最均衡的节奏'
  },
  {
    id: 'p-fine',
    num: '03',
    label: '五页精装',
    tag: '5P · 细丝 · 1.60px',
    desc: '5 层纤薄精装书页，阶梯落差与渐进淡出更细腻，富有书册厚度感'
  },
  {
    id: 'p-sweep',
    num: '04',
    label: '四页舒展',
    tag: '4P · 深弧 · 2.00px',
    desc: '更大幅度向字腔深处优雅翻卷，顶部落差舒展，翻书意象最具表现力'
  },
  {
    id: 'p-bold',
    num: '05',
    label: '三页建筑',
    tag: '3P · 挺括 · 3.05px',
    desc: '厚实挺括的建筑卡片书页，高对比度渐进，缩小至图标尺寸依然锋利清晰'
  }
];

const PARAM_PRESETS: Record<NotesArtId, InnerCurlConfig> = {
  'p-minimal': {
    count: 3,
    baseWidth: 2.35,
    widthDecay: 0.80,
    taperTop: 0.82,
    gapStart: 2.3,
    stepX: 5.3,
    curlBase: 1.9,
    curlAccel: 1.85,
    curlQuad: 0.25,
    topStart: 2.2,
    topStep: 4.9,
    opBotStart: 0.88,
    opBotDecay: 0.64,
    opTopRatio: 0.56
  },
  'p-balanced': {
    count: 4,
    baseWidth: 2.15,
    widthDecay: 0.81,
    taperTop: 0.80,
    gapStart: 2.0,
    stepX: 4.45,
    curlBase: 2.35,
    curlAccel: 2.15,
    curlQuad: 0.30,
    topStart: 1.8,
    topStep: 4.2,
    opBotStart: 0.90,
    opBotDecay: 0.72,
    opTopRatio: 0.54
  },
  'p-fine': {
    count: 5,
    baseWidth: 1.60,
    widthDecay: 0.84,
    taperTop: 0.80,
    gapStart: 1.8,
    stepX: 3.55,
    curlBase: 1.75,
    curlAccel: 1.65,
    curlQuad: 0.22,
    topStart: 1.4,
    topStep: 3.35,
    opBotStart: 0.90,
    opBotDecay: 0.76,
    opTopRatio: 0.52
  },
  'p-sweep': {
    count: 4,
    baseWidth: 2.00,
    widthDecay: 0.80,
    taperTop: 0.76,
    gapStart: 2.0,
    stepX: 4.35,
    curlBase: 3.35,
    curlAccel: 3.25,
    curlQuad: 0.48,
    topStart: 1.5,
    topStep: 5.0,
    opBotStart: 0.88,
    opBotDecay: 0.70,
    opTopRatio: 0.50
  },
  'p-bold': {
    count: 3,
    baseWidth: 3.05,
    widthDecay: 0.78,
    taperTop: 0.84,
    gapStart: 2.35,
    stepX: 5.85,
    curlBase: 2.1,
    curlAccel: 1.95,
    curlQuad: 0.22,
    topStart: 1.6,
    topStep: 4.5,
    opBotStart: 0.94,
    opBotDecay: 0.66,
    opTopRatio: 0.62
  }
};

// Inter SemiBold (600) precision capital N in 0..100 cap-height space:
// Left stem 0..13.4, Right stem 59.1..72.5, diagonal perp thickness 13.66, razor-flat y=0 & y=100
const CLEAN_N_PATH = 'M 0 0 H 13.4 L 59.1 74 V 0 H 72.5 V 100 H 59.1 L 13.4 26 V 100 H 0 Z';
const DIAG_SLOPE = 74.0 / (59.1 - 13.4); // 1.619256

/**
 * Measures exact live typographic cap-height for Inter SemiBold
 * so the SVG N sits flush on the exact alphabetic baseline of `otes`.
 */
function syncTypographyMetrics(el: HTMLElement): void {
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d');
  if (!ctx) return;

  const REF = 200;
  ctx.font = `600 ${REF}px "Inter", "PingFang SC", -apple-system, sans-serif`;

  const mN = ctx.measureText('N');
  const capRatio = mN.actualBoundingBoxAscent > 20 ? mN.actualBoundingBoxAscent / REF : 0.727;

  el.style.setProperty('--nm-cap', `${capRatio.toFixed(4)}em`);
}

function f(n: number): string {
  return n.toFixed(2);
}

/**
 * Parametrically generates smooth curved book-page ribbons nested strictly inside
 * N's upper-right triangular hollow, with exact diagonal-parallel roots and vertical gradation.
 */
function renderInnerCurlParamWordmark(artId: NotesArtId): string {
  const cfg = PARAM_PRESETS[artId];
  const grads: string[] = [];
  const leaves: string[] = [];

  for (let i = 0; i < cfg.count; i++) {
    const xR = 59.1 - cfg.gapStart - i * cfg.stepX;
    const wBot = cfg.baseWidth * Math.pow(cfg.widthDecay, i);
    const xL = xR - wBot;

    // Exact diagonal y coordinates (tiny 0.55 breathing offset above diagonal crease)
    const yL = (xL - 13.4) * DIAG_SLOPE - 0.55;
    const yR = (xR - 13.4) * DIAG_SLOPE - 0.55;

    const yTop = cfg.topStart + i * cfg.topStep;
    const wTop = wBot * cfg.taperTop;
    const curl = cfg.curlBase + i * cfg.curlAccel + i * i * cfg.curlQuad;

    const topL = xL - curl;
    const topR = topL + wTop;

    const hL = yL - yTop;
    const hR = yR - yTop;

    // Left curve rising smoothly from diagonal root up to top-left tip
    const c1Lx = xL + 0.35;
    const c1Ly = yL - hL * 0.44;
    const c2Lx = topL + curl * 0.36;
    const c2Ly = yTop + hL * 0.27;

    // Right curve returning smoothly from top-right tip back to diagonal root
    const c1Rx = topR + curl * 0.36;
    const c1Ry = yTop + hR * 0.27;
    const c2Rx = xR + 0.35;
    const c2Ry = yR - hR * 0.44;

    const opBot = Math.max(0.16, cfg.opBotStart * Math.pow(cfg.opBotDecay, i));
    const opMid = opBot * 0.87;
    const opTop = opBot * cfg.opTopRatio;

    const gradId = `nm-${artId}-g${i}`;
    grads.push(`
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="currentColor" stop-opacity="${opTop.toFixed(3)}" />
        <stop offset="56%" stop-color="currentColor" stop-opacity="${opMid.toFixed(3)}" />
        <stop offset="100%" stop-color="currentColor" stop-opacity="${opBot.toFixed(3)}" />
      </linearGradient>
    `);

    const d = [
      `M ${f(xL)} ${f(yL)}`,
      `C ${f(c1Lx)} ${f(c1Ly)}, ${f(c2Lx)} ${f(c2Ly)}, ${f(topL)} ${f(yTop)}`,
      `L ${f(topR)} ${f(yTop)}`,
      `C ${f(c1Rx)} ${f(c1Ry)}, ${f(c2Rx)} ${f(c2Ry)}, ${f(xR)} ${f(yR)}`,
      'Z'
    ].join(' ');

    leaves.push(`<path class="nm-in-leaf nm-in-${i + 1}" d="${d}" fill="url(#${gradId})" />`);
  }

  return `
    <span class="nm-word is-art-inner-curl" aria-hidden="true">
      <svg class="nm-glyph nm-glyph-n-tight" viewBox="0 0 73 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="nm-${artId}-clip">
            <polygon points="14.2,0 58.85,0 58.85,73.6" />
          </clipPath>
          ${grads.join('')}
        </defs>
        <path d="${CLEAN_N_PATH}" fill="currentColor" />
        <g clip-path="url(#nm-${artId}-clip)">
          ${leaves.join('')}
        </g>
      </svg><span class="nm-ch">o</span><span class="nm-ch">t</span><span class="nm-ch">e</span><span class="nm-ch">s</span>
    </span>
  `;
}

/**
 * Mounts one of the 5 parametric variations of the 01 inner-curl "Notes" wordmark.
 */
export function mountNotesArtWordmark(host: HTMLElement, artId: NotesArtId): () => void {
  let disposed = false;

  host.innerHTML = renderInnerCurlParamWordmark(artId);

  const wordEl = host.querySelector<HTMLElement>('.nm-word');
  if (wordEl) {
    syncTypographyMetrics(wordEl);
    document.fonts?.ready?.then(() => {
      if (!disposed) syncTypographyMetrics(wordEl);
    });
  }

  return () => {
    disposed = true;
    host.innerHTML = '';
  };
}
