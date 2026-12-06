/**
 * fo9c — About Monograph Interactive Engine
 * Pure #000000 <-> #FFFFFF architectural optics, physics calibration,
 * bilingual editorial switching, and A4 print-ready Resume modal.
 */

type Lang = 'en' | 'zh';
type OpticalMode = 'caustic' | 'contour' | 'waveguide';
type BioDepth = 'brief' | 'standard' | 'midnight';

interface BilingualText {
  en: string;
  zh: string;
}

interface CoordAnchor {
  id: string;
  code: string;
  short: string;
  title: BilingualText;
  x: number;
  y: number;
  assertion: BilingualText;
  disciplines: string;
  proofLabel: BilingualText;
  href: string;
  linkText: BilingualText;
  primary?: boolean;
}

interface DietEntry {
  index: string;
  kind: BilingualText;
  title: string;
  subtitle: string;
  note: BilingualText;
}

const BIO_COPY: Record<BioDepth, { paragraphs: BilingualText[]; meta: BilingualText }> = {
  brief: {
    paragraphs: [
      {
        en: 'I am fo9c — a creative technologist and product architect working at the seam where mathematical determinism meets physical space.',
        zh: '我是 fo9c，一名游走于确定性代码与物理空间感知之间的创意技术工程师与产品架构师。',
      },
      {
        en: 'I build real-time WebGL2 graphics, spatial AI workspaces, and zero-reflow web interfaces that feel inevitable rather than decorated.',
        zh: '我专注实时 WebGL2 图形、空间化 AI 创作工作台与零重排界面架构——让数字产品拥有克制的建筑秩序，而不是廉价的装饰堆砌。',
      },
    ],
    meta: {
      en: '20-second architectural summary',
      zh: '20 秒极简档案摘要',
    },
  },
  standard: {
    paragraphs: [
      {
        en: 'I am fo9c. Most software treats engineering and visual craft as two separate handoffs; I treat them as the same material. A shader pipeline, a critically damped spring, and a typographic grid all solve the same problem: giving digital space weight, silence, and legible intent.',
        zh: '我是 fo9c。大多数软件把工程实现与视觉审美割裂成上下游交接；在我这里，它们是同一种材料。着色器管线、临界阻尼弹簧与排版网格解决的其实是同一个问题：赋予数字空间真实的重量、留白与克制的意图。',
      },
      {
        en: 'My practice spans custom GLSL lighting and <2.7MB real-time 3D web architecture (OASIS), infinite-canvas spatial AI interfaces that replace linear chatboxes, and deterministic TypeScript UI systems engineered for 60fps interruptible motion.',
        zh: '我的实践横跨自定义 GLSL 光照与 2.7MB 内轻量化实时 3D 网页建筑（OASIS）、跳出单列对话框的无限画布空间 AI 界面，以及围绕 60fps 可随时打断动效构建的确定性 TypeScript 前端系统。',
      },
    ],
    meta: {
      en: 'Practice & engineering discipline',
      zh: '核心实践与工程方法论',
    },
  },
  midnight: {
    paragraphs: [
      {
        en: '“How do you code like you’re running out of time?” — At 02:17 AM, when the room goes completely quiet and only the monochrome grid remains, the distance between a rough idea and a real optical instrument shrinks to a single compile.',
        zh: '“How do you code like you’re running out of time?”——凌晨 02:17，窗外彻底安静下来，屏幕里只剩下黑白网格与光标。那一刻，模糊念头与真实光学仪器之间的距离，会坍缩成一次编译。',
      },
      {
        en: 'I care less about shipping loud features and more about the quiet 2.00 cm gap before two things touch: the moment a boundary wave bends naturally, a spring settles without wobble, or a black-and-white composition holds the room without asking for attention.',
        zh: '比起喧闹的功能清单，我更迷恋两个物体触碰前那 2.00 cm 的张力——边界波浪自然弯折、弹簧无多余抖动地落定、纯黑与纯白在不讨好视线的前提下稳住整面空间的那一秒。',
      },
    ],
    meta: {
      en: '02:17 AM · Personal field reflection',
      zh: '02:17 AM · 深夜手记与执念',
    },
  },
};

const COORD_ANCHORS: CoordAnchor[] = [
  {
    id: 'core',
    code: '01 / 06',
    short: 'fo9c Core',
    title: { en: 'fo9c — Center of Gravity', zh: 'fo9c — 个人坐标重心' },
    x: 0.14,
    y: 0.24,
    assertion: {
      en: 'Real craft never needs loud self-advertisement. When the first five seconds deliver quiet order, real optical physics, and exact tactile damping, the code speaks for itself.',
      zh: '真正扎实的手艺不需要喧闹的自证——当最初五秒呈现克制的秩序、真实的光影与恰到好处的阻尼手感时，代码本身就已经开口说话。',
    },
    disciplines: 'Creative Engineering · WebGL2 · Spatial AI · Product Architecture',
    proofLabel: { en: 'Selected Archive', zh: '代表作品集' },
    href: './works.html',
    linkText: { en: 'Explore Works ↗', zh: '浏览 Works ↗' },
    primary: true,
  },
  {
    id: 'oasis',
    code: '02 / 06',
    short: 'OASIS 3D',
    title: { en: 'OASIS: Northern Frontier', zh: 'OASIS：北方边境三维空间' },
    x: -0.62,
    y: 0.62,
    assertion: {
      en: 'Web3D does not win on polygon counts; it wins through brutalist architectural mass, baked global illumination, and volumetric atmosphere compressed under 2.7MB.',
      zh: '网页三维世界不靠百万面取胜，而是靠粗野主义建筑体量、烘焙光照与 2.7MB 内的空气纵深守住空间尺度感。',
    },
    disciplines: 'Blender · Draco / KTX2 · Custom GLSL Volumetric Fog',
    proofLabel: { en: 'Case Study 01', zh: '作品案例 01' },
    href: './works.html#case-01',
    linkText: { en: 'Inspect OASIS ↗', zh: '查看 OASIS 案例 ↗' },
  },
  {
    id: 'glyph',
    code: '03 / 06',
    short: 'Pure-Glyph',
    title: { en: 'Pure-Glyph Chiaroscuro Engine', zh: '纯字符明暗光学引擎' },
    x: 0.10,
    y: 0.76,
    assertion: {
      en: 'Chiaroscuro carved exclusively from non-overlapping monospaced syntax — zero image overlay, zero outline strokes, pure typography acting as optical matter.',
      zh: '100% 由非重叠等宽代码字符雕刻明暗光影，不叠加原图、不描轮廓线，让语法密度本身成为光学介质。',
    },
    disciplines: 'Canvas 2D · Sobel Edge Kernel · Vortex Wake Physics',
    proofLabel: { en: 'Genesis Stage', zh: '首页视觉舞台' },
    href: './index.html',
    linkText: { en: 'Return to Home ↗', zh: '返回首页舞台 ↗' },
  },
  {
    id: 'spatial-ai',
    code: '04 / 06',
    short: 'Spatial AI',
    title: { en: 'Spatial AI Workbench', zh: '空间化 AI 协同工作台' },
    x: 0.56,
    y: -0.56,
    assertion: {
      en: 'Liberating creative AI from single-column chat streams — enabling localized spatial context selection, parallel branching, and transparent agent state graphs.',
      zh: '把创造性 AI 从单列线性对话框解放出来——在无限二维画布上局部圈选上下文、并置多分支推理与可视 Agent 状态图。',
    },
    disciplines: 'TypeScript · CRDT Graph · Multi-Agent UX',
    proofLabel: { en: 'Case Study 02', zh: '作品案例 02' },
    href: './works.html#case-02',
    linkText: { en: 'Open Spatial AI ↗', zh: '查看空间工作台 ↗' },
  },
  {
    id: 'spring',
    code: '05 / 06',
    short: 'C2 Motion',
    title: { en: 'Jerk-Limited C2 Physics', zh: 'C2 连续物理弹簧体系' },
    x: 0.72,
    y: 0.34,
    assertion: {
      en: 'Great motion disappears to the conscious eye. Critically damped differential equations replace fixed easing curves so mid-flight interruptions preserve physical weight.',
      zh: '好的动效在用户眼里应该是“消失的”——用临界阻尼微分方程替代固定时长缓动，让随时打断也保有真实物理质量。',
    },
    disciplines: '2nd-Order Spring · Jerk Limiting · Interactive Lab',
    proofLabel: { en: 'Lab Experiment', zh: '实验室原型' },
    href: './lab.html',
    linkText: { en: 'Enter Lab ↗', zh: '进入 Lab 实验 ↗' },
  },
  {
    id: 'reflow',
    code: '06 / 06',
    short: 'Zero-Reflow',
    title: { en: 'Single-Shell Lockstep UI', zh: '单壳锁步零重排架构' },
    x: 0.44,
    y: -0.18,
    assertion: {
      en: 'Driving GPU clip-path and translate3d from a single scalar inside one rAF tick — eliminating layout thrashing, seam flicker, and ghost compositing.',
      zh: '用单一标量在单帧 rAF 内同步驱动 GPU clip-path 与 translate3d，彻底消除布局重排、缝隙闪烁与双层残影。',
    },
    disciplines: 'Zero-Reflow UI · WebGL2 Boundary · 60fps Compositing',
    proofLabel: { en: 'Field Note 05', zh: '技术手记 05' },
    href: './notes.html#note-5',
    linkText: { en: 'Read Note ↗', zh: '阅读技术手记 ↗' },
  },
];

const DIET_ENTRIES: DietEntry[] = [
  {
    index: '01',
    kind: { en: 'Musical · Cadence', zh: '音乐剧 · 节律' },
    title: 'Hamilton — “Non-Stop”',
    subtitle: 'Lin-Manuel Miranda',
    note: {
      en: '“How do you code like you’re running out of time?” is not a manifesto of burnout — it is a quiet, self-aware obsession at 2 AM, pouring deliberate precision into every single frame.',
      zh: '首页那句“How do you code like you’re running out of time?”并非焦虑宣言，而是凌晨两点窗外彻底安静下来时，带着一丝自嘲的浪漫执念——把热爱倾注进每一帧细节。',
    },
  },
  {
    index: '02',
    kind: { en: 'Architecture · Mass', zh: '建筑 · 体量与光' },
    title: 'Brutalist Concrete Monographs',
    subtitle: 'Tadao Ando · Shadow & Proportion',
    note: {
      en: 'Raw architectural concrete taught me that pure light and shadow are enough. When proportions are honest and edges are sharp, decoration becomes noise.',
      zh: '清水混凝土建筑教会我：只要比例诚实、边界锋利，纯黑的影与纯白的光本身就足以撑起情绪，一切多余装饰都是噪音。',
    },
  },
  {
    index: '03',
    kind: { en: 'Composition · Tension', zh: '构图 · 临界张力' },
    title: 'The Creation of Adam',
    subtitle: 'The 2.00 cm Gap',
    note: {
      en: 'The strongest energy in an interface lives just before contact — hover anticipation, spring overshoot restraint, and negative space that holds visual tension without collapsing.',
      zh: '界面里最迷人的能量永远发生在触碰之前——悬停的微妙响应、临界阻尼的收束，以及克制留白所维持的视觉张力。',
    },
  },
  {
    index: '04',
    kind: { en: 'Graphics · Optics', zh: '图形学 · 光学折射' },
    title: 'GLSL & Domain Warping',
    subtitle: 'Shaders as Physical Material',
    note: {
      en: 'Equations become tactile the moment you map them to light, fluid vorticity, and refraction. Code stops looking like machinery and starts behaving like glass and water.',
      zh: '当数学方程映射到光影、涡度与折射率时，代码便不再冰冷机械，而是开始像玻璃、空气与水流一样具备物理材质感。',
    },
  },
  {
    index: '05',
    kind: { en: 'Typography · Discipline', zh: '字体 · 精密秩序' },
    title: 'JetBrains Mono at 02:17 AM',
    subtitle: 'Tabular Determinism',
    note: {
      en: 'Aligned tabular numerals, honest monospace rhythm, and tight display kerning create the feeling of a precision optical instrument rather than a disposable web template.',
      zh: '等宽对齐的数据标尺、克制的字距与冷峻的标题比例，会让页面脱离一次性网页模板的廉价感，更像一台经得起端详的精密光学仪器。',
    },
  },
];

function getCurrentLang(): Lang {
  return document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en';
}

/* ============================================================================
   1. REAL-TIME WEBGL2 MONOCHROME OPTICAL INTERFERENCE & CAUSTIC ENGINE
   ============================================================================ */
function initOpticalStage(): void {
  const canvas = document.getElementById('about-optical-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  const readoutEl = document.getElementById('optical-readout');
  const modeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-optical-mode]'));

  let activeMode: OpticalMode = 'caustic';
  const modeIndexMap: Record<OpticalMode, number> = {
    caustic: 0,
    contour: 1,
    waveguide: 2,
  };

  const pointer = { x: 0.56, y: 0.46, tx: 0.56, ty: 0.46, energy: 0, targetEnergy: 0 };
  const pulse = { x: 0.5, y: 0.5, age: 10.0 };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.opticalMode as OpticalMode | undefined;
      if (!m || !(m in modeIndexMap)) return;
      activeMode = m;
      modeBtns.forEach((b) => {
        const isAct = b.dataset.opticalMode === m;
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
    });
  });

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.tx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    pointer.ty = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / Math.max(1, r.height)));
    pointer.targetEnergy = 1.0;
  });

  canvas.addEventListener('pointerleave', () => {
    pointer.targetEnergy = 0.0;
    pointer.tx = 0.56;
    pointer.ty = 0.46;
  });

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    pulse.x = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
    pulse.y = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / Math.max(1, r.height)));
    pulse.age = 0.0;
  });

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    initOpticalFallback2D(canvas, () => activeMode, pointer, pulse, readoutEl);
    return;
  }

  const vsSource = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const fsSource = `
    precision highp float;
    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform vec2 uPointer;
    uniform float uPointerEnergy;
    uniform vec3 uPulse; // xy pos, z age
    uniform float uMode; // 0 caustic, 1 contour, 2 waveguide

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02;
        a *= 0.5;
      }
      return v;
    }

    // Optical phase height field
    float opticalField(vec2 p, vec2 mp, float t) {
      vec2 d = p - mp;
      float dist = length(d);
      // Smooth refractive lens dip around cursor
      float lens = exp(-dist * dist * 5.2) * (0.48 + 0.52 * uPointerEnergy);

      // Click impulse ring
      float pDist = length(p - (uPulse.xy - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0));
      float waveFront = uPulse.z * 0.72;
      float ring = sin((pDist - waveFront) * 34.0) * exp(-abs(pDist - waveFront) * 9.5) * exp(-uPulse.z * 1.45);

      // Domain-warped subtle optical surface
      vec2 q = vec2(
        fbm(p * 1.75 + vec2(t * 0.14, -t * 0.10)),
        fbm(p * 1.75 + vec2(-t * 0.11, t * 0.16) + vec2(3.4, 1.9))
      );
      float base = fbm(p * 2.35 + q * 1.35 + vec2(0.0, t * 0.08));

      // Diagonal architectural light beam bias
      float diag = exp(-pow((p.x * 0.78 - p.y * 0.62 - 0.04), 2.0) * 6.5) * 0.42;

      return base + lens * 0.62 + diag + ring * 0.28;
    }

    void main() {
      float aspect = uRes.x / max(uRes.y, 1.0);
      vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
      vec2 mp = (uPointer - 0.5) * vec2(aspect, 1.0);
      float t = uTime;

      float eps = 0.0045;
      float f0 = opticalField(p, mp, t);
      float fx = opticalField(p + vec2(eps, 0.0), mp, t) - f0;
      float fy = opticalField(p + vec2(0.0, eps), mp, t) - f0;
      vec2 grad = vec2(fx, fy) / eps;
      float gradMag = length(grad);

      // Subtle architectural micro-reticle grid in pure black void
      vec2 gUv = abs(fract(p * 9.0 - 0.5) - 0.5) / 0.02;
      float microGrid = (1.0 - min(min(gUv.x, gUv.y), 1.0)) * 0.045;

      float lum = 0.0;

      if (uMode < 0.5) {
        // MODE 0: CAUSTIC REFRACTION FILAMENTS
        // Second derivative convergence approximates real optical caustics
        float fxx = opticalField(p + vec2(eps, 0.0), mp, t) - 2.0 * f0 + opticalField(p - vec2(eps, 0.0), mp, t);
        float fyy = opticalField(p + vec2(0.0, eps), mp, t) - 2.0 * f0 + opticalField(p - vec2(0.0, eps), mp, t);
        float lap = abs(fxx + fyy) / (eps * eps);

        float causticRidge = smoothstep(0.75, 4.2, lap) * 0.72;
        float razorFilament = pow(clamp(1.0 - abs(fract(f0 * 4.5) - 0.5) * 2.0, 0.0, 1.0), 14.0);
        float specSheen = smoothstep(0.35, 1.75, gradMag) * 0.24;

        // Crisp refractive beam slice
        float beam = exp(-pow(dot(p, vec2(0.76, -0.65)) - (f0 - 0.65) * 0.32, 2.0) * 52.0);

        lum = causticRidge * 0.45 + razorFilament * 0.78 + specSheen + beam * 0.65 + microGrid;
      } else if (uMode < 1.5) {
        // MODE 1: TOPOGRAPHIC INTERFERENCE CONTOURS
        float freq = 14.0;
        float v = f0 * freq;
        float line = abs(fract(v - 0.5) - 0.5) / max(0.025, length(grad) * freq * 0.011);
        float contour = 1.0 - smoothstep(0.0, 1.15, line);

        float majorV = f0 * 3.5;
        float majorLine = abs(fract(majorV - 0.5) - 0.5) / max(0.02, length(grad) * 3.5 * 0.014);
        float majorContour = 1.0 - smoothstep(0.0, 1.25, majorLine);

        lum = contour * 0.42 + majorContour * 0.68 + microGrid * 1.2;
      } else {
        // MODE 2: COHERENT DUAL-SOURCE WAVEGUIDE INTERFERENCE
        vec2 s1 = mp;
        vec2 s2 = vec2(-0.24 * aspect, -0.14) + vec2(sin(t * 0.35) * 0.08, cos(t * 0.28) * 0.06);
        float r1 = length(p - s1);
        float r2 = length(p - s2);
        float w1 = sin(r1 * 46.0 - t * 2.4) / (1.0 + r1 * 1.8);
        float w2 = sin(r2 * 42.0 - t * 2.1 + f0 * 3.0) / (1.0 + r2 * 1.6);
        float interference = w1 + w2;
        float fringe = pow(abs(interference) * 0.58, 1.85);
        float nodal = pow(clamp(1.0 - abs(interference) * 2.4, 0.0, 1.0), 8.0) * 0.35;

        lum = fringe * 0.92 + nodal + microGrid;
      }

      // Soft architectural vignette so edges dissolve cleanly into #000000
      float vig = smoothstep(1.08, 0.24, length(p * vec2(0.82, 1.02)));
      lum *= (0.28 + 0.72 * vig);

      // Pure monochrome silver-gelatin film grain (very restrained)
      float grain = (hash(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.032;
      lum = clamp(lum + grain, 0.0, 1.0);

      // Subtle emerald signal strictly at optical focal reticle when pointer is active
      float focalDist = length(p - mp);
      float focalRing = smoothstep(0.004, 0.0, abs(focalDist - 0.036)) * uPointerEnergy;
      float focalDot = smoothstep(0.0055, 0.001, focalDist) * uPointerEnergy;

      vec3 col = vec3(lum);
      col = mix(col, vec3(0.133, 0.773, 0.369), clamp(focalDot * 0.95 + focalRing * 0.55, 0.0, 0.95));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compile(type: number, src: string): WebGLShader | null {
    const sh = gl!.createShader(type);
    if (!sh) return null;
    gl!.shaderSource(sh, src);
    gl!.compileShader(sh);
    if (!gl!.getShaderParameter(sh, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(sh);
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, vsSource);
  const fs = compile(gl.FRAGMENT_SHADER, fsSource);
  if (!vs || !fs) {
    initOpticalFallback2D(canvas, () => activeMode, pointer, pulse, readoutEl);
    return;
  }

  const prog = gl.createProgram();
  if (!prog) return;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    initOpticalFallback2D(canvas, () => activeMode, pointer, pulse, readoutEl);
    return;
  }

  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uPointer = gl.getUniformLocation(prog, 'uPointer');
  const uPointerEnergy = gl.getUniformLocation(prog, 'uPointerEnergy');
  const uPulse = gl.getUniformLocation(prog, 'uPulse');
  const uMode = gl.getUniformLocation(prog, 'uMode');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastNow = performance.now();
  let accumTime = 0;

  function render(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
    lastNow = now;
    if (!prefersReduced) {
      accumTime += dt;
      pulse.age = Math.min(10.0, pulse.age + dt);
    }

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 8.5);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 8.5);
    pointer.energy += (pointer.targetEnergy - pointer.energy) * Math.min(1, dt * 6.0);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas!.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas!.clientHeight * dpr));
    if (canvas!.width !== w || canvas!.height !== h) {
      canvas!.width = w;
      canvas!.height = h;
      gl!.viewport(0, 0, w, h);
    }

    gl!.uniform2f(uRes, w, h);
    gl!.uniform1f(uTime, accumTime);
    gl!.uniform2f(uPointer, pointer.x, pointer.y);
    gl!.uniform1f(uPointerEnergy, pointer.energy);
    gl!.uniform3f(uPulse, pulse.x, pulse.y, pulse.age);
    gl!.uniform1f(uMode, modeIndexMap[activeMode]);

    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);

    if (readoutEl) {
      const phi = ((pointer.x - 0.5) * Math.PI).toFixed(2);
      const lambda = Math.round(480 + pointer.y * 140);
      readoutEl.textContent = `ϕ ${phi} rad · λ ${lambda} nm`;
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

function initOpticalFallback2D(
  canvas: HTMLCanvasElement,
  getMode: () => OpticalMode,
  pointer: { x: number; y: number; tx: number; ty: number; energy: number; targetEnergy: number },
  pulse: { x: number; y: number; age: number },
  readoutEl: HTMLElement | null
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function draw(now: number): void {
    const t = now * 0.001;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    pulse.age = Math.min(10, pulse.age + 0.016);

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = canvas.clientWidth || 600;
    const h = canvas.clientHeight || 480;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx!.fillStyle = '#000000';
    ctx!.fillRect(0, 0, w, h);

    const mode = getMode();
    const cx = pointer.x * w;
    const cy = (1 - pointer.y) * h;

    ctx!.lineWidth = 1;
    const count = mode === 'contour' ? 28 : 22;
    for (let i = 0; i < count; i++) {
      const ratio = i / count;
      ctx!.strokeStyle = `rgba(255, 255, 255, ${(0.08 + Math.sin(ratio * Math.PI) * 0.36).toFixed(3)})`;
      ctx!.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const dx = x - cx;
        const baseY = ratio * h;
        const dy = baseY - cy;
        const dist = Math.hypot(dx, dy);
        const warp = Math.exp(-(dist * dist) / 22000) * 38;
        const wave = Math.sin(x * 0.015 + t * 0.9 + i * 0.45) * 14;
        const y = baseY + wave + (dy >= 0 ? warp : -warp);
        if (x === 0) ctx!.moveTo(x, y);
        else ctx!.lineTo(x, y);
      }
      ctx!.stroke();
    }

    if (readoutEl) {
      readoutEl.textContent = `ϕ ${((pointer.x - 0.5) * Math.PI).toFixed(2)} rad · λ ${Math.round(480 + pointer.y * 140)} nm`;
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

/* ============================================================================
   2. LIVE CHINA UTC+8 CLOCK
   ============================================================================ */
function initLiveClock(): void {
  const clockEl = document.getElementById('about-live-clock');
  if (!clockEl) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const tick = () => {
    clockEl.textContent = fmt.format(new Date());
  };
  tick();
  window.setInterval(tick, 1000);
}

/* ============================================================================
   3. EDITORIAL VOICE DEPTH SWITCHER (Brief / Standard / 02:17 AM)
   ============================================================================ */
function initBioDepthSwitcher(): () => void {
  const container = document.getElementById('bio-copy-stage');
  const metaEl = document.getElementById('bio-depth-meta');
  const btns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-bio-depth]'));

  let activeDepth: BioDepth = 'standard';

  const renderBio = () => {
    if (!container) return;
    const lang = getCurrentLang();
    const entry = BIO_COPY[activeDepth];
    container.innerHTML = entry.paragraphs
      .map((p) => `<p class="ab-bio-para">${p[lang]}</p>`)
      .join('');
    if (metaEl) {
      metaEl.textContent = entry.meta[lang];
    }
    btns.forEach((b) => {
      const isAct = b.dataset.bioDepth === activeDepth;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = btn.dataset.bioDepth as BioDepth | undefined;
      if (!d || !(d in BIO_COPY)) return;
      activeDepth = d;
      renderBio();
    });
  });

  renderBio();
  return renderBio;
}

/* ============================================================================
   4. INSTRUMENT 01: PHYSICAL DAMPING OSCILLOSCOPE (PURE WHITE MONOCHROME)
   ============================================================================ */
function initSpringOscilloscope(): () => void {
  const canvas = document.getElementById('spring-osc-canvas') as HTMLCanvasElement | null;
  const noteEl = document.getElementById('spring-osc-note');
  const modeBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-spring-mode]'));
  if (!canvas) return () => {};

  let mode: 'spring' | 'linear' = 'spring';
  const sim = {
    x: 0.24,
    tx: 0.76,
    v: 0,
    a: 0,
    trail: [] as number[],
    autoTimer: 0,
  };

  const updateNote = () => {
    if (!noteEl) return;
    const lang = getCurrentLang();
    if (mode === 'spring') {
      noteEl.textContent =
        lang === 'zh'
          ? '点击画布随时打断目标——临界阻尼微分方程保证速度与加速度连续，转向带有真实物理惯性。'
          : 'Click anywhere mid-flight to retarget — critically damped C2 physics keeps velocity and acceleration continuous.';
    } else {
      noteEl.textContent =
        lang === 'zh'
          ? '固定步进线性缓动在半途折返时会暴露尖锐的速度断崖，缺乏真实物理重量感。'
          : 'Fixed linear interpolation exposes abrupt velocity cliffs whenever interrupted mid-flight.';
    }
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.springMode as 'spring' | 'linear' | undefined;
      if (!next) return;
      mode = next;
      modeBtns.forEach((b) => {
        const isAct = b.dataset.springMode === mode;
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
      updateNote();
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    sim.tx = Math.max(0.12, Math.min(0.88, (e.clientX - r.left) / Math.max(1, r.width)));
    sim.autoTimer = 0;
  });

  const ctx = canvas.getContext('2d');
  let lastT = performance.now();

  function tick(now: number): void {
    const dt = Math.min(0.032, Math.max(0.001, (now - lastT) * 0.001));
    lastT = now;

    sim.autoTimer += dt;
    if (sim.autoTimer > 2.4) {
      sim.autoTimer = 0;
      sim.tx = sim.tx > 0.5 ? 0.20 : 0.80;
    }

    if (mode === 'spring') {
      const omega = 11.2;
      const desiredA = (sim.tx - sim.x) * omega * omega - 2 * 0.92 * omega * sim.v;
      sim.a += (desiredA - sim.a) * Math.min(1, dt * 24);
      sim.v += sim.a * dt;
      sim.x += sim.v * dt;
    } else {
      const diff = sim.tx - sim.x;
      sim.x += Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.92);
      sim.v = 0;
      sim.a = 0;
    }

    sim.trail.push(sim.x);
    if (sim.trail.length > 96) sim.trail.shift();

    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas!.clientWidth || 520;
      const h = canvas!.clientHeight || 280;
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas!.width !== pw || canvas!.height !== ph) {
        canvas!.width = pw;
        canvas!.height = ph;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      // Hairline drafting grid
      const step = 32;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = step; gx < w; gx += step) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = step; gy < h; gy += step) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Track rail
      const trackY = h * 0.34;
      const pad = 32;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, trackY);
      ctx.lineTo(w - pad, trackY);
      ctx.stroke();

      // Calibrated tick marks
      for (let i = 0; i <= 10; i++) {
        const tx = pad + (i / 10) * (w - pad * 2);
        const th = i % 5 === 0 ? 7 : 3.5;
        ctx.beginPath();
        ctx.moveTo(tx, trackY - th);
        ctx.lineTo(tx, trackY + th);
        ctx.stroke();
      }

      // Target setpoint reticle
      const targetX = pad + sim.tx * (w - pad * 2);
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(targetX, trackY, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(targetX, trackY - 16);
      ctx.lineTo(targetX, trackY - 8);
      ctx.moveTo(targetX, trackY + 8);
      ctx.lineTo(targetX, trackY + 16);
      ctx.stroke();

      // Moving physical puck
      const puckX = pad + sim.x * (w - pad * 2);
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(puckX, trackY, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Oscilloscope baseline
      const waveMidY = h * 0.73;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(pad, waveMidY);
      ctx.lineTo(w - pad, waveMidY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target reference line on trace
      const targetWaveY = waveMidY - (sim.tx - 0.5) * 84;
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
      ctx.beginPath();
      ctx.moveTo(pad, targetWaveY);
      ctx.lineTo(w - pad, targetWaveY);
      ctx.stroke();

      // Displacement waveform curve
      ctx.strokeStyle = mode === 'spring' ? '#000000' : 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      for (let i = 0; i < sim.trail.length; i++) {
        const gx = pad + (i / 95) * (w - pad * 2);
        const gy = waveMidY - (sim.trail[i] - 0.5) * 84;
        if (i === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.stroke();

      // Live trace pen dot
      if (sim.trail.length > 0) {
        const lastIdx = sim.trail.length - 1;
        const lx = pad + (lastIdx / 95) * (w - pad * 2);
        const ly = waveMidY - (sim.trail[lastIdx] - 0.5) * 84;
        ctx.fillStyle = mode === 'spring' ? '#22C55E' : '#000000';
        ctx.beginPath();
        ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Micro axis labels
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
      ctx.textAlign = 'left';
      ctx.fillText(mode === 'spring' ? 'C2 SPRING  ω=11.2  ζ=0.92' : 'LINEAR STEP  v=CONST', pad, h - 14);
      ctx.textAlign = 'right';
      ctx.fillText(`x=${sim.x.toFixed(2)}  v=${sim.v.toFixed(2)}`, w - pad, h - 14);
    }

    requestAnimationFrame(tick);
  }

  updateNote();
  requestAnimationFrame(tick);
  return updateNote;
}

/* ============================================================================
   5. INSTRUMENT 02: REALITY <-> CODE COORDINATE PLANE (PURE WHITE)
   ============================================================================ */
function initCoordinateInstrument(): () => void {
  const canvas = document.getElementById('coord-plane-canvas') as HTMLCanvasElement | null;
  const selectorEl = document.getElementById('coord-anchor-list');
  const codeEl = document.getElementById('coord-ins-code');
  const xyEl = document.getElementById('coord-ins-xy');
  const titleEl = document.getElementById('coord-ins-title');
  const assertionEl = document.getElementById('coord-ins-assertion');
  const disciplinesEl = document.getElementById('coord-ins-disciplines');
  const linkEl = document.getElementById('coord-ins-link') as HTMLAnchorElement | null;
  if (!canvas) return () => {};

  let activeIdx = 0;
  let hoverIdx = -1;
  const cursor = { x: -1, y: -1, active: false };

  const renderInspector = () => {
    const lang = getCurrentLang();
    const n = COORD_ANCHORS[activeIdx];
    const fmt = (v: number) => (v >= 0 ? `+${v.toFixed(2)}` : v.toFixed(2));
    if (codeEl) codeEl.textContent = n.code;
    if (xyEl) xyEl.textContent = `X ${fmt(n.x)} · Y ${fmt(n.y)}`;
    if (titleEl) titleEl.textContent = n.title[lang];
    if (assertionEl) assertionEl.textContent = n.assertion[lang];
    if (disciplinesEl) disciplinesEl.textContent = n.disciplines;
    if (linkEl) {
      linkEl.href = n.href;
      linkEl.textContent = n.linkText[lang];
    }
    if (selectorEl) {
      Array.from(selectorEl.querySelectorAll<HTMLButtonElement>('[data-anchor-idx]')).forEach((b, i) => {
        const isAct = i === activeIdx;
        b.classList.toggle('is-active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
    }
  };

  if (selectorEl) {
    selectorEl.innerHTML = COORD_ANCHORS.map(
      (n, i) =>
        `<button type="button" class="ab-coord-tab${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-anchor-idx="${i}">${n.short}</button>`
    ).join('');
    selectorEl.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-anchor-idx]');
      if (!btn) return;
      activeIdx = Number(btn.dataset.anchorIdx) || 0;
      renderInspector();
    });
  }

  const ctx = canvas.getContext('2d');

  function toCanvas(n: CoordAnchor, w: number, h: number): [number, number] {
    const padX = 56;
    const padY = 44;
    return [w * 0.5 + n.x * (w * 0.5 - padX), h * 0.5 - n.y * (h * 0.5 - padY)];
  }

  function nearest(mx: number, my: number, w: number, h: number): number {
    let best = -1;
    let bestD = 32;
    COORD_ANCHORS.forEach((n, i) => {
      const [nx, ny] = toCanvas(n, w, h);
      const d = Math.hypot(mx - nx, my - ny);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = e.clientX - r.left;
    const my = e.clientY - r.top;
    cursor.x = mx;
    cursor.y = my;
    cursor.active = true;
    const hit = nearest(mx, my, r.width, r.height);
    hoverIdx = hit;
    canvas.style.cursor = hit >= 0 ? 'pointer' : 'crosshair';
    if (hit >= 0 && hit !== activeIdx) {
      activeIdx = hit;
      renderInspector();
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const hit = nearest(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
    if (hit >= 0) {
      activeIdx = hit;
      renderInspector();
    }
  });

  canvas.addEventListener('pointerleave', () => {
    cursor.active = false;
    hoverIdx = -1;
  });

  function draw(now: number): void {
    const t = now * 0.001;
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas!.clientWidth || 520;
      const h = canvas!.clientHeight || 280;
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas!.width !== pw || canvas!.height !== ph) {
        canvas!.width = pw;
        canvas!.height = ph;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      // Minor drafting grid
      const step = 32;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = (w * 0.5) % step; gx < w; gx += step) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = (h * 0.5) % step; gy < h; gy += step) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Primary axes
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.5);
      ctx.lineTo(w, h * 0.5);
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();

      // Concentric calibration rings around core
      const [coreX, coreY] = toCanvas(COORD_ANCHORS[0], w, h);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.09)';
      ctx.setLineDash([3, 4]);
      [54, 108].forEach((rad) => {
        ctx.beginPath();
        ctx.arc(coreX, coreY, rad, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Pointer drafting crosshair
      if (cursor.active) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(cursor.x, 0);
        ctx.lineTo(cursor.x, h);
        ctx.moveTo(0, cursor.y);
        ctx.lineTo(w, cursor.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Vector from core to active anchor
      const [actX, actY] = toCanvas(COORD_ANCHORS[activeIdx], w, h);
      if (activeIdx !== 0) {
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(coreX, coreY);
        ctx.lineTo(actX, actY);
        ctx.stroke();
      }

      // Draw anchors
      ctx.font = '500 10px "JetBrains Mono", monospace';
      COORD_ANCHORS.forEach((n, i) => {
        const [nx, ny] = toCanvas(n, w, h);
        const isAct = i === activeIdx;
        const isHov = i === hoverIdx;

        if (isAct) {
          const rad = 13 + Math.sin(t * 2.8) * 1.8;
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.65)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(nx, ny, rad, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isAct || isHov ? '#22C55E' : '#000000';
        ctx.beginPath();
        ctx.arc(nx, ny, isAct ? 5.2 : 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isAct ? '#000000' : 'rgba(0, 0, 0, 0.56)';
        const rightSide = nx > w * 0.72;
        ctx.textAlign = rightSide ? 'right' : 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.short, nx + (rightSide ? -11 : 11), ny);
      });
    }

    requestAnimationFrame(draw);
  }

  renderInspector();
  requestAnimationFrame(draw);
  return renderInspector;
}

/* ============================================================================
   6. MENTAL DIET — DARKROOM ARCHITECTURAL INDEX
   ============================================================================ */
function initMentalDiet(): () => void {
  const listEl = document.getElementById('diet-index-list');
  const numEl = document.getElementById('diet-reader-num');
  const titleEl = document.getElementById('diet-reader-title');
  const subEl = document.getElementById('diet-reader-sub');
  const bodyEl = document.getElementById('diet-reader-body');
  if (!listEl) return () => {};

  let activeIdx = 0;

  const render = () => {
    const lang = getCurrentLang();
    listEl.innerHTML = DIET_ENTRIES.map(
      (item, i) => `
      <button type="button" class="ab-diet-row${i === activeIdx ? ' is-active' : ''}" data-diet-idx="${i}" role="tab" aria-selected="${i === activeIdx ? 'true' : 'false'}">
        <span class="ab-diet-num tabular">${item.index}</span>
        <span class="ab-diet-main">
          <span class="ab-diet-title">${item.title}</span>
          <span class="ab-diet-kind">${item.kind[lang]}</span>
        </span>
        <span class="ab-diet-arrow" aria-hidden="true">→</span>
      </button>`
    ).join('');

    const cur = DIET_ENTRIES[activeIdx];
    if (numEl) numEl.textContent = `${cur.index} / 0${DIET_ENTRIES.length}`;
    if (titleEl) titleEl.textContent = cur.title;
    if (subEl) subEl.textContent = cur.subtitle;
    if (bodyEl) bodyEl.textContent = cur.note[lang];
  };

  listEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-diet-idx]');
    if (!btn) return;
    activeIdx = Number(btn.dataset.dietIdx) || 0;
    render();
  });

  listEl.addEventListener('mouseover', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-diet-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.dietIdx);
    if (!Number.isNaN(idx) && idx !== activeIdx) {
      activeIdx = idx;
      render();
    }
  });

  render();
  return render;
}

/* ============================================================================
   7. EMAIL COPY + A4 PRINT-READY RESUME MODAL
   ============================================================================ */
function initUtilityActions(): void {
  // Email copy buttons
  document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || 'me@fo9c.cn';
      const labelEl = btn.querySelector<HTMLElement>('[data-copy-label]') || btn;
      const origEn = labelEl.getAttribute('data-i18n-en') || email;
      const origZh = labelEl.getAttribute('data-i18n-zh') || email;
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = email;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      btn.classList.add('is-copied');
      const lang = getCurrentLang();
      labelEl.textContent = lang === 'zh' ? '已复制 me@fo9c.cn ✓' : 'Copied me@fo9c.cn ✓';
      window.setTimeout(() => {
        btn.classList.remove('is-copied');
        const l = getCurrentLang();
        labelEl.textContent = l === 'zh' ? origZh : origEn;
      }, 1800);
    });
  });

  // Resume Modal
  const modal = document.getElementById('resume-modal');
  const closeBtn = document.getElementById('close-resume-btn');
  const printBtn = document.getElementById('print-resume-btn');
  if (!modal) return;

  const openModal = () => {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll<HTMLElement>('[data-open-resume], #open-resume-btn').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  printBtn?.addEventListener('click', () => window.print());

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (window.location.hash === '#resume') {
    window.setTimeout(openModal, 200);
  }
}

/* ============================================================================
   8. BOOTSTRAP
   ============================================================================ */
function boot(): void {
  initOpticalStage();
  initLiveClock();
  const syncBio = initBioDepthSwitcher();
  const syncSpring = initSpringOscilloscope();
  const syncCoord = initCoordinateInstrument();
  const syncDiet = initMentalDiet();
  initUtilityActions();

  window.addEventListener('fo9c:langchange', () => {
    syncBio();
    syncSpring();
    syncCoord();
    syncDiet();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
