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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M22.106 5.68L12.5.135a.998.998 0 00-.998 0L1.893 5.68a.84.84 0 00-.419.726v11.186c0 .3.16.577.42.727l9.607 5.547a.999.999 0 00.998 0l9.608-5.547a.84.84 0 00.42-.727V6.407a.84.84 0 00-.42-.726zm-.603 1.176L12.228 22.92c-.063.108-.228.064-.228-.061V12.34a.59.59 0 00-.295-.51l-9.11-5.26c-.107-.062-.063-.228.062-.228h18.55c.264 0 .428.286.296.514z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 -1.6 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M12 0l12 20.785H0L12 0z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.89 5.57 0 14.002l2.521 4.4h5.05l4.396-7.718 4.512 7.709 4.996.037L24 14.057l-4.857-8.452-5.073-.015-2.076 3.598L9.94 5.57Zm.837.729h3.787l1.845 3.252H7.572Zm9.189.021 3.803.012 4.228 7.355-3.736-.027zm-9.82.346L6.94 9.914l-4.209 7.389-1.892-3.3Zm9.187.014 4.297 7.343-1.892 3.282-4.3-7.344zm-6.713 3.6h3.79l-4.212 7.394H3.361Zm11.64 4.109 3.74.027-1.893 3.281-3.74-.027z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M5 0h5v24H5V0zM14 0h5v24h-5V0z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M17.113 10.248H14.56l-2.553-3.616-7.963 11.27h2.558l5.405-7.654h2.552l-5.404 7.653h2.565l5.392-7.653L24 20 19.97 20v-2.091l-2.857-4.044-2.842 4.037V20H0L12.008 3l5.105 7.249z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M7.421.017c1.956-.137 3.68 1.224 3.932 3.103.24 1.784-.982 3.51-2.818 3.915-.46.102-.97.073-1.458.135a5.126 5.126 0 00-3.042 1.483l-.01.005-.01-.001-.007-.006-.003-.01a.03.03 0 01.005-.017.044.044 0 00.008-.025 485.376 485.376 0 01-.011-5.028C4.01 1.711 5.478.155 7.42.017z"/><path d="M7.627 15.562c-2.488-.02-4.271-2.47-3.405-4.761a3.665 3.665 0 013.052-2.336c.425-.045.936-.034 1.345-.109 2.104-.39 3.73-2 4.058-4.049.073-.454.034-.996.142-1.478.497-2.232 3.055-3.484 5.203-2.476 1.119.527 1.87 1.522 2.056 2.71.037.243.05.545.037.905-.243 6.468-5.768 11.647-12.488 11.592m3.135 1.03a.044.044 0 01-.024-.022v-.007l.002-.006c0-.003 0-.004.003-.005l.006-.003c2.553-.585 4.764-1.76 6.635-3.526.033-.031.064-.029.092.007.299.396.613.82.863 1.225a11.736 11.736 0 011.755 5.414c.027.391.036.693.026.907-.093 1.888-1.672 3.41-3.665 3.421-1.763.011-3.313-1.192-3.647-2.875-.08-.399-.056-.95-.122-1.371-.208-1.295-.841-2.344-1.899-3.144l-.025-.015zm-3.73 7.352c-1.498-.26-2.703-1.424-2.972-2.871a5.537 5.537 0 01-.055-.905V15.38c0-.016.005-.018.017-.008.979.87 2.009 1.402 3.353 1.49l.36.011c1.751.057 3.234 1.204 3.576 2.87.506 2.464-1.724 4.645-4.28 4.2z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M.38 0a.268.268 0 0 0-.256.332l2.894 11.716a.268.268 0 0 0 .01.04l2.89 11.708a.268.268 0 0 0 .447.128L23.802 7.15a.268.268 0 0 0-.112-.45l-5.784-1.667a.268.268 0 0 0-.123-.035L6.38 1.715a.268.268 0 0 0-.144-.04L.456.01A.268.268 0 0 0 .38 0zm.374.654L5.71 2.08 1.99 5.664zM6.61 2.34l4.864 1.4-3.65 3.515zm-.522.12l1.217 4.926-4.877-1.4zm6.28 1.538l4.878 1.404-3.662 3.53zm-.52.13l1.208 4.9-4.853-1.392zm6.3 1.534l4.947 1.424-3.715 3.574zm-.524.12l1.215 4.926-4.876-1.398zm-15.432.696l4.964 1.424-3.726 3.586zM8.047 8.15l4.877 1.4-3.66 3.527zm-.518.137l1.236 5.017-4.963-1.432zm6.274 1.535l4.965 1.425-3.73 3.586zm-.52.127l1.235 5.012-4.958-1.43zm-9.63 2.438l4.873 1.406-3.656 3.523zm5.854 1.687l4.863 1.403-3.648 3.51zm-.54.04l1.214 4.927-4.875-1.4zm-3.896 4.02l5.037 1.442-3.782 3.638z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.489 10.164c-.565.548-.885 1.172-.885 1.835 0 2.167 3.415 3.921 7.631 3.921 2.339 0 4.437-.484 5.837-1.335-1.533 1.426-4.265 2.43-7.385 2.43C3.89 17.015 0 14.769 0 11.999s3.89-5.014 8.689-5.014c3.131.002 5.872 1.009 7.398 2.444-1.399-.856-3.504-1.351-5.852-1.351-2.506 0-4.73.621-6.121 1.579l.785 3.395.971-3.481h.737l.971 3.481.805-3.481h.805L7.953 14.11h-.717l-.991-3.566L5.24 14.11h-.714zm19.839 3.48h-.162v.424h-.142v-.424h-.164v-.122h.468zm.064-.122h.209l.095.364.096-.364H24v.546h-.133v-.415h-.002l-.113.415h-.109l-.115-.415h-.003v.415h-.133zm-5.699.515c-.2.084-.399.126-.601.126-.319 0-.608-.055-.863-.166q-.3825-.1665-.645-.459c-.175-.195-.311-.424-.404-.688-.093-.263-.14-.547-.14-.851 0-.313.047-.601.14-.869.093-.269.226-.502.402-.699.175-.2.39-.355.645-.468s.541-.171.863-.171c.215 0 .421.034.621.098.199.064.381.16.543.284s.295.279.399.463.169.395.193.632h-.874c-.055-.233-.159-.408-.315-.525-.155-.118-.343-.176-.567-.176-.207 0-.382.04-.526.12s-.262.187-.35.322a1.41 1.41 0 0 0-.196.459c-.039.171-.062.348-.062.532 0 .175.02.346.062.512.04.167.107.315.196.448.088.133.206.24.35.32s.319.119.526.119c.303 0 .539-.077.705-.23s.262-.375.29-.668h-.922v-.689h1.75v2.255h-.584l-.093-.472c-.162.21-.344.357-.543.441m2.708-4.14v3.395h2.033v.774h-2.949V9.897zm-9.204 1.585c.109.151.191.337.251.557.053.21.08.452.08.716v.047H9.372c.011.41.164.876.807.876.45 0 .703-.344.719-.537l.002-.042h.592l-.007.051c-.008.075-.051.222-.135.377-.049.086-.104.166-.166.239a1.3 1.3 0 0 1-.248.218c-.071.046-.158.1-.287.139-.148.047-.326.069-.543.069-.415 0-.763-.151-1.007-.434a1.43 1.43 0 0 1-.266-.482c-.06-.182-.091-.386-.091-.601 0-.485.12-.896.348-1.186.125-.158.278-.28.457-.362.191-.086.41-.131.654-.131.218 0 .413.043.581.127.165.082.304.202.415.359m-1.064.047c-.402 0-.741.357-.765.785h1.543c-.046-.528-.302-.785-.778-.785m4.373.388c.058.182.086.381.084.588 0 .19-.022.385-.064.563-.049.206-.122.39-.22.545-.11.178-.252.318-.419.415-.186.109-.408.164-.654.164-.228 0-.426-.057-.585-.173a.89.89 0 0 1-.198-.193v.282h-.561V9.983h.59v1.393c.093-.111.202-.2.324-.262.146-.078.313-.118.497-.12.199 0 .383.04.547.118.158.075.295.184.408.324.109.135.193.297.251.481m-.53.67c0-.2-.013-.459-.111-.672-.12-.26-.335-.384-.654-.384-.3 0-.506.135-.628.417-.084.195-.126.452-.126.785 0 .696.412.942.765.942.244 0 .435-.102.565-.303.125-.191.189-.462.189-.785"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.51 13.214c.046-.8.438-1.506 1.03-2.006a3.424 3.424 0 0 1 2.212-.79c.85 0 1.631.3 2.211.79.592.5.983 1.206 1.028 2.005.045.823-.285 1.586-.865 2.153a3.389 3.389 0 0 1-2.374.938 3.393 3.393 0 0 1-2.376-.938c-.58-.567-.91-1.33-.865-2.152M7.35 14.831c.006.314.106.922.256 1.398a7.372 7.372 0 0 0 1.593 2.757 8.227 8.227 0 0 0 2.787 2.001 8.947 8.947 0 0 0 3.66.76 8.964 8.964 0 0 0 3.657-.772 8.285 8.285 0 0 0 2.785-2.01 7.428 7.428 0 0 0 1.592-2.762 6.964 6.964 0 0 0 .25-3.074 7.123 7.123 0 0 0-1.016-2.779 7.764 7.764 0 0 0-1.852-2.043h.002L13.566 2.55l-.02-.015c-.492-.378-1.319-.376-1.86.002-.547.382-.609 1.015-.123 1.415l-.001.001 3.126 2.543-9.53.01h-.013c-.788.001-1.545.518-1.695 1.172-.154.665.38 1.217 1.2 1.22V8.9l4.83-.01-8.62 6.617-.034.025c-.813.622-1.075 1.658-.563 2.313.52.667 1.625.668 2.447.004L7.414 14s-.069.52-.063.831zm12.09 1.741c-.97.988-2.326 1.548-3.795 1.55-1.47.004-2.827-.552-3.797-1.538a4.51 4.51 0 0 1-1.036-1.622 4.282 4.282 0 0 1 .282-3.519 4.702 4.702 0 0 1 1.153-1.371c.942-.768 2.141-1.183 3.396-1.185 1.256-.002 2.455.41 3.398 1.175.48.391.87.854 1.152 1.367a4.28 4.28 0 0 1 .522 1.706 4.236 4.236 0 0 1-.239 1.811 4.54 4.54 0 0 1-1.035 1.626"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path clip-rule="evenodd" d="M6.082 8.241C4.83 7.441 4 6.057 4 4.483 4 2.007 6.05 0 8.578 0h7.844C18.95 0 21 2.007 21 4.483c0 1.574-.829 2.959-2.082 3.758C20.17 9.041 21 10.426 21 12c0 2.476-2.05 4.483-4.578 4.483h-.084A4.615 4.615 0 0113.24 15.3v4.176C13.24 21.98 11.145 24 8.599 24 6.076 24 4 21.998 4 19.517c0-1.574.829-2.959 2.082-3.758C4.829 14.959 4 13.574 4 12c0-1.574.829-2.959 2.082-3.759zM13.24 12c0 1.676 1.387 3.034 3.098 3.034h.084c1.711 0 3.099-1.358 3.099-3.034 0-1.676-1.388-3.034-3.1-3.034h-.083c-1.71 0-3.098 1.358-3.098 3.034zm-1.48-3.034H8.578C6.867 8.966 5.48 10.324 5.48 12c0 1.672 1.382 3.029 3.089 3.034H11.76V8.966zm-3.182 7.517h-.01c-1.707.005-3.089 1.362-3.089 3.034 0 1.67 1.403 3.034 3.12 3.034 1.74 0 3.161-1.381 3.161-3.075v-2.993H8.578zm3.182-8.966H8.578c-1.711 0-3.099-1.358-3.099-3.034 0-1.676 1.388-3.034 3.1-3.034h3.181v6.068zm4.662 0H13.24V1.45h3.182c1.711 0 3.099 1.358 3.099 3.034 0 1.676-1.388 3.034-3.1 3.034z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M.643 1.475c0 .814.668 1.475 1.49 1.475H14.49c1.408 0 2.568.43 3.48 1.29.91.861 1.366 1.967 1.366 3.32 0 1.25-.456 2.274-1.367 3.072-.911.78-2.07 1.168-3.479 1.168H9.12c-.824 0-1.491.66-1.491 1.475 0 .815.667 1.475 1.491 1.475h5.93l5.342 8.482c.332.512.797.768 1.398.768.663 0 1.129-.256 1.398-.768.269-.533.217-1.096-.155-1.69l-4.753-7.56c1.284-.574 2.299-1.414 3.044-2.52.746-1.127 1.119-2.427 1.119-3.902 0-1.496-.342-2.807-1.026-3.934-.662-1.127-1.594-2.008-2.795-2.643C17.42.327 16.044 0 14.49 0H2.134C1.311 0 .643.66.643 1.475Z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.056 23.238a.57.57 0 0 1-1.02-.355v-5.202c0-.63-.512-1.143-1.144-1.143H5.148a.57.57 0 0 1-.464-.903l3.777-5.29c.54-.753 0-1.804-.93-1.804H.57a.574.574 0 0 1-.543-.746.6.6 0 0 1 .08-.157L5.008.78a.57.57 0 0 1 .467-.24h14.589a.57.57 0 0 1 .466.903l-3.778 5.29c-.54.755 0 1.806.93 1.806h5.745c.238 0 .424.138.513.322a.56.56 0 0 1-.063.603z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.001,4.8c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 C13.666,10.618,15.027,12,18.001,12c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C16.337,6.182,14.976,4.8,12.001,4.8z M6.001,12c-3.2,0-5.2,1.6-6,4.8c1.2-1.6,2.6-2.2,4.2-1.8c0.913,0.228,1.565,0.89,2.288,1.624 c1.177,1.194,2.538,2.576,5.512,2.576c3.2,0,5.2-1.6,6-4.8c-1.2,1.6-2.6,2.2-4.2,1.8c-0.913-0.228-1.565-0.89-2.288-1.624 C10.337,13.382,8.976,12,6.001,12z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M16.493 17.4c.135-.52.08-.983-.161-1.338-.215-.328-.592-.519-1.05-.519l-8.663-.109a.148.148 0 01-.135-.082c-.027-.054-.027-.109-.027-.163.027-.082.108-.164.189-.164l8.744-.11c1.05-.054 2.153-.9 2.556-1.937l.511-1.31c.027-.055.027-.11.027-.164C17.92 8.91 15.66 7 12.942 7c-2.503 0-4.628 1.638-5.381 3.903a2.432 2.432 0 00-1.803-.491c-1.21.109-2.153 1.092-2.287 2.32-.027.328 0 .628.054.9C1.56 13.688 0 15.326 0 17.319c0 .19.027.355.027.545 0 .082.08.137.161.137h15.983c.08 0 .188-.055.215-.164l.107-.437"/><path d="M19.238 11.75h-.242c-.054 0-.108.054-.135.109l-.35 1.2c-.134.52-.08.983.162 1.338.215.328.592.518 1.05.518l1.855.11c.054 0 .108.027.135.082.027.054.027.109.027.163-.027.082-.108.164-.188.164l-1.91.11c-1.05.054-2.153.9-2.557 1.937l-.134.355c-.027.055.026.137.107.137h6.592c.081 0 .162-.055.162-.137.107-.41.188-.846.188-1.31-.027-2.62-2.153-4.777-4.762-4.777"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.004 15.492v2.504L0 11.992l1.258-1.249Zm2.504 2.504H6.004L12.008 24l1.253-1.253zm14.24-4.747L24 11.997 12.003 0 10.75 1.251 15.491 6h-2.865L9.317 2.692 8.065 3.944l2.06 2.06H8.691v9.31H18v-1.432l2.06 2.06 1.252-1.252-3.312-3.32V8.506ZM6.63 5.372 5.38 6.625l1.342 1.343 1.251-1.253Zm10.655 10.655-1.247 1.251 1.342 1.343 1.253-1.251zM3.944 8.059 2.692 9.31l3.312 3.314v-2.506zm9.936 9.937h-2.504l3.314 3.312 1.25-1.252z"/></svg>',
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
    svg: '<svg class="ab-tool-mark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="M12 0c6.63 0 12 5.276 12 11.79-.001 5.067-3.29 9.567-8.175 11.187-.6.118-.825-.25-.825-.56 0-.398.015-1.665.015-3.242 0-1.105-.375-1.813-.81-2.181 2.67-.295 5.475-1.297 5.475-5.822 0-1.297-.465-2.344-1.23-3.169.12-.295.54-1.503-.12-3.125 0 0-1.005-.324-3.3 1.209a11.32 11.32 0 00-3-.398c-1.02 0-2.04.133-3 .398-2.295-1.518-3.3-1.209-3.3-1.209-.66 1.622-.24 2.83-.12 3.125-.765.825-1.23 1.887-1.23 3.169 0 4.51 2.79 5.527 5.46 5.822-.345.294-.66.81-.765 1.577-.69.31-2.415.81-3.495-.973-.225-.354-.9-1.223-1.845-1.209-1.005.015-.405.56.015.781.51.28 1.095 1.327 1.23 1.666.24.663 1.02 1.93 4.035 1.385 0 .988.015 1.916.015 2.196 0 .31-.225.664-.825.56C3.303 21.374-.003 16.867 0 11.791 0 5.276 5.37 0 12 0z"/></svg>',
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
