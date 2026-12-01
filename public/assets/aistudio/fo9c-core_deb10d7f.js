/* =========================================================================
   fo9c — SHARED RUNTIME CORE
   1. Single-Shell Header (Home Morph Mode + Subpage Persistent Pill Mode)
   2. Global `MENU` Command Index Drawer & Copy-Email Helper
   3. Locked F1 (`f1_lamalama`) WebGL2 Micro-Dot Fluid Wave Engine & Boundaries
   4. Shared Ambient Monologue Wall & Monochrome/Emerald Finale Trail
   ========================================================================= */
(function () {
  'use strict';

  const NAV_ITEMS = [
    { id: 'home', label: 'Home', href: './index.html', idx: '01', desc: 'GENESIS & OVERVIEW' },
    { id: 'works', label: 'Works', href: './works.html', idx: '02', desc: 'CASE STUDIES & WORLDS' },
    { id: 'lab', label: 'Lab', href: './lab.html', idx: '03', desc: 'SHADERS, 3D & SANDBOX' },
    { id: 'notes', label: 'Notes', href: './notes.html', idx: '04', desc: 'ESSAYS & FIELD LOGS' },
    { id: 'about', label: 'About', href: './about.html', idx: '05', desc: 'PROFILE, STACK & RESUME' }
  ];

  const MONOLOGUE_WALL_TEXT = [
    "02:14:09 AM // WINDOW CLOSED, CITY ASLEEP, FAN CURVE AT 1100 RPM. HOW DO YOU CODE LIKE YOU'RE RUNNING OUT OF TIME? CODE DAY AND NIGHT LIKE YOU'RE RUNNING OUT OF TIME?",
    "THE DISTANCE BETWEEN AN ABSTRACT FUNCTION AND HUMAN FEELING IS EXACTLY TWO CENTIMETERS — ON THE LEFT IS REALITY: CONCRETE, LIGHT, SCALE; ON THE RIGHT IS CODE: DETERMINISTIC SYNTAX, SHADERS, STATE MACHINES.",
    "const bridge = (syntax, matter) => Math.exp(-distance(syntax.fingertip, matter.fingertip) * 14.0); // WHEN THE ROOM GOES STILL, BUILDING IS THE QUIETEST WAY TO SPEAK WITH THE WORLD.",
    "vec3 evaluateLight(vec3 n, vec3 v) { float f = pow(1.0 - max(dot(n, v), 0.0), 3.0); return mix(charcoalInk, warmPaper, f); } // ARCHITECTURE TAUGHT PROPORTION; SOFTWARE GAVE US TIME AS A FOURTH MATERIAL.",
    "ARCHIVE LOG // EACH GLYPH CARRIES LUMINANCE WEIGHT AND SEMANTIC TRACE: f, o, 9, c, :, +, #, █. BUILT BY HAND, LINE BY LINE, WITH ZERO TEMPLATES AND UNHURRIED CARE."
  ].join('   ·   ');

  // =========================================================
  // 1. WEBGL2 LOCKED F1 (`f1_lamalama`) WAVE SHADER ENGINE
  // =========================================================
  const WAVE_VS = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const WAVE_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uProg;
uniform float uIsBoundary;
uniform vec3 uColorA;
uniform vec3 uColorB;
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

vec2 toTexUv(vec2 u) {
  return clamp(vec2(u.x, 1.0 - u.y), 0.001, 0.999);
}

vec3 sampleSource(vec2 sUv) {
  if (uIsBoundary < 0.5) {
    return texture(uTex, toTexUv(sUv)).rgb;
  }
  return uColorA;
}

void main() {
  vec2 uv = vUv;
  vec2 fragPx = gl_FragCoord.xy / max(0.5, uDpr);

  vec2 q = vec2(
    fbm(uv * vec2(2.6, 1.8) + vec2(uTime * 0.16 + uSeed, -uTime * 0.22)),
    fbm(uv * vec2(2.6, 1.8) + vec2(-uTime * 0.14, uTime * 0.19 - uSeed) + 5.2)
  );
  float fluidWave = fbm(uv * vec2(3.2, 2.2) + 0.65 * q + vec2(uSeed * 0.7, -uTime * 0.28));

  float frontY;
  float waveOffset;
  float bandHalf;
  if (uIsBoundary < 0.5) {
    waveOffset = fluidWave * 0.15 + sin(uv.x * 5.5 + uTime * 0.7) * 0.035;
    bandHalf = 0.17;
    frontY = uProg - 0.34;
  } else {
    frontY = 0.50;
    waveOffset = fluidWave * 0.16 + sin(uv.x * 5.2 + uTime * 0.55 + uSeed) * 0.04;
    bandHalf = 0.28;
  }

  float m = 1.0 - smoothstep(frontY - bandHalf, frontY + bandHalf, uv.y + waveOffset);

  vec2 disp = (q - 0.5) * m * 0.032;
  float chroma = 0.003 * sin(m * 3.14159);
  vec3 texColor;
  if (uIsBoundary < 0.5) {
    texColor = vec3(
      texture(uTex, toTexUv(uv + disp + vec2(chroma, 0.0))).r,
      texture(uTex, toTexUv(uv + disp)).g,
      texture(uTex, toTexUv(uv + disp - vec2(chroma, 0.0))).b
    );
  } else {
    texColor = uColorA;
  }

  float pitch = 4.5;
  vec2 cell = floor(fragPx / pitch);
  vec2 local = fract(fragPx / pitch) - 0.5;
  vec2 cellUv = ((cell + 0.5) * pitch) / max(vec2(1.0), uRes);
  vec3 heroCell = sampleSource(cellUv + disp);
  float heroLum = dot(heroCell, vec3(0.299, 0.587, 0.114));

  float dotRadius = (1.0 - m) * (0.44 + 0.34 * heroLum);
  float dist = length(local);
  float dotMask = 1.0 - smoothstep(max(0.0, dotRadius - 0.12), dotRadius + 0.12, dist);
  float sparkle = (hash2(cell + uSeed) > 0.968 && m > 0.25 && m < 0.75) ? 1.0 : 0.0;
  vec3 dotTint = mix(heroCell, vec3(0.1333, 0.7725, 0.3686), sparkle);

  float htBlend = smoothstep(0.02, 0.22, m);
  vec3 outCol = mix(texColor, dotTint, htBlend);
  float outAlpha = mix(1.0, dotMask, htBlend) * (1.0 - smoothstep(0.88, 0.995, m));

  if (uIsBoundary < 0.5) {
    fragColor = vec4(outCol, outAlpha);
  } else {
    fragColor = vec4(mix(uColorB, outCol, outAlpha), 1.0);
  }
}`;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('WebGL2 compile error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createWaveShaderRenderer(targetCanvas) {
    const gl = targetCanvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!gl) return null;

    const vs = compileShader(gl, gl.VERTEX_SHADER, WAVE_VS);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, WAVE_FS);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([243, 241, 236, 255]));
    let texW = 0, texH = 0;

    const u = {
      uTex: gl.getUniformLocation(prog, 'uTex'),
      uRes: gl.getUniformLocation(prog, 'uRes'),
      uDpr: gl.getUniformLocation(prog, 'uDpr'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uProg: gl.getUniformLocation(prog, 'uProg'),
      uIsBoundary: gl.getUniformLocation(prog, 'uIsBoundary'),
      uColorA: gl.getUniformLocation(prog, 'uColorA'),
      uColorB: gl.getUniformLocation(prog, 'uColorB'),
      uSeed: gl.getUniformLocation(prog, 'uSeed')
    };

    return {
      prewarm(sourceCanvas) {
        if (!sourceCanvas || sourceCanvas.width <= 0 || sourceCanvas.height <= 0) return;
        const sw = sourceCanvas.width, sh = sourceCanvas.height;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        if (texW !== sw || texH !== sh) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
          texW = sw;
          texH = sh;
        }
      },
      render(opts) {
        const pw = Math.max(1, Math.round(opts.width * opts.dpr));
        const ph = Math.max(1, Math.round(opts.height * opts.dpr));
        if (targetCanvas.width !== pw || targetCanvas.height !== ph) {
          targetCanvas.width = pw;
          targetCanvas.height = ph;
        }
        gl.viewport(0, 0, pw, ph);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.bindVertexArray(vao);

        if (opts.sourceCanvas) {
          const sw = opts.sourceCanvas.width, sh = opts.sourceCanvas.height;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          if (texW !== sw || texH !== sh) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, opts.sourceCanvas);
            texW = sw;
            texH = sh;
          } else {
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, opts.sourceCanvas);
          }
        }

        gl.uniform1i(u.uTex, 0);
        gl.uniform2f(u.uRes, opts.width, opts.height);
        gl.uniform1f(u.uDpr, opts.dpr);
        gl.uniform1f(u.uTime, opts.time);
        gl.uniform1f(u.uProg, opts.prog);
        gl.uniform1f(u.uIsBoundary, opts.isBoundary);
        gl.uniform3fv(u.uColorA, opts.colorA);
        gl.uniform3fv(u.uColorB, opts.colorB);
        gl.uniform1f(u.uSeed, opts.seed);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
  }

  function hexToRgbVec(hex) {
    const clean = (hex || '#16171A').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  // =========================================================
  // 2. HEADER, MENU DRAWER & FOOTER INITIALIZATION
  // =========================================================
  function initHeaderAndDrawer() {
    const header = document.getElementById('morph-header');
    if (!header) return;

    const activeNav = header.dataset.activeNav || 'home';
    const mode = header.dataset.headerMode || 'pill'; // 'morph' on Home, 'pill' on subpages

    if (!header.querySelector('.h-shell')) {
      const linksHtml = NAV_ITEMS.map(item =>
        `<a href="${item.href}"${item.id === activeNav ? ' class="active" aria-current="page"' : ''}>${item.label}</a>`
      ).join('');

      header.innerHTML = `
        <div class="h-pill-shadow"></div>
        <div class="h-shell">
          <div class="h-bar-line"></div>
          <div class="h-pill-ring"></div>
          <div class="h-content-row">
            <a href="./index.html" class="nav-brand">
              <span class="brand-prompt">&gt;</span><span class="brand-name">fo9c</span><span class="brand-cursor"></span>
            </a>
            <div class="header-center-slot">
              <div class="header-ticker" id="h-ticker">
                <div class="ticker-track">
                  <span>HOW DO YOU CODE LIKE YOU'RE RUNNING OUT OF TIME?</span><span>//</span>
                  <span>CODE DAY AND NIGHT LIKE YOU'RE RUNNING OUT OF TIME?</span><span>//</span>
                  <span>fo9c — WHERE PURE SYNTAX TOUCHES PHYSICAL REALITY</span><span>//</span>
                  <span>HOW DO YOU CODE LIKE YOU'RE RUNNING OUT OF TIME?</span><span>//</span>
                  <span>CODE DAY AND NIGHT LIKE YOU'RE RUNNING OUT OF TIME?</span><span>//</span>
                  <span>fo9c — WHERE PURE SYNTAX TOUCHES PHYSICAL REALITY</span>
                </div>
              </div>
              <nav class="nav-links" id="h-links">${linksHtml}</nav>
            </div>
            <div class="nav-right">
              <span class="clock" id="js-clock">02:17:00</span>
              <button class="menu-btn" type="button" data-open-menu>MENU</button>
            </div>
          </div>
        </div>
      `;
    }

    // Inject Global MENU Command Index Drawer if absent
    let drawer = document.getElementById('fo9c-menu-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'fo9c-menu-drawer';
      drawer.className = 'menu-drawer-backdrop';
      drawer.setAttribute('aria-hidden', 'true');
      drawer.innerHTML = `
        <div class="menu-drawer-panel" role="dialog" aria-label="Site Directory">
          <div class="md-top">
            <span>&gt; fo9c // GLOBAL COMMAND DIRECTORY</span>
            <button type="button" class="md-close" data-close-menu>CLOSE ✕</button>
          </div>
          <div class="md-grid">
            <nav class="md-nav-list">
              ${NAV_ITEMS.map(item => `
                <a href="${item.href}" class="md-nav-item${item.id === activeNav ? ' active' : ''}">
                  <span class="md-nav-left">
                    <span class="md-idx">${item.idx}</span>
                    <span class="md-title">${item.label}</span>
                  </span>
                  <span class="md-desc">${item.desc} ↗</span>
                </a>
              `).join('')}
            </nav>
            <div class="md-meta-box">
              <div class="md-meta-row">
                <small>POSITIONING // IDENTITY</small>
                <p>Creative Technologist &amp; Product Engineer — building interactive systems, spatial 3D worlds, and tactile AI products.</p>
              </div>
              <div class="md-meta-row">
                <small>CURRENT SIGNAL // UTC+8</small>
                <p>Open to select frontier engineering roles &amp; creative collaborations · <span id="js-drawer-clock">02:17:00</span></p>
              </div>
              <div class="md-actions">
                <button type="button" class="md-chip" data-copy-email="hello@fo9c.dev">COPY EMAIL</button>
                <a href="./about.html#resume" class="md-chip">RESUME / CV ↗</a>
                <a href="https://github.com" target="_blank" rel="noreferrer" class="md-chip">GITHUB ↗</a>
                <a href="https://x.com" target="_blank" rel="noreferrer" class="md-chip">X / TWITTER ↗</a>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(drawer);
    }

    function setDrawerOpen(open) {
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    }

    document.addEventListener('click', e => {
      if (e.target.closest('[data-open-menu]')) {
        e.preventDefault();
        setDrawerOpen(true);
        return;
      }
      if (e.target.closest('[data-close-menu]') || e.target === drawer) {
        setDrawerOpen(false);
        return;
      }
      const copyBtn = e.target.closest('[data-copy-email]');
      if (copyBtn) {
        const email = copyBtn.getAttribute('data-copy-email') || 'hello@fo9c.dev';
        navigator.clipboard?.writeText(email);
        const orig = copyBtn.dataset.origLabel || copyBtn.textContent;
        copyBtn.dataset.origLabel = orig;
        copyBtn.textContent = 'COPIED ✓';
        copyBtn.classList.add('is-copied');
        setTimeout(() => {
          copyBtn.textContent = orig;
          copyBtn.classList.remove('is-copied');
        }, 1600);
      }
    });

    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });

    // Live Clock
    function tickClock() {
      const d = new Date();
      const s = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
      const c1 = document.getElementById('js-clock');
      const c2 = document.getElementById('js-drawer-clock');
      if (c1) c1.textContent = s;
      if (c2) c2.textContent = s;
    }
    tickClock();
    setInterval(tickClock, 1000);

    // Lockstep Single-Shell Header Geometry & Spring
    const hShellEl = header.querySelector('.h-shell');
    const barLineEl = header.querySelector('.h-bar-line');
    const pillRingEl = header.querySelector('.h-pill-ring');
    const pillShadowEl = header.querySelector('.h-pill-shadow');
    const centerSlotEl = header.querySelector('.header-center-slot');
    const tickerEl = header.querySelector('#h-ticker');
    const links = header.querySelector('#h-links');
    const brandEl = header.querySelector('.nav-brand');
    const rightEl = header.querySelector('.nav-right');

    const hdrGeom = { insetX: 400, shiftL: 280, shiftR: -280, shiftC: 0, clipL: 280, clipR: 280 };
    let headerP = mode === 'pill' ? 1 : 0;
    let headerVel = 0;
    let headerTargetP = headerP;
    let headerAnimId = 0;
    let headerLastT = 0;

    function applyHeaderFrame(p) {
      const c = Math.max(0, Math.min(1, p));
      const topI = 16 * c;
      const sideI = hdrGeom.insetX * c;
      const botI = 26 * (1 - c);
      const rad = Math.max(0.01, 23 * c);
      const yShift = 21 * c;

      hShellEl.style.clipPath = `inset(${topI.toFixed(2)}px ${sideI.toFixed(2)}px ${botI.toFixed(2)}px ${sideI.toFixed(2)}px round ${rad.toFixed(2)}px)`;
      brandEl.style.transform = `translate3d(${(hdrGeom.shiftL * c).toFixed(2)}px, ${yShift.toFixed(2)}px, 0)`;
      centerSlotEl.style.transform = `translate3d(${(hdrGeom.shiftC * c).toFixed(2)}px, ${yShift.toFixed(2)}px, 0)`;
      rightEl.style.transform = `translate3d(${(hdrGeom.shiftR * c).toFixed(2)}px, ${yShift.toFixed(2)}px, 0)`;

      if (tickerEl) {
        const tickerAlpha = Math.max(0, 1 - c * 3.2);
        tickerEl.style.opacity = tickerAlpha.toFixed(3);
        tickerEl.style.transform = `translate3d(0, ${(-6 * Math.min(1, c * 2.2)).toFixed(2)}px, 0)`;
        tickerEl.style.clipPath = `inset(0px ${(hdrGeom.clipR * c).toFixed(1)}px 0px ${(hdrGeom.clipL * c).toFixed(1)}px)`;
      }

      const linksAlpha = Math.max(0, Math.min(1, (c - 0.30) / 0.58));
      links.style.opacity = linksAlpha.toFixed(3);
      links.style.transform = `translate3d(0, ${((1 - linksAlpha) * 6).toFixed(2)}px, 0)`;
      links.style.pointerEvents = c > 0.65 ? 'auto' : 'none';

      barLineEl.style.opacity = Math.max(0, 1 - c * 2.8).toFixed(3);
      const settleAlpha = Math.max(0, Math.min(1, (c - 0.78) / 0.22));
      pillRingEl.style.opacity = settleAlpha.toFixed(3);
      pillShadowEl.style.opacity = settleAlpha.toFixed(3);
    }

    function stepHeaderMorph(now) {
      const dt = Math.min(0.032, Math.max(0.001, (now - headerLastT) * 0.001));
      headerLastT = now;
      const omega = 15.5;
      headerVel += ((headerTargetP - headerP) * (omega * omega) - 2.0 * omega * headerVel) * dt;
      headerP += headerVel * dt;

      if (Math.abs(headerTargetP - headerP) < 0.0008 && Math.abs(headerVel) < 0.005) {
        headerP = headerTargetP;
        headerVel = 0;
        applyHeaderFrame(headerP);
        headerAnimId = 0;
        return;
      }
      applyHeaderFrame(headerP);
      headerAnimId = requestAnimationFrame(stepHeaderMorph);
    }

    function measureHeaderPill() {
      const vwWin = window.innerWidth;
      const brandW = brandEl.offsetWidth;
      const linksW = Array.from(links.children).reduce((s, el) => s + el.offsetWidth, 0) + 20;
      const rightW = rightEl.offsetWidth;
      const pillW = Math.min(Math.ceil(brandW + linksW + rightW + 76), Math.floor(vwWin * 0.94));
      const insetX = Math.max(12, (vwWin - pillW) * 0.5);
      const shiftL = Math.max(0, (insetX + 18) - 28);
      const shiftR = Math.min(0, (vwWin - insetX - 10) - (vwWin - 28));
      const pillLinksCenter = ((insetX + 18 + brandW) + (vwWin - insetX - 10 - rightW)) * 0.5;
      const barSlotCenter = ((28 + brandW + 24) + (vwWin - 28 - rightW - 24)) * 0.5;
      const shiftC = pillLinksCenter - barSlotCenter;

      hdrGeom.insetX = insetX;
      hdrGeom.shiftL = shiftL;
      hdrGeom.shiftR = shiftR;
      hdrGeom.shiftC = shiftC;
      hdrGeom.clipL = Math.max(0, shiftL - shiftC);
      hdrGeom.clipR = Math.max(0, -shiftR + shiftC);

      header.style.setProperty('--pill-w', `${pillW}px`);
      header.style.setProperty('--pill-inset-x', `${insetX.toFixed(1)}px`);
      applyHeaderFrame(headerP);
    }

    function updateHeaderState(immediate) {
      const m = mode === 'pill' ? 1 : (window.scrollY > 150 ? 1 : 0);
      if (immediate === true) {
        headerTargetP = m;
        headerP = m;
        headerVel = 0;
        header.classList.toggle('is-pill', m === 1);
        applyHeaderFrame(headerP);
        return;
      }
      if (m !== headerTargetP) {
        headerTargetP = m;
        header.classList.toggle('is-pill', m === 1);
        if (!headerAnimId) {
          headerLastT = performance.now();
          headerAnimId = requestAnimationFrame(stepHeaderMorph);
        }
      }
    }

    measureHeaderPill();
    updateHeaderState(true);
    document.fonts?.ready?.then(measureHeaderPill);
    window.addEventListener('resize', measureHeaderPill);
    if (mode === 'morph') {
      window.addEventListener('scroll', updateHeaderState, { passive: true });
    }
  }

  // =========================================================
  // 3. SHARED SECTION BOUNDARIES & COLOPHON FOOTER
  // =========================================================
  const boundaryEntries = [];
  const visibleBoundaries = new Set();

  function initBoundaries() {
    document.querySelectorAll('.boundary-canvas').forEach((sc, idx) => {
      if (sc.dataset.fo9cMounted === '1') return;
      sc.dataset.fo9cMounted = '1';
      const renderer = createWaveShaderRenderer(sc);
      const entry = {
        canvas: sc,
        renderer,
        from: hexToRgbVec(sc.dataset.from || '#16171A'),
        to: hexToRgbVec(sc.dataset.to || '#F3F1EC'),
        seed: idx * 17.3 + 3.0
      };
      boundaryEntries.push(entry);
    });

    function paintEntry(entry, tSec) {
      const sc = entry.canvas;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = sc.clientWidth || window.innerWidth;
      const h = sc.clientHeight || 300;
      if (entry.renderer) {
        entry.renderer.render({
          width: w,
          height: h,
          dpr,
          time: tSec,
          prog: 0.5,
          isBoundary: 1.0,
          colorA: entry.from,
          colorB: entry.to,
          seed: entry.seed,
          sourceCanvas: null
        });
      }
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(items => {
        items.forEach(it => {
          if (it.isIntersecting) visibleBoundaries.add(it.target);
          else visibleBoundaries.delete(it.target);
        });
      }, { rootMargin: '240px 0px' });
      boundaryEntries.forEach(e => obs.observe(e.canvas));
    } else {
      boundaryEntries.forEach(e => visibleBoundaries.add(e.canvas));
    }

    const nowSec = performance.now() * 0.001;
    boundaryEntries.forEach(e => paintEntry(e, nowSec));

    (function tickBoundaries(now) {
      if (visibleBoundaries.size > 0) {
        const tSec = now * 0.001;
        for (let i = 0; i < boundaryEntries.length; i++) {
          if (visibleBoundaries.has(boundaryEntries[i].canvas)) {
            paintEntry(boundaryEntries[i], tSec);
          }
        }
      }
      requestAnimationFrame(tickBoundaries);
    })(performance.now());
  }

  function initWallsAndFooter() {
    document.querySelectorAll('.ambient-type-wall').forEach((el, idx) => {
      if (!el.textContent.trim()) {
        el.textContent = idx % 2 === 0
          ? (MONOLOGUE_WALL_TEXT + '   //   ' + MONOLOGUE_WALL_TEXT)
          : (MONOLOGUE_WALL_TEXT.split('   ·   ').reverse().join('   ·   ') + '   //   ' + MONOLOGUE_WALL_TEXT);
      }
    });

    document.querySelectorAll('[data-fo9c-footer]').forEach(footer => {
      if (footer.dataset.mounted === '1') return;
      footer.dataset.mounted = '1';
      footer.classList.add('finale-room');
      const ctaHeading = footer.getAttribute('data-cta') || 'Building where rigorous engineering meets spatial & visual craft.';
      footer.innerHTML = `
        <div class="ambient-type-wall">${MONOLOGUE_WALL_TEXT}   //   ${MONOLOGUE_WALL_TEXT}</div>
        <canvas class="finale-trail-canvas"></canvas>
        <div class="sec-wrap">
          <div class="footer-cta-row">
            <div class="footer-cta-left">
              <small>AVAILABLE FOR FRONTIER ROLES &amp; SELECT COLLABORATIONS</small>
              <h2>${ctaHeading}</h2>
            </div>
            <div class="footer-cta-actions">
              <button type="button" class="btn-pill-primary" data-copy-email="hello@fo9c.dev">COPY EMAIL // hello@fo9c.dev</button>
              <a href="./about.html" class="btn-pill-ghost">PROFILE &amp; RESUME →</a>
              <a href="https://github.com" target="_blank" rel="noreferrer" class="btn-pill-ghost">GITHUB ↗</a>
            </div>
          </div>
          <div class="df-bottom">
            <div class="df-wordmark">fo9c</div>
            <div class="df-colophon">
              <span><strong>COLOPHON</strong> // CUSTOM WEBGL2 F1 MICRO-DOT SHADER · PURE GLYPH MATRICES</span>
              <span>CODE DAY &amp; NIGHT // ALL QUIET OUTSIDE · © 2026 fo9c</span>
            </div>
          </div>
        </div>
      `;

      const fc = footer.querySelector('.finale-trail-canvas');
      const fctx = fc.getContext('2d');
      const pts = [];
      footer.addEventListener('mousemove', e => {
        const r = footer.getBoundingClientRect();
        pts.push({ x: e.clientX - r.left, y: e.clientY - r.top, life: 1 });
        if (pts.length > 22) pts.shift();
      });
      (function drawTrail() {
        if (fc.width !== footer.clientWidth || fc.height !== footer.clientHeight) {
          fc.width = footer.clientWidth;
          fc.height = footer.clientHeight;
        } else {
          fctx.clearRect(0, 0, fc.width, fc.height);
        }
        for (let i = 1; i < pts.length; i++) {
          pts[i].life -= 0.028;
          if (pts[i].life <= 0) continue;
          fctx.save();
          fctx.beginPath();
          fctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          fctx.lineTo(pts[i].x, pts[i].y);
          fctx.strokeStyle = i % 3 === 0
            ? `rgba(34, 197, 94, ${pts[i].life * 0.34})`
            : `rgba(243, 241, 236, ${pts[i].life * 0.16})`;
          fctx.lineWidth = 32 * pts[i].life;
          fctx.lineCap = 'round';
          fctx.filter = 'blur(15px)';
          fctx.stroke();
          fctx.restore();
        }
        requestAnimationFrame(drawTrail);
      })();
    });
  }

  window.FO9C = {
    createWaveShaderRenderer,
    hexToRgbVec
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initHeaderAndDrawer();
      initWallsAndFooter();
      initBoundaries();
    });
  } else {
    initHeaderAndDrawer();
    initWallsAndFooter();
    initBoundaries();
  }
})();
