/**
 * fo9c — About Monograph Interactive Engine
 * Pure #000000 <-> #FFFFFF architectural optics, physics calibration,
 * bilingual editorial switching, and A4 print-ready Resume modal.
 */

type Lang = 'en' | 'zh';
type BioDepth = 'brief' | 'standard' | 'midnight';
type ToolCategory = 'all' | 'ai' | 'graphics' | 'engineering';

interface CraftTool {
  id: string;
  name: string;
  nameClass?: 'is-mono' | 'is-caps' | 'is-serif';
  category: Exclude<ToolCategory, 'all'>;
  categoryLabel: BilingualText;
  craftNote: BilingualText;
  svg: string;
}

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
   1. LIVE CHINA UTC+8 CLOCK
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
   7. WONDERFUL TOOLS MAKE WONDERFUL CRAFTS — 6x4 ARCHITECTURAL WALL
   ============================================================================ */
const CRAFT_TOOLS: CraftTool[] = [
  // Row 1 — Agentic Intelligence & Frontier Product Stack
  {
    id: 'cursor',
    name: 'CURSOR',
    nameClass: 'is-caps',
    category: 'ai',
    categoryLabel: { en: 'AGENTIC IDE', zh: 'AGENTIC 编辑器' },
    craftNote: {
      en: 'Primary daily cockpit for multi-file architecture refactors and tight code-to-visual iteration loops.',
      zh: '主力日常编程舱，用于跨文件架构重构与高密度「代码—视觉」快速迭代。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.5V12M20.5 7.4L12 12L3.5 7.4" stroke="currentColor" stroke-width="1.4" opacity="0.65"/><path d="M12 12L20.5 16.6L12 21.5V12Z" fill="currentColor" opacity="0.88"/></svg>',
  },
  {
    id: 'claude',
    name: 'Claude',
    nameClass: 'is-serif',
    category: 'ai',
    categoryLabel: { en: 'REASONING ENGINE', zh: '深度推理引擎' },
    craftNote: {
      en: 'Long-horizon system architecture partner for state machines, shader math, and clean TypeScript design.',
      zh: '长链路系统架构搭档，用于状态机推演、着色器数学推导与清晰 TypeScript 结构设计。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5V21.5M2.5 12H21.5M5.3 5.3L18.7 18.7M18.7 5.3L5.3 18.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#1A1C21"/></svg>',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    category: 'ai',
    categoryLabel: { en: 'MULTIMODAL CORE', zh: '多模态核心' },
    craftNote: {
      en: 'Native multimodal intelligence powering visual critique, audio/spatial prototypes, and long-context agents.',
      zh: '原生多模态推理底座，支撑视觉理解、音视频原型与超长上下文 Agent 实验。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5C12.7 8.1 15.9 11.3 21.5 12C15.9 12.7 12.7 15.9 12 21.5C11.3 15.9 8.1 12.7 2.5 12C8.1 11.3 11.3 8.1 12 2.5Z" fill="currentColor"/></svg>',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'engineering',
    categoryLabel: { en: 'EDGE DELIVERY', zh: '边缘交付' },
    craftNote: {
      en: 'Zero-friction preview deployments and global edge routing so live prototypes replace static slide decks.',
      zh: '零摩擦预览部署与全球边缘路由，让团队直接评审可运行原型而非静态 PPT。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4L21 19.5H3L12 4Z" fill="currentColor"/></svg>',
  },
  {
    id: 'nextjs',
    name: 'NEXT.js',
    nameClass: 'is-mono',
    category: 'engineering',
    categoryLabel: { en: 'WEB FRAMEWORK', zh: '全栈框架' },
    craftNote: {
      en: 'Production React architecture for content-dense applications, streaming AI routes, and server actions.',
      zh: '面向生产级应用的 React 架构底座，支撑流式 AI 路由、SSR 与高密度产品界面。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 16V8L16.5 18.2M15.5 8V13.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'graphics',
    categoryLabel: { en: 'CRAFT BENCHMARK', zh: '交互手感标杆' },
    craftNote: {
      en: 'Daily sprint tracker and timeless reference for keyboard-first speed, quiet surfaces, and precision.',
      zh: '日常研发排期工具，也是键盘优先速度、克制暗灰层次与细节精度的长期参照。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.5"/><path d="M5.6 15.2L8.8 18.4M4.3 11.4L12.6 19.7M6.3 7.6L16.4 17.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  },

  // Row 2 — Creative AI, Sandboxes & Frontier Compute
  {
    id: 'e2b',
    name: 'E2B',
    nameClass: 'is-caps',
    category: 'ai',
    categoryLabel: { en: 'AGENT SANDBOX', zh: 'AGENT 沙盒' },
    craftNote: {
      en: 'Isolated cloud code-execution sandboxes for safe, observable multi-agent tool runs.',
      zh: '安全隔离的云端代码执行沙盒，支撑可观测的多 Agent 工具调用与实时验证。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M7.5 10H12.5M7.5 14H16.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  },
  {
    id: 'modal',
    name: 'Modal',
    category: 'ai',
    categoryLabel: { en: 'SERVERLESS GPU', zh: '无服务器算力' },
    craftNote: {
      en: 'On-demand serverless GPU endpoints for custom vision pipelines, audio models, and fast batch inference.',
      zh: '秒级冷启动的无服务器 GPU 算力层，用于部署自定义视觉管线与生成式推理服务。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 17.5L7.5 6.5H10.5L12 11.2L13.5 6.5H16.5L20.5 17.5H16.8L15 11.8L13.2 17.5H10.8L9 11.8L7.2 17.5H3.5Z" fill="currentColor"/></svg>',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    category: 'ai',
    categoryLabel: { en: 'NEURAL AUDIO', zh: '神经音频合成' },
    craftNote: {
      en: 'Expressive voice synthesis and tactile sound-design sketches for conversational & spatial prototypes.',
      zh: '高表现力语音与环境音效原型工具，为对话式及空间交互作品补全听觉维度。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="8" y="4.5" width="2.6" height="15" fill="currentColor"/><rect x="13.4" y="4.5" width="2.6" height="15" fill="currentColor"/></svg>',
  },
  {
    id: 'bfl',
    name: 'Black Forest',
    category: 'ai',
    categoryLabel: { en: 'VISUAL MODELS', zh: '视觉生成模型' },
    craftNote: {
      en: 'High-discipline monochrome plate, texture, and material study generation with exact lighting control.',
      zh: '用于生成建筑级黑白摄影样张、材质贴图与克制光影实验的前沿视觉模型。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5L20 19.5H4L12 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.5 19.5L14 9.5L17.5 19.5" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  },
  {
    id: 'krea',
    name: 'KREA',
    nameClass: 'is-caps',
    category: 'ai',
    categoryLabel: { en: 'REAL-TIME CANVAS', zh: '实时生成画布' },
    craftNote: {
      en: 'Live visual exploration canvas for silhouette composition, surface sheen, and art-direction sprints.',
      zh: '实时交互式视觉探索画布，用于快速推敲轮廓比例、表面质感与美术方向。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="8" cy="7.5" r="2.8" fill="currentColor"/><circle cx="8" cy="16.5" r="2.8" fill="currentColor"/><path d="M13 6.5L18.5 12L13 17.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    id: 'worldlabs',
    name: 'World Labs',
    category: 'ai',
    categoryLabel: { en: 'SPATIAL MODELS', zh: '空间世界模型' },
    craftNote: {
      en: 'Spatial intelligence exploration for turning single architectural references into navigable 3D scenes.',
      zh: '空间智能前沿探索工具，用于研究如何从单帧建筑意象推演可漫游三维空间。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 7.5L8 16.5L12 9.5L16 16.5L20.5 7.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },

  // Row 3 — Real-Time Graphics, 3D & Interface Design
  {
    id: 'threejs',
    name: 'Three.js',
    category: 'graphics',
    categoryLabel: { en: 'REAL-TIME 3D', zh: '实时三维引擎' },
    craftNote: {
      en: 'Scene graph & camera optics backbone behind OASIS and interactive hardware orbital prototypes.',
      zh: 'OASIS 建筑空间与 3D 硬件原型背后的实时场景图与相机光学渲染底座。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 5L19.5 9.2L8.5 19.5L4.5 5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 7.1L14 14.3L6.5 12.2" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>',
  },
  {
    id: 'webgl2',
    name: 'WebGL2 / GLSL',
    nameClass: 'is-mono',
    category: 'graphics',
    categoryLabel: { en: 'SHADER PIPELINE', zh: '着色器管线' },
    craftNote: {
      en: 'Hand-written fragment shaders for domain-warped boundary waves, volumetric fog, and fluid vorticity trails.',
      zh: '手写 GLSL 片元着色器，驱动全站微点阵波浪边界、体积雾与尾页流体涡度尾迹。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="16" stroke="currentColor" stroke-width="1.4"/><path d="M4 12H20M12 4V20M4 16L16 4M8 20L20 8" stroke="currentColor" stroke-width="1.15" opacity="0.72"/></svg>',
  },
  {
    id: 'blender',
    name: 'Blender',
    category: 'graphics',
    categoryLabel: { en: '3D AUTHORING', zh: '三维建模与烘焙' },
    craftNote: {
      en: 'Brutalist concrete massing, Cycles GI lightmap baking, and Draco/KTX2 optimization under 2.7MB.',
      zh: '粗野主义建筑体量塑形、Cycles 全局光照烘焙与 2.7MB 极限 Draco/KTX2 轻量化管线。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="13.5" cy="13.5" r="5" stroke="currentColor" stroke-width="1.6"/><circle cx="13.5" cy="13.5" r="1.8" fill="currentColor"/><path d="M4 11H9.5M6 7.5L11.5 9.8M6.5 17L10 15.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'graphics',
    categoryLabel: { en: 'INTERFACE DESIGN', zh: '界面与系统设计' },
    craftNote: {
      en: 'Swiss typographic grids, component proportion systems, and surgical spacing audits before code.',
      zh: '在写代码之前用来锁定瑞士排版网格、组件比例关系与留白节奏的设计工作台。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.5 4.5H12V9.5H9.5A2.5 2.5 0 0 1 9.5 4.5Z" stroke="currentColor" stroke-width="1.5"/><path d="M12 4.5H14.5A2.5 2.5 0 0 1 14.5 9.5H12V4.5Z" stroke="currentColor" stroke-width="1.5"/><path d="M9.5 9.5H12V14.5H9.5A2.5 2.5 0 0 1 9.5 9.5Z" stroke="currentColor" stroke-width="1.5"/><circle cx="14.5" cy="12" r="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M9.5 14.5H12V17A2.5 2.5 0 1 1 9.5 14.5Z" stroke="currentColor" stroke-width="1.5"/></svg>',
  },
  {
    id: 'spline',
    name: 'Spline',
    category: 'graphics',
    categoryLabel: { en: 'SPATIAL SKETCH', zh: '交互三维草图' },
    craftNote: {
      en: 'Rapid interactive lighting, glass-material studies, and spatial micro-interaction sketches.',
      zh: '用于快速验证三维光学材质、玻璃折射与微交互空间阻尼的轻量草图台。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="7.5" ry="3.2" transform="rotate(-28 12 12)" stroke="currentColor" stroke-width="1.3"/></svg>',
  },
  {
    id: 'rive',
    name: 'RIVE',
    nameClass: 'is-caps',
    category: 'graphics',
    categoryLabel: { en: 'STATE MOTION', zh: '状态机动效' },
    craftNote: {
      en: 'Interruptible vector state machines that react continuously to pointer velocity rather than fixed timelines.',
      zh: '脱离死板时间轴、可随指针速度实时响应的轻量矢量状态机动效工具。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 5.5H13.5C15.8 5.5 17.5 7 17.5 9.2C17.5 11.4 15.8 12.8 13.5 12.8H9.5M12.5 12.8L17.8 18.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },

  // Row 4 — Engineering Foundation & Daily Desk
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'engineering',
    categoryLabel: { en: 'TYPE DISCIPLINE', zh: '类型工程规范' },
    craftNote: {
      en: 'Strict contracts for physics engines, interactive canvases, and zero-reflow state machines.',
      zh: '用严格类型契约守住物理弹簧引擎、交互画布与零重排状态机的长期稳定性。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M7.5 11H13M10.25 11V17M14.5 15.7C15 16.4 15.8 16.8 16.8 16.8C17.9 16.8 18.6 16.2 18.6 15.4C18.6 14.5 17.9 14.2 16.6 13.8C15.4 13.4 14.7 13 14.7 12.1C14.7 11.3 15.4 10.7 16.5 10.7C17.4 10.7 18 11 18.5 11.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/></svg>',
  },
  {
    id: 'vite',
    name: 'Vite',
    category: 'engineering',
    categoryLabel: { en: 'BUILD TOOLING', zh: '构建管线' },
    craftNote: {
      en: 'Sub-second builds and crisp multi-page ES module bundling that keep creative momentum unbroken.',
      zh: '毫秒级热构建与干净的多页 ES 模块打包管线，让创作心流不被编译打断。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4.5 6L12 19.5L19.5 6L12 8.2L4.5 6Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 4.5L10.5 11.5H13.5L11.5 16.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  {
    id: 'tailwind',
    name: 'Tailwind',
    category: 'engineering',
    categoryLabel: { en: 'TOKEN SYSTEM', zh: '样式令牌体系' },
    craftNote: {
      en: 'Disciplined spacing scale and restrained dark-charcoal surface tokens without CSS bloat.',
      zh: '以克制的间距刻度与暗炭灰表面令牌系统维持界面一致性，拒绝样式冗余。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 11.2C7.3 8.4 9 7.2 11.4 7.8C13.2 8.2 14.1 9.5 15.4 9.8C16.7 10.1 17.8 9.4 18.5 8.2C17.7 11 16 12.2 13.6 11.6C11.8 11.2 10.9 9.9 9.6 9.6C8.3 9.3 7.2 10 6.5 11.2ZM5.5 16.2C6.3 13.4 8 12.2 10.4 12.8C12.2 13.2 13.1 14.5 14.4 14.8C15.7 15.1 16.8 14.4 17.5 13.2C16.7 16 15 17.2 12.6 16.6C10.8 16.2 9.9 14.9 8.6 14.6C7.3 14.3 6.2 15 5.5 16.2Z" fill="currentColor"/></svg>',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    category: 'engineering',
    categoryLabel: { en: 'EDGE NETWORK', zh: '全球边缘网络' },
    craftNote: {
      en: 'Workers, R2 asset buckets, and ultra-low-latency global delivery for heavy 3D & media plates.',
      zh: '借助 Workers 与 R2 对象存储，为高分辨率视觉样张与 3D 资产提供全球低延迟分发。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.8 16.5H17.8C19.3 16.5 20.5 15.4 20.5 14C20.5 12.7 19.5 11.6 18.2 11.5C17.9 8.9 15.7 7 13 7C10.8 7 8.9 8.3 8.1 10.2C7.8 10.1 7.4 10 7 10C5.1 10 3.5 11.5 3.5 13.3C3.5 15.1 5 16.5 6.8 16.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  },
  {
    id: 'raycast',
    name: 'Raycast',
    category: 'engineering',
    categoryLabel: { en: 'COMMAND LAYER', zh: '键盘命令层' },
    craftNote: {
      en: 'Custom scripts, color pickers, and instant clipboard pipelines keeping both hands on the keyboard.',
      zh: '自定义脚本、取色与剪贴板工作流中枢，让双手始终留在键盘上保持专注。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 14.5L4 12L12 4L20 12L17.5 14.5M9.5 17.5L12 20L14.5 17.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 8.5L15.5 12L12 15.5L8.5 12L12 8.5Z" fill="currentColor"/></svg>',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'engineering',
    categoryLabel: { en: 'SOURCE ARCHIVE', zh: '代码与版本档案' },
    craftNote: {
      en: 'Clean commit history, automated checks, and open-source laboratory archives.',
      zh: '清晰的提交脉络、自动化构建检查与开源实验室作品档案库。',
    },
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.5"/><circle cx="9.5" cy="9.5" r="1.4" fill="currentColor"/><circle cx="14.5" cy="9.5" r="1.4" fill="currentColor"/><circle cx="12" cy="15.5" r="1.4" fill="currentColor"/><path d="M9.5 10.9V12.5C9.5 13.8 10.6 14.5 12 14.5C13.4 14.5 14.5 13.8 14.5 12.5V10.9" stroke="currentColor" stroke-width="1.35"/></svg>',
  },
];

function initToolsWall(): () => void {
  const grid = document.getElementById('about-tools-grid');
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tool-filter]'));
  const barName = document.getElementById('tool-bar-name');
  const barCat = document.getElementById('tool-bar-cat');
  const barNote = document.getElementById('tool-bar-note');
  const barCount = document.getElementById('tool-bar-count');

  let activeFilter: ToolCategory = 'all';
  let inspectedId: string | null = null;

  if (!grid) return () => {};

  grid.innerHTML = CRAFT_TOOLS.map(
    (t) => `
      <div class="ab-tool-card" tabindex="0" data-tool-id="${t.id}" data-tool-cat="${t.category}">
        <div class="ab-tool-lockup">
          ${t.svg}
          <span class="ab-tool-name${t.nameClass ? ` ${t.nameClass}` : ''}">${t.name}</span>
        </div>
      </div>
    `
  ).join('');

  const cards = Array.from(grid.querySelectorAll<HTMLElement>('.ab-tool-card'));

  const syncBar = () => {
    const lang = getCurrentLang();
    const visibleCount = activeFilter === 'all'
      ? CRAFT_TOOLS.length
      : CRAFT_TOOLS.filter((t) => t.category === activeFilter).length;

    if (barCount) {
      barCount.textContent = lang === 'zh'
        ? `${String(visibleCount).padStart(2, '0')} / ${CRAFT_TOOLS.length} 件工具`
        : `${String(visibleCount).padStart(2, '0')} / ${CRAFT_TOOLS.length} ACTIVE`;
    }

    const activeTool = inspectedId ? CRAFT_TOOLS.find((t) => t.id === inspectedId) : null;
    if (activeTool) {
      if (barName) barName.textContent = activeTool.name;
      if (barCat) barCat.textContent = activeTool.categoryLabel[lang];
      if (barNote) barNote.textContent = activeTool.craftNote[lang];
    } else {
      if (barName) barName.textContent = lang === 'zh' ? '好工具造就好作品' : 'Wonderful Tools';
      if (barCat) barCat.textContent = lang === 'zh' ? '创作管线' : 'WORKFLOW';
      if (barNote) {
        barNote.textContent = lang === 'zh'
          ? '悬停或点击任意工具卡片，查看它在日常设计与工程工作流中的真实用途。'
          : 'Hover or select any instrument to inspect how it shapes real software and visual craft.';
      }
    }
  };

  const applyFilter = (cat: ToolCategory) => {
    activeFilter = cat;
    filterBtns.forEach((b) => {
      const match = b.dataset.toolFilter === cat;
      b.classList.toggle('is-active', match);
      b.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    cards.forEach((card) => {
      const cardCat = card.dataset.toolCat;
      const dimmed = cat !== 'all' && cardCat !== cat;
      card.classList.toggle('is-dimmed', dimmed);
    });
    syncBar();
  };

  const setInspected = (id: string | null) => {
    inspectedId = id;
    cards.forEach((card) => {
      card.classList.toggle('is-inspected', Boolean(id && card.dataset.toolId === id));
    });
    syncBar();
  };

  cards.forEach((card) => {
    const id = card.dataset.toolId || null;
    card.addEventListener('pointerenter', () => setInspected(id));
    card.addEventListener('focus', () => setInspected(id));
    card.addEventListener('click', () => setInspected(inspectedId === id ? null : id));
  });

  grid.addEventListener('pointerleave', () => {
    setInspected(null);
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.toolFilter as ToolCategory | undefined;
      if (cat) applyFilter(cat);
    });
  });

  applyFilter('all');
  return syncBar;
}

/* ============================================================================
   8. BOOTSTRAP
   ============================================================================ */
function boot(): void {
  initLiveClock();
  const syncBio = initBioDepthSwitcher();
  const syncTools = initToolsWall();
  const syncSpring = initSpringOscilloscope();
  const syncCoord = initCoordinateInstrument();
  const syncDiet = initMentalDiet();
  initUtilityActions();

  window.addEventListener('fo9c:langchange', () => {
    syncBio();
    syncTools();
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
