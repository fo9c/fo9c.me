export type HoverStyleId = 'fluid-wave' | 'fluid-ripple' | 'invert-tiles' | 'matrix-mosaic';

export const HOVER_STYLES: Array<{
  id: HoverStyleId;
  label: string;
  desc: string;
}> = [
  {
    id: 'fluid-wave',
    label: '流体波浪',
    desc: '承袭首页 F1 流体波浪与微点网屏，自光标处扫过封面并自然消散'
  },
  {
    id: 'fluid-ripple',
    label: '液态折射',
    desc: '静谧的双峰流体波纹折射掠过画面，随即还原清晰原图'
  },
  {
    id: 'invert-tiles',
    label: '区块反相',
    desc: '移入瞬间闪现局部灰白反相区块，随即还原清晰画面'
  },
  {
    id: 'matrix-mosaic',
    label: '微格置换',
    desc: '移入瞬间采样原图明度闪现黑白灰微方格，随即消散复原'
  }
];

interface FO9CApi {
  getPaperHex?: () => string;
  getPaperRgbVec?: () => [number, number, number];
}

function getPaperRgbVec(): [number, number, number] {
  const api = (window as unknown as { FO9C?: FO9CApi }).FO9C;
  if (api?.getPaperRgbVec) return api.getPaperRgbVec();
  return document.documentElement.dataset.paper === 'warm'
    ? [0.9529, 0.9451, 0.9216]
    : [1.0, 1.0, 1.0];
}

function getPaperHex(): string {
  const api = (window as unknown as { FO9C?: FO9CApi }).FO9C;
  if (api?.getPaperHex) return api.getPaperHex();
  return document.documentElement.dataset.paper === 'warm' ? '#F3F1EC' : '#FFFFFF';
}

// =========================================================================
// SHARED WEBGL2 F1-LINEAGE FLUID-WAVE COVER BURST ENGINE
// Single shared offscreen WebGL2 context (zero context-limit risk across cards),
// pixel-aligned with `object-fit: cover`, matching Homepage's `f1_lamalama` FBM
// fluid wavefront + 4.5px micro-dot halftone + sparse #22C55E signal glints.
// =========================================================================
const FLUID_VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FLUID_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uProg;
uniform vec2 uOrigin;
uniform float uImgAspect;
uniform float uBoxAspect;
uniform vec3 uPaperCol;
uniform float uMode; // 0.0 = fluid-wave (F1 halftone crest), 1.0 = fluid-ripple (optical refraction)
uniform float uSeed;

float hash2(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * snoise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

// Exact object-fit: cover UV mapping matching <img>
vec2 coverUv(vec2 uv) {
  vec2 flipped = vec2(uv.x, 1.0 - uv.y);
  vec2 centered = flipped - 0.5;
  if (uImgAspect > uBoxAspect) {
    centered.x *= (uBoxAspect / max(0.001, uImgAspect));
  } else {
    centered.y *= (uImgAspect / max(0.001, uBoxAspect));
  }
  return clamp(centered + 0.5, 0.001, 0.999);
}

void main() {
  vec2 uv = vUv;
  vec2 fragPx = gl_FragCoord.xy / max(0.5, uDpr);

  // Aspect-normalized distance from cursor entry origin
  vec2 aspectVec = vec2(uBoxAspect, 1.0);
  vec2 delta = (uv - uOrigin) * aspectVec;
  float distFromOrigin = length(delta);
  vec2 dir = distFromOrigin > 0.0001 ? delta / distFromOrigin : vec2(1.0, 0.0);

  // Domain-warped FBM fluid field (same mathematical lineage as Homepage f1_lamalama)
  vec2 q = vec2(
    fbm(uv * vec2(3.1, 2.3) + vec2(uTime * 0.42 + uSeed, -uTime * 0.36)),
    fbm(uv * vec2(3.1, 2.3) + vec2(-uTime * 0.34, uTime * 0.39 - uSeed) + 4.7)
  );
  float fluidNoise = fbm(uv * vec2(3.8, 2.9) + 0.72 * q + vec2(uSeed * 0.6, -uTime * 0.48));

  // Expanding fluid ring sweeps completely across the card diagonal then exits cleanly
  float maxDiag = length(aspectVec) * 1.18;
  float radius = mix(-0.18, maxDiag + 0.34, uProg);
  float warpedDist = distFromOrigin + fluidNoise * 0.16;

  // Global envelope: fades in crisply and dissolves to 0.0 before completion
  float env = smoothstep(0.0, 0.12, uProg) * (1.0 - smoothstep(0.72, 1.0, uProg));

  if (uMode < 0.5) {
    // 01: FLUID WAVE — F1-lineage travelling micro-dot fluid wavefront
    float bandHalf = 0.24;
    float signedD = warpedDist - radius;
    float waveBand = exp(-pow(signedD / bandHalf, 2.0));
    float mask = smoothstep(0.04, 0.96, waveBand) * env;

    if (mask < 0.008) {
      fragColor = vec4(0.0);
      return;
    }

    // Organic liquid refraction + micro-chromatic edge right inside the wave crest
    vec2 disp = ((q - 0.5) * 0.036 + dir * signedD * 0.065) * mask;
    float chroma = 0.0032 * mask;
    vec3 refracted = vec3(
      texture(uTex, coverUv(uv + disp + vec2(chroma, 0.0))).r,
      texture(uTex, coverUv(uv + disp)).g,
      texture(uTex, coverUv(uv + disp - vec2(chroma, 0.0))).b
    );

    // 4.5px micro-dot halftone stipple field matching Homepage F1 wave shader
    float pitch = 4.6;
    vec2 cell = floor(fragPx / pitch);
    vec2 local = fract(fragPx / pitch) - 0.5;
    vec2 cellUv = ((cell + 0.5) * pitch) / max(vec2(1.0), uRes);
    vec3 cellCol = texture(uTex, coverUv(cellUv + disp)).rgb;
    float lum = dot(cellCol, vec3(0.299, 0.587, 0.114));

    // Monochrome graphic shift + dot radius modulated by luminance and crest energy
    vec3 inkCol = vec3(0.0706, 0.0745, 0.0824);
    vec3 monoCell = mix(inkCol, uPaperCol, smoothstep(0.18, 0.84, lum));

    float crestCore = smoothstep(0.26, 0.85, waveBand);
    float dotRadius = mix(0.46, 0.18 + 0.34 * lum, crestCore);
    float dotMask = 1.0 - smoothstep(max(0.0, dotRadius - 0.11), dotRadius + 0.11, length(local));

    // Sparse emerald signal glints (#22C55E) riding right on the fluid crest
    float sparkle = (hash2(cell + floor(uSeed * 10.0)) > 0.958 && crestCore > 0.42) ? 1.0 : 0.0;
    vec3 emerald = vec3(0.1333, 0.7725, 0.3686);

    // Halftone field alternates between paper/ink micro-dots and refracted liquid texture
    vec3 halftoneCol = mix(inkCol, monoCell, dotMask);
    halftoneCol = mix(halftoneCol, emerald, sparkle * dotMask);

    vec3 outCol = mix(refracted, halftoneCol, crestCore * 0.78);
    // Subtle crisp paper-tint rim right on the leading edge of the wave
    float rim = exp(-pow((signedD - 0.06) / 0.045, 2.0)) * env;
    outCol = mix(outCol, uPaperCol, rim * 0.22);

    float outAlpha = clamp(mask * 0.96, 0.0, 1.0);
    fragColor = vec4(outCol, outAlpha);
  } else {
    // 02: FLUID RIPPLE — quiet optical double-crest liquid refraction
    float signedD = warpedDist - radius;
    float crest1 = exp(-pow(signedD / 0.14, 2.0));
    float crest2 = exp(-pow((signedD + 0.17) / 0.10, 2.0)) * 0.62;
    float waveBand = clamp(crest1 + crest2, 0.0, 1.0);
    float mask = smoothstep(0.03, 0.92, waveBand) * env;

    if (mask < 0.008) {
      fragColor = vec4(0.0);
      return;
    }

    float slope = -signedD * crest1 * 2.2 - (signedD + 0.17) * crest2 * 1.8;
    vec2 disp = (dir * slope * 0.055 + (q - 0.5) * 0.022) * env;
    float chroma = 0.0024 * mask;
    vec3 refracted = vec3(
      texture(uTex, coverUv(uv + disp + vec2(chroma, 0.0))).r,
      texture(uTex, coverUv(uv + disp)).g,
      texture(uTex, coverUv(uv + disp - vec2(chroma, 0.0))).b
    );

    // Subtle grayscale film-sheen inside the liquid caustic crest
    float lum = dot(refracted, vec3(0.299, 0.587, 0.114));
    vec3 sheen = mix(refracted, vec3(lum), crest1 * env * 0.45);
    float leadLine = exp(-pow((signedD - 0.03) / 0.024, 2.0)) * env;
    vec3 emerald = vec3(0.1333, 0.7725, 0.3686);
    vec3 outCol = mix(sheen, mix(uPaperCol, emerald, 0.32), leadLine * 0.42);

    fragColor = vec4(outCol, clamp(mask * 0.94, 0.0, 1.0));
  }
}`;

interface FluidCoverEngine {
  renderTo(
    targetCtx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    params: {
      width: number;
      height: number;
      dpr: number;
      time: number;
      prog: number;
      originX: number;
      originY: number;
      mode: 0 | 1;
      seed: number;
    }
  ): boolean;
}

let sharedFluidEngine: FluidCoverEngine | null | undefined = undefined;

function getFluidCoverEngine(): FluidCoverEngine | null {
  if (sharedFluidEngine !== undefined) return sharedFluidEngine;

  const glCanvas = document.createElement('canvas');
  const gl = glCanvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: true
  });
  if (!gl) {
    sharedFluidEngine = null;
    return null;
  }

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, FLUID_VS);
  const fs = compile(gl.FRAGMENT_SHADER, FLUID_FS);
  if (!vs || !fs) {
    sharedFluidEngine = null;
    return null;
  }

  const prog = gl.createProgram();
  if (!prog) {
    sharedFluidEngine = null;
    return null;
  }
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    sharedFluidEngine = null;
    return null;
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const locs = {
    uTex: gl.getUniformLocation(prog, 'uTex'),
    uRes: gl.getUniformLocation(prog, 'uRes'),
    uDpr: gl.getUniformLocation(prog, 'uDpr'),
    uTime: gl.getUniformLocation(prog, 'uTime'),
    uProg: gl.getUniformLocation(prog, 'uProg'),
    uOrigin: gl.getUniformLocation(prog, 'uOrigin'),
    uImgAspect: gl.getUniformLocation(prog, 'uImgAspect'),
    uBoxAspect: gl.getUniformLocation(prog, 'uBoxAspect'),
    uPaperCol: gl.getUniformLocation(prog, 'uPaperCol'),
    uMode: gl.getUniformLocation(prog, 'uMode'),
    uSeed: gl.getUniformLocation(prog, 'uSeed')
  };

  const texCache = new WeakMap<HTMLImageElement, WebGLTexture>();

  function getOrUploadTex(img: HTMLImageElement): WebGLTexture | null {
    if (!img.complete || img.naturalWidth === 0) return null;
    const cached = texCache.get(img);
    if (cached) return cached;
    const tex = gl!.createTexture();
    if (!tex) return null;
    gl!.bindTexture(gl!.TEXTURE_2D, tex);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    try {
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, img);
      texCache.set(img, tex);
      return tex;
    } catch {
      gl!.deleteTexture(tex);
      return null;
    }
  }

  sharedFluidEngine = {
    renderTo(targetCtx, img, p) {
      const tex = getOrUploadTex(img);
      if (!tex) return false;

      const pw = Math.max(2, Math.round(p.width * p.dpr));
      const ph = Math.max(2, Math.round(p.height * p.dpr));
      if (glCanvas.width !== pw || glCanvas.height !== ph) {
        glCanvas.width = pw;
        glCanvas.height = ph;
      }

      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(locs.uTex, 0);

      const paperVec = getPaperRgbVec();
      gl.uniform2f(locs.uRes, p.width, p.height);
      gl.uniform1f(locs.uDpr, p.dpr);
      gl.uniform1f(locs.uTime, p.time);
      gl.uniform1f(locs.uProg, p.prog);
      // WebGL vUv.y = 0 at bottom, 1 at top
      gl.uniform2f(locs.uOrigin, p.originX, 1.0 - p.originY);
      gl.uniform1f(locs.uImgAspect, img.naturalWidth / Math.max(1, img.naturalHeight));
      gl.uniform1f(locs.uBoxAspect, p.width / Math.max(1, p.height));
      gl.uniform3f(locs.uPaperCol, paperVec[0], paperVec[1], paperVec[2]);
      gl.uniform1f(locs.uMode, p.mode);
      gl.uniform1f(locs.uSeed, p.seed);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      targetCtx.clearRect(0, 0, p.width, p.height);
      targetCtx.drawImage(glCanvas, 0, 0, pw, ph, 0, 0, p.width, p.height);
      return true;
    }
  };

  return sharedFluidEngine;
}

// Graceful 2D fallback wave if WebGL2 is unavailable
function drawFallbackFluid2D(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ox: number,
  oy: number,
  prog: number,
  mode: 0 | 1
) {
  ctx.clearRect(0, 0, w, h);
  const env = Math.sin(prog * Math.PI);
  if (env <= 0.01) return;

  const cx = ox * w;
  const cy = oy * h;
  const maxR = Math.hypot(w, h) * 1.15;
  const r = prog * maxR;
  const paperHex = getPaperHex();

  ctx.save();
  if (mode === 0) {
    // Halftone stipple ring fallback
    const pitch = 8;
    const cols = Math.ceil(w / pitch);
    const rows = Math.ceil(h / pitch);
    const band = Math.max(46, maxR * 0.14);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const px = col * pitch + pitch * 0.5;
        const py = row * pitch + pitch * 0.5;
        const d = Math.hypot(px - cx, py - cy);
        const delta = Math.abs(d - r);
        if (delta > band) continue;
        const k = (1 - delta / band) * env;
        const isGreen = (col * 17 + row * 31) % 29 === 0;
        ctx.fillStyle = isGreen
          ? `rgba(34, 197, 94, ${(k * 0.85).toFixed(3)})`
          : (col + row) % 2 === 0
            ? paperHex
            : `rgba(18, 19, 21, ${(k * 0.72).toFixed(3)})`;
        ctx.globalAlpha = k * 0.85;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1, k * 3.1), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Optical wave crest fallback
    ctx.strokeStyle = `rgba(34, 197, 94, ${(env * 0.45).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = paperHex;
    ctx.globalAlpha = env * 0.35;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(0, r - 8), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Wires one of 4 crisp, transient one-shot hover bursts onto all Notes cards inside `root`.
 * Cards stay 100% crisp by default, sweep a brief (~450–680ms) wave/signal on pointerenter,
 * and immediately clear back to the unobstructed cover photograph.
 */
export function wireNotesHoverEffects(root: HTMLElement, style: HoverStyleId): () => void {
  const cleanups: Array<() => void> = [];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = Array.from(root.querySelectorAll<HTMLElement>('.mz-card, .mh-cut-inset'));

  root.dataset.hoverStyle = style;

  cards.forEach((card, cardIdx) => {
    const media = card.querySelector<HTMLElement>('.mz-media, .mh-cut-plate');
    const img = media?.querySelector<HTMLImageElement>('img') || null;
    if (!media || !img) return;

    media.querySelectorAll('.mz-fx-layer, .mz-fx-canvas').forEach((el) => el.remove());
    card.classList.remove('is-fx-burst');

    if (style === 'fluid-wave' || style === 'fluid-ripple') {
      const canvas = document.createElement('canvas');
      canvas.className = 'mz-fx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      media.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const waveMode: 0 | 1 = style === 'fluid-wave' ? 0 : 1;
      const durationMs = style === 'fluid-wave' ? 680 : 620;
      let w = 0;
      let h = 0;
      let dpr = 1;
      let rafId = 0;
      let startMs = 0;
      let originX = 0.5;
      let originY = 0.5;
      let burstSeed = cardIdx * 3.7 + 1.3;

      const ensureSized = () => {
        const rect = media.getBoundingClientRect();
        const nw = Math.max(120, Math.floor(rect.width));
        const nh = Math.max(80, Math.floor(rect.height));
        const ndpr = Math.min(window.devicePixelRatio || 1, 1.5);
        if (nw === w && nh === h && ndpr === dpr) return;
        w = nw;
        h = nh;
        dpr = ndpr;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const step = (now: number) => {
        const rawP = Math.min(1, (now - startMs) / durationMs);
        // Smooth ease-out wave travel: crisp launch, unhurried organic exit
        const easedP = 1 - Math.pow(1 - rawP, 2.15);

        const engine = getFluidCoverEngine();
        const rendered = engine
          ? engine.renderTo(ctx, img, {
              width: w,
              height: h,
              dpr,
              time: now * 0.001,
              prog: easedP,
              originX,
              originY,
              mode: waveMode,
              seed: burstSeed
            })
          : false;

        if (!rendered) {
          drawFallbackFluid2D(ctx, w, h, originX, originY, easedP, waveMode);
        }

        if (rawP < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, w, h);
          rafId = 0;
        }
      };

      const onEnter = (e: PointerEvent) => {
        if (prefersReduced) return;
        ensureSized();
        const rect = media.getBoundingClientRect();
        originX = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
        originY = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
        burstSeed = (burstSeed + 1.17) % 40;
        startMs = performance.now();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(step);
      };

      card.addEventListener('pointerenter', onEnter);
      cleanups.push(() => {
        if (rafId) cancelAnimationFrame(rafId);
        card.removeEventListener('pointerenter', onEnter);
        canvas.remove();
      });
    } else if (style === 'invert-tiles') {
      const layer = document.createElement('div');
      layer.className = 'mz-fx-layer fx-invert';
      layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = `
        <span class="fx-tile t1"></span>
        <span class="fx-tile t2"></span>
        <span class="fx-tile t3"></span>
        <span class="fx-tile t4"></span>
      `;
      media.appendChild(layer);

      let timer = 0;

      const onEnter = (e: PointerEvent) => {
        if (prefersReduced) return;
        const rect = media.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
        layer.dataset.quad = `${nx > 0.5 ? 1 : 0}${ny > 0.5 ? 1 : 0}`;

        window.clearTimeout(timer);
        card.classList.remove('is-fx-burst');
        void card.offsetWidth;
        card.classList.add('is-fx-burst');
        timer = window.setTimeout(() => {
          card.classList.remove('is-fx-burst');
        }, 560);
      };

      const onLeave = () => {
        window.clearTimeout(timer);
        card.classList.remove('is-fx-burst');
      };

      card.addEventListener('pointerenter', onEnter);
      card.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        window.clearTimeout(timer);
        card.classList.remove('is-fx-burst');
        card.removeEventListener('pointerenter', onEnter);
        card.removeEventListener('pointerleave', onLeave);
        layer.remove();
      });
    } else if (style === 'matrix-mosaic') {
      const canvas = document.createElement('canvas');
      canvas.className = 'mz-fx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      media.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const CELL = 14;
      let cols = 0;
      let rows = 0;
      let w = 0;
      let h = 0;
      let energy = new Float32Array(0);
      let invertFlag = new Uint8Array(0);
      let lumaMap: Uint8Array | null = null;
      let rafId = 0;
      let lastTs = 0;

      const sampleLuminance = () => {
        if (!img.complete || img.naturalWidth === 0 || cols === 0 || rows === 0) return;
        const off = document.createElement('canvas');
        off.width = cols;
        off.height = rows;
        const octx = off.getContext('2d', { willReadFrequently: true });
        if (!octx) return;

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const boxAspect = w / Math.max(1, h);
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;
        if (imgAspect > boxAspect) {
          sw = img.naturalHeight * boxAspect;
          sx = (img.naturalWidth - sw) * 0.5;
        } else {
          sh = img.naturalWidth / boxAspect;
          sy = (img.naturalHeight - sh) * 0.5;
        }
        try {
          octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
          const data = octx.getImageData(0, 0, cols, rows).data;
          lumaMap = new Uint8Array(cols * rows);
          for (let i = 0; i < cols * rows; i++) {
            lumaMap[i] = Math.round(0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]);
          }
        } catch {
          lumaMap = null;
        }
      };

      const ensureSized = () => {
        const rect = media.getBoundingClientRect();
        const nw = Math.max(120, Math.floor(rect.width));
        const nh = Math.max(80, Math.floor(rect.height));
        if (nw === w && nh === h && cols > 0) return;
        w = nw;
        h = nh;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / CELL);
        rows = Math.ceil(h / CELL);
        energy = new Float32Array(cols * rows);
        invertFlag = new Uint8Array(cols * rows);
        for (let i = 0; i < cols * rows; i++) {
          invertFlag[i] = (i * 17 + (i % 7) * 13) % 4 === 0 ? 1 : 0;
        }
        sampleLuminance();
      };

      const excitePatch = (cx: number, cy: number, radiusCells: number, boost = 1) => {
        const pc = Math.floor(cx / CELL);
        const pr = Math.floor(cy / CELL);
        for (let oy = -radiusCells; oy <= radiusCells; oy++) {
          const r = pr + oy;
          if (r < 0 || r >= rows) continue;
          for (let ox = -radiusCells; ox <= radiusCells; ox++) {
            const c = pc + ox;
            if (c < 0 || c >= cols) continue;
            const d = Math.hypot(ox, oy);
            if (d > radiusCells) continue;
            const jitter = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453;
            const frac = jitter - Math.floor(jitter);
            if (d > radiusCells * 0.52 && frac > 0.56) continue;
            const idx = r * cols + c;
            const val = Math.min(1, (1 - d / (radiusCells + 0.5)) * 1.45 * boost);
            if (val > energy[idx]) energy[idx] = val;
          }
        }
      };

      const step = (now: number) => {
        const dt = lastTs ? Math.min(0.05, (now - lastTs) * 0.001) : 0.016;
        lastTs = now;

        ctx.clearRect(0, 0, w, h);

        const decay = Math.exp(-dt * 5.6);
        let anyAlive = false;
        const gap = 1.5;
        const size = CELL - gap;
        const isWarm = document.documentElement.dataset.paper === 'warm';
        const lightRgb = isWarm ? '243, 241, 236' : '255, 255, 255';

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const e = energy[idx] * decay;
            if (e < 0.025) {
              energy[idx] = 0;
              continue;
            }
            energy[idx] = e;
            anyAlive = true;

            const rawLuma = lumaMap ? lumaMap[idx] : ((c * 29 + r * 43) % 210) + 25;
            const luma = invertFlag[idx] === 1 ? 255 - rawLuma : rawLuma;
            const alpha = Math.min(0.94, e * 1.15);

            if (e > 0.8 && (c * 13 + r * 7) % 17 === 0) {
              ctx.fillStyle = `rgba(34, 197, 94, ${(alpha * 0.86).toFixed(3)})`;
            } else if (luma > 186) {
              ctx.fillStyle = `rgba(${lightRgb}, ${alpha.toFixed(3)})`;
            } else if (luma < 70) {
              ctx.fillStyle = `rgba(18, 19, 21, ${alpha.toFixed(3)})`;
            } else {
              const g = Math.round(luma * 0.92 + 12);
              ctx.fillStyle = `rgba(${g}, ${g}, ${g}, ${alpha.toFixed(3)})`;
            }

            ctx.fillRect(c * CELL + gap * 0.5, r * CELL + gap * 0.5, size, size);
          }
        }

        if (anyAlive) {
          rafId = requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, w, h);
          rafId = 0;
          lastTs = 0;
        }
      };

      const onEnter = (e: PointerEvent) => {
        if (prefersReduced) return;
        ensureSized();
        if (!lumaMap) sampleLuminance();
        const rect = media.getBoundingClientRect();
        excitePatch(e.clientX - rect.left, e.clientY - rect.top, 6, 1.15);
        excitePatch(rect.width - (e.clientX - rect.left) * 0.65, rect.height * 0.42, 5, 0.95);
        if (!rafId) {
          lastTs = performance.now();
          rafId = requestAnimationFrame(step);
        }
      };

      card.addEventListener('pointerenter', onEnter);
      cleanups.push(() => {
        if (rafId) cancelAnimationFrame(rafId);
        card.removeEventListener('pointerenter', onEnter);
        canvas.remove();
      });
    }
  });

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
