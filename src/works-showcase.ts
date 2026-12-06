import imgRelay from './assets/images/work_agent_relay_1796398185341.jpg';
import imgSpatial from './assets/images/work_spatial_saas_1796398187797.jpg';
import imgKinetic from './assets/images/work_kinetic_ui_1796398188042.jpg';
import imgGlyph from './assets/images/work_glyph_optical_1796398187317.jpg';
import imgFieldH3 from './assets/images/work_field_h3_1796398189271.jpg';
import { playDetentClick } from './lab-audio';

declare global {
  interface Window {
    FO9C?: {
      setHeaderDock?: (
        docked: boolean | null,
        opts?: { keepLinks?: boolean; immediate?: boolean }
      ) => void;
    };
  }
}

type WorksSchemeId = 'filmstrip' | 'curtains' | 'swiss-grid' | 'chapters';
type ProductCategory = 'all' | 'agent' | 'saas' | 'engine' | 'system' | 'hardware';

interface SchemeMeta {
  id: WorksSchemeId;
  num: string;
  label: string;
  en: string;
}

interface CasePlate {
  fig: string;
  title: string;
  caption: string;
}

interface WorkItem {
  id: string;
  num: string;
  slug: string;
  title: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  year: string;
  role: string;
  status: string;
  metric: string;
  stack: string;
  heroImage: string;
  secondaryImage: string;
  summary: string;
  narrative: string[];
  palette: [string, string, string];
  blueprintTitle: string;
  blueprintSvg: string;
  plates: [CasePlate, CasePlate, CasePlate];
  highlights: Array<{ label: string; value: string }>;
}

const SCHEMES: SchemeMeta[] = [
  { id: 'filmstrip', num: '01', label: '宽银幕胶片序列', en: 'Kinetic Filmstrip' },
  { id: 'curtains', num: '02', label: '建筑百叶展幕', en: 'Monolith Curtains' },
  { id: 'swiss-grid', num: '03', label: '瑞士模数矩阵', en: 'Swiss Specimen Grid' },
  { id: 'chapters', num: '04', label: '全幅建筑双页册', en: 'Editorial Chapters' },
];

const CATEGORIES: Array<{ id: ProductCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'agent', label: 'AI Agent' },
  { id: 'saas', label: 'Spatial SaaS' },
  { id: 'engine', label: '3D / Engine' },
  { id: 'system', label: 'System & Optics' },
  { id: 'hardware', label: 'Hardware OS' },
];

const WORKS: WorkItem[] = [
  {
    id: 'relay-agent',
    num: '01',
    slug: 'relay-agent-studio',
    title: 'Relay Agent Studio',
    subtitle: '多智能体拓扑编排与毫秒级断点回放工作台',
    category: 'agent',
    categoryLabel: 'AI Agent',
    year: '2026',
    role: 'Product Design & Architecture',
    status: 'Independent Product',
    metric: '3.2× Debug Speed',
    stack: 'TypeScript · Streaming DAG · SSE · WebGL Canvas',
    heroImage: imgRelay,
    secondaryImage: imgSpatial,
    summary:
      '把黑盒式的多 Agent 异步调用重构为清晰可见的信号拓扑图。每一个 Prompt、工具调用与异常重试都成为画布上可暂停、可热重载的物理节点。',
    narrative: [
      '当多个 Agent 并行调用工具与流式输出时，线性日志几乎无法定位上下文污染或超时瓶颈。在 [[1:暗室主画布]] 中，系统以高克制的纯黑压低界面噪音，仅在活跃推理路径点亮信号绿，让复杂编排一眼可读。',
      '底层引入自动分层 [[2:DAG 拓扑与断点快照]]，将每个节点的输入契约、Token 流向与耗时直接映射为信号脉冲，支持从任意中间节点分叉重放，免去整条链路重跑的成本。',
      '在高并发 SSE 推流状态下，[[3:零重排性能指标]] 将单帧布局开销压至 1.8ms 以内，单节点热重载降至毫秒级；配合 [[4:空间协同延展画面]]，让整套编排母机具备跨视图的视觉一致性。',
    ],
    palette: ['#000000', '#FFFFFF', '#22C55E'],
    blueprintTitle: 'Multi-Agent DAG Signal Topology',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#050505"/>
        <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
          <path d="M0 70H560M0 140H560M0 210H560M112 0V280M224 0V280M336 0V280M448 0V280"/>
        </g>
        <path d="M126 140 C175 140, 175 78, 224 78" stroke="#22C55E" stroke-width="1.8"/>
        <path d="M126 140 C175 140, 175 202, 224 202" stroke="rgba(255,255,255,0.42)" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path d="M336 78 C382 78, 382 140, 424 140" stroke="#22C55E" stroke-width="1.8"/>
        <path d="M336 202 C382 202, 382 140, 424 140" stroke="rgba(255,255,255,0.42)" stroke-width="1.4"/>
        <rect x="28" y="114" width="98" height="52" fill="#0D0D0D" stroke="rgba(255,255,255,0.24)"/>
        <text x="42" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="9">01 · TRIGGER</text>
        <text x="42" y="153" fill="#FFFFFF" font-family="Inter" font-size="11">Intent Router</text>
        <rect x="224" y="52" width="112" height="52" fill="#0D0D0D" stroke="#22C55E"/>
        <text x="238" y="74" fill="#22C55E" font-family="JetBrains Mono" font-size="9">02A · PLANNER</text>
        <text x="238" y="91" fill="#FFFFFF" font-family="Inter" font-size="11">Tool Synthesis</text>
        <rect x="224" y="176" width="112" height="52" fill="#0D0D0D" stroke="rgba(255,255,255,0.22)"/>
        <text x="238" y="198" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono" font-size="9">02B · CRITIC</text>
        <text x="238" y="215" fill="#FFFFFF" font-family="Inter" font-size="11">Schema Verify</text>
        <rect x="424" y="114" width="108" height="52" fill="#0D0D0D" stroke="rgba(255,255,255,0.34)"/>
        <text x="438" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="9">03 · COMMIT</text>
        <text x="438" y="153" fill="#FFFFFF" font-family="Inter" font-size="11">Stream Output</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · STUDIO HERO',
        title: '暗室主画布与信号路由视觉语言',
        caption: '以纯黑基底压低界面噪音，仅在活跃 Agent 推理路径点亮信号绿，让复杂编排一眼可读。',
      },
      {
        fig: 'FIG 02 · ARCHITECTURE & CLOSE-UP',
        title: '有向无环图契约与断点快照机制',
        caption: '左侧展示节点级微交互细节，右侧对应底层三段式 DAG 路由与 Schema 校验流。',
      },
      {
        fig: 'FIG 03 · DESIGN SYSTEM SPEC',
        title: '信息密度与零重排性能约束',
        caption: '在高并发 SSE 推流状态下保持 60fps 视口平移，单帧布局开销控制在 1.8ms 以内。',
      },
    ],
    highlights: [
      { label: '调试效率提升', value: '3.2×' },
      { label: '最大并发节点', value: '1,200+' },
      { label: '帧率预算', value: '60 FPS' },
    ],
  },
  {
    id: 'canvas-spatial-saas',
    num: '02',
    slug: 'canvasos-spatial-ai',
    title: 'CanvasOS · Spatial AI',
    subtitle: '超越垂直聊天框的无限画布 AI 协同工作台',
    category: 'saas',
    categoryLabel: 'Spatial SaaS',
    year: '2026',
    role: 'Founder · Design & Engineering',
    status: 'Live Beta SaaS',
    metric: '1,000+ Nodes @ 60fps',
    stack: 'TypeScript · Quadtree Viewport · CRDT · Canvas2D',
    heroImage: imgSpatial,
    secondaryImage: imgRelay,
    summary:
      '思考从来不是单线程的。CanvasOS 将文档、参考图、代码片段与多模型分支摆放在同一张二维工作台纸面上，用空间距离代替冗长对话历史。',
    narrative: [
      '传统 Chat UI 把创意探索锁死在单列瀑布流里，横向对比方案或同时引用多份上下文时体验极度割裂。[[1:二维空间画布]] 以建筑草图纸面为隐喻，用高反差框体锚定当前聚焦的推理节点。',
      '为了支撑超大画布的跟手体验，引擎采用 [[2:四叉树视口裁剪]] 与 CRDT 增量同步，仅渲染视口相交节点，框选任意卡片集群即可直接发起空间上下文推理。',
      '实测在千级节点并发下依然稳定维持 60fps 阻尼拖拽（见 [[3:核心性能标本]]），将多分支探索周期压缩 58%，并能平滑衔接 [[4:多 Agent 执行视图]]。',
    ],
    palette: ['#FFFFFF', '#000000', '#22C55E'],
    blueprintTitle: 'Spatial Context Clustering & Quadtree Culling',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#FFFFFF"/>
        <g stroke="rgba(0,0,0,0.07)" stroke-width="1">
          <path d="M0 56H560M0 112H560M0 168H560M0 224H560M112 0V280M224 0V280M336 0V280M448 0V280"/>
        </g>
        <rect x="64" y="42" width="432" height="196" stroke="#16A34A" stroke-width="1.4" stroke-dasharray="6 4" fill="rgba(22,163,74,0.03)"/>
        <text x="78" y="62" fill="#16A34A" font-family="JetBrains Mono" font-size="10">ACTIVE VIEWPORT QUAD · 14 VISIBLE / 1,040 TOTAL</text>
        <rect x="92" y="84" width="124" height="62" fill="#FFFFFF" stroke="rgba(0,0,0,0.22)"/>
        <text x="104" y="108" fill="#666666" font-family="JetBrains Mono" font-size="9">SOURCE BRIEF</text>
        <text x="104" y="128" fill="#000000" font-family="Inter" font-size="11.5" font-weight="600">Product Spec v3</text>
        <rect x="256" y="84" width="198" height="128" fill="#000000"/>
        <text x="272" y="108" fill="#22C55E" font-family="JetBrains Mono" font-size="9">SYNTHESIS CLUSTER</text>
        <text x="272" y="130" fill="#FFFFFF" font-family="Inter" font-size="12" font-weight="600">3 Parallel Architecture Branches</text>
        <line x1="272" y1="148" x2="436" y2="148" stroke="rgba(255,255,255,0.16)"/>
        <text x="272" y="170" fill="rgba(255,255,255,0.72)" font-family="JetBrains Mono" font-size="10">Branch A · Latency 42ms</text>
        <text x="272" y="190" fill="rgba(255,255,255,0.72)" font-family="JetBrains Mono" font-size="10">Branch B · Cost -34%</text>
        <path d="M216 115 H256" stroke="#16A34A" stroke-width="1.6"/>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · PRODUCT STAGING',
        title: '二维空间画布与景深层次',
        caption: '纯白纸面承载长时阅读，把当前聚焦的 AI 推理卡片以高反差纯黑框体锚定视觉中心。',
      },
      {
        fig: 'FIG 02 · SPATIAL ENGINE',
        title: '四叉树视口裁剪与框选推理协议',
        caption: '只渲染当前视口相交的节点，确保超大画布下缩放、惯性平移与多人协同时刻跟手。',
      },
      {
        fig: 'FIG 03 · INTERACTION GRAMMAR',
        title: '从对话流到二维空间关系',
        caption: '用连线与区域分组取代重复粘贴 Prompt，让研究笔记自然长成可交付的产品方案书。',
      },
    ],
    highlights: [
      { label: '方案探索提速', value: '-58%' },
      { label: '协同同步延迟', value: '< 18ms' },
      { label: '画布节点容量', value: '1,000+' },
    ],
  },
  {
    id: 'oasis-frontier',
    num: '03',
    slug: 'oasis-northern-frontier',
    title: 'OASIS: Northern Frontier',
    subtitle: '2.7MB 实时 120fps 粗野主义极寒建筑 WebGL 世界',
    category: 'engine',
    categoryLabel: '3D / Engine',
    year: '2026',
    role: 'Worldbuilding · Shaders · 3D Pipeline',
    status: 'Flagship WebGL World',
    metric: '2.7 MB · 120 FPS',
    stack: 'Blender · Three.js · Draco/KTX2 · Custom GLSL Fog',
    heroImage: '/assets/oasis.jpg',
    secondaryImage: '/assets/creation-hands.jpg',
    summary:
      '证明浏览器三维体验不必在「电影级大气氛围」与「秒开体积预算」之间二选一。整座冰原粗野主义建筑群与单 Pass 体积雾被压进 2.7MB。',
    narrative: [
      '高精度网页 3D 场景动辄数十兆且帧率波动剧烈。在 [[1:极寒野兽派主视觉]] 中，巨构混凝土体量与低饱和冷雾形成强烈尺度反差，进入首屏瞬间即可建立空间沉浸感。',
      '工程上通过 [[2:离线烘焙与单 Pass 体积雾管线]]，将全局光照离线编码为 KTX2 贴图，配合 Draco 几何压缩与自定义深度视差着色器，把运行时算力全部留给空气感与帧率。',
      '整套资产最终收束在 2.7MB 以内并在桌面端稳锁 120fps（详看 [[3:交付预算图版]]），并通过 ACES 色调映射在 [[4:暗部光影延展]] 中保留克制的电影级黑位层次。',
    ],
    palette: ['#000000', '#EAEAEA', '#22C55E'],
    blueprintTitle: '2.7 MB Asset Delivery & Single-Pass Fog Pipeline',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#050505"/>
        <text x="32" y="42" fill="#22C55E" font-family="JetBrains Mono" font-size="10">DELIVERY BUDGET BREAKDOWN · TOTAL 2.70 MB</text>
        <rect x="32" y="64" width="496" height="28" fill="#141414"/>
        <rect x="32" y="64" width="210" height="28" fill="#FFFFFF"/>
        <rect x="246" y="64" width="168" height="28" fill="#4A4A4A"/>
        <rect x="418" y="64" width="110" height="28" fill="#22C55E"/>
        <text x="42" y="82" fill="#000000" font-family="JetBrains Mono" font-size="10" font-weight="600">KTX2 GI LIGHTMAPS 1.15 MB</text>
        <text x="256" y="82" fill="#FFFFFF" font-family="JetBrains Mono" font-size="10">DRACO MESH 0.92 MB</text>
        <text x="426" y="82" fill="#000000" font-family="JetBrains Mono" font-size="10" font-weight="600">GLSL 0.63 MB</text>
        <g transform="translate(32,128)">
          <rect width="154" height="114" fill="#0C0C0C" stroke="rgba(255,255,255,0.14)"/>
          <text x="14" y="26" fill="rgba(255,255,255,0.5)" font-family="JetBrains Mono" font-size="9">PASS 01</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">Baked GI Mesh</text>
          <text x="14" y="74" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">Zero dynamic shadow</text>
          <text x="14" y="92" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">draw calls at runtime</text>
        </g>
        <g transform="translate(203,128)">
          <rect width="154" height="114" fill="#0C0C0C" stroke="#22C55E"/>
          <text x="14" y="26" fill="#22C55E" font-family="JetBrains Mono" font-size="9">PASS 02</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">Depth Volume Fog</text>
          <text x="14" y="74" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">Single fragment pass</text>
          <text x="14" y="92" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">with pointer parallax</text>
        </g>
        <g transform="translate(374,128)">
          <rect width="154" height="114" fill="#0C0C0C" stroke="rgba(255,255,255,0.14)"/>
          <text x="14" y="26" fill="rgba(255,255,255,0.5)" font-family="JetBrains Mono" font-size="9">OUTPUT</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">120 FPS Target</text>
          <text x="14" y="74" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">ACES Filmic Tone</text>
          <text x="14" y="92" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">2.4ms GPU frame</text>
        </g>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · WORLD KEYFRAME',
        title: '极寒野兽派建筑与大气景深氛围',
        caption: '巨构混凝土体量与低饱和冷雾形成强烈尺度反差，让观者进入页面瞬间产生空间沉浸感。',
      },
      {
        fig: 'FIG 02 · PIPELINE TELEMETRY',
        title: '离线烘焙 + 轻量化着色器工程拆解',
        caption: '把 80% 的真实光影提前编码进贴图，把宝贵的运行时算力全部留给空气感与交互帧率。',
      },
      {
        fig: 'FIG 03 · MATERIAL & LIGHTING',
        title: 'ACES 电影色调映射与暗部层次控制',
        caption: '精准约束暗部黑位与高光滚落，避免常见 WebGL 场景发灰或塑料感过曝。',
      },
    ],
    highlights: [
      { label: '整套场景体积', value: '2.7 MB' },
      { label: '实测渲染帧率', value: '120 FPS' },
      { label: '首屏可交互', value: '< 1.1s' },
    ],
  },
  {
    id: 'chronos-kinetic',
    num: '04',
    slug: 'chronos-kinetic-ui',
    title: 'Chronos Kinetic UI',
    subtitle: '临界阻尼弹簧与零跳变打断的物理动效组件库',
    category: 'system',
    categoryLabel: 'Design System',
    year: '2025',
    role: 'Design Systems & Motion Engine',
    status: 'Open-Spec Architecture',
    metric: '< 0.4ms Jitter',
    stack: 'Spring Physics · Jerk-Limited Solver · TypeScript',
    heroImage: imgKinetic,
    secondaryImage: imgFieldH3,
    summary:
      '一套为「高精度生产力工具」打造的微交互内核。用统一的二阶弹簧求解器接管所有抽屉、悬浮导航、折叠面板与拖拽回弹，彻底消除打断瞬间的速度跳变。',
    narrative: [
      '固定时长贝塞尔曲线在连续快速点击时容易出现生硬折返与失重感。[[1:物理阻尼视觉样本]] 将交互参数当作精密机械公差来调校，为专业软件建立扎实可预期的触觉反馈。',
      '核心基于标量驱动的 [[2:临界阻尼弹簧求解器]]（ζ ≈ 0.88），在任意中断瞬间承接既有速度矢量，并严格约束仅操作 GPU 合成层属性。',
      '整套内核仅 3.8KB，连续打断测试下帧时间抖动低于 0.4ms（见 [[3:核心公差指标]]），已落地于全站锁步导航与 [[4:硬件实体交互界面]] 之中。',
    ],
    palette: ['#000000', '#EFEFEF', '#22C55E'],
    blueprintTitle: 'Critically Damped Spring vs Linear Easing Response',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#050505"/>
        <g stroke="rgba(255,255,255,0.08)" stroke-width="1">
          <line x1="48" y1="224" x2="520" y2="224"/>
          <line x1="48" y1="56" x2="48" y2="224"/>
          <line x1="48" y1="112" x2="520" y2="112" stroke-dasharray="4 4"/>
        </g>
        <path d="M48 224 C120 224, 150 72, 224 112 C280 142, 320 104, 390 112 L520 112" stroke="#FFFFFF" stroke-width="2.2"/>
        <path d="M48 224 L250 112 L520 112" stroke="rgba(255,255,255,0.28)" stroke-width="1.2" stroke-dasharray="5 5"/>
        <line x1="224" y1="42" x2="224" y2="236" stroke="#22C55E" stroke-width="1.5"/>
        <circle cx="224" cy="112" r="5" fill="#22C55E"/>
        <text x="236" y="64" fill="#22C55E" font-family="JetBrains Mono" font-size="10">INTERRUPT POINT · VELOCITY PRESERVED</text>
        <text x="60" y="42" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono" font-size="10">STIFFNESS k=240 · DAMPING c=28 · MASS m=1.0</text>
        <text x="410" y="246" fill="rgba(255,255,255,0.5)" font-family="JetBrains Mono" font-size="10">SETTLE &lt; 320ms</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · MOTION SPECIMEN',
        title: '物理阻尼曲线与金属蚀刻视觉隐喻',
        caption: '把动效参数当成精密机械公差来调校，视觉上保持克制而可验证的工程美感。',
      },
      {
        fig: 'FIG 02 · SOLVER CURVE',
        title: '任意时刻打断的速度连续性保障',
        caption: '实线展示临界阻尼弹簧在中断瞬间承接既有速度矢量，彻底告别生硬归零回弹。',
      },
      {
        fig: 'FIG 03 · COMPONENT TOKENS',
        title: '跨组件统一的触觉节奏家族',
        caption: '仅用 3 组弹簧预设（Snappy / Gentle / Heavy）覆盖全站 100% 交互场景，零样式臃肿。',
      },
    ],
    highlights: [
      { label: '帧时间抖动', value: '< 0.4ms' },
      { label: '核心体积', value: '3.8 KB' },
      { label: '合成层达标率', value: '100%' },
    ],
  },
  {
    id: 'glyph-optical',
    num: '05',
    slug: 'glyph-optical-kernel',
    title: 'Glyph Optical Kernel',
    subtitle: '实时亮度转字符语法与光学折射渲染引擎',
    category: 'system',
    categoryLabel: 'Optical Kernel',
    year: '2026',
    role: 'Shader Author & Creative Coding',
    status: 'Interactive Engine',
    metric: 'Single-Pass Sobel',
    stack: 'WebGL2 · GLSL · Sobel Edge Kernel · Domain-Warped FBM',
    heroImage: imgGlyph,
    secondaryImage: '/assets/oasis.jpg',
    summary:
      '将代码字符本身变成直接承载光影、法线与景深的光学介质。结合 Sobel 边缘梯度检测与柱面玻璃透镜折射，让文字矩阵具备银盐暗房般的雕刻层次。',
    narrative: [
      '常规 ASCII 与半调滤镜在动态边缘极易闪烁撕裂，也缺少真实玻璃镜片的局部折射畸变。[[1:圆柱玻璃透镜实验]] 让字符密度与银盐网点在暗房光学秩序下重新生长。',
      '在单帧片元管线中，[[2:Sobel 梯度边缘锁定]] 联合采样亮度场与域扭曲 FBM 微点，让高反差轮廓自动切换为信号绿语法边界，同时消除平滑区域的字符噪点。',
      '这套 [[3:单 Pass 着色器规范]] 不仅可作为独立创意工具运行，也直接驱动了本站跨区块流体边界与 [[4:三维世界暗部视觉融合]]。',
    ],
    palette: ['#000000', '#FFFFFF', '#22C55E'],
    blueprintTitle: 'Luminance -> Sobel Gradient -> Glyph Density Mapping',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#050505"/>
        <circle cx="280" cy="140" r="88" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
        <circle cx="280" cy="140" r="56" stroke="#22C55E" stroke-width="1.4" stroke-dasharray="4 4"/>
        <line x1="164" y1="140" x2="396" y2="140" stroke="#22C55E" stroke-width="1"/>
        <line x1="280" y1="34" x2="280" y2="246" stroke="#22C55E" stroke-width="1"/>
        <text x="36" y="44" fill="#FFFFFF" font-family="JetBrains Mono" font-size="10">CHARSET RAMP: [ · : + f o 9 c █ ]</text>
        <text x="36" y="252" fill="rgba(255,255,255,0.58)" font-family="JetBrains Mono" font-size="10">SOBEL THRESHOLD &gt; 0.34 → EMERALD EDGE LOCK</text>
        <text x="412" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="10">IOR 1.52</text>
        <text x="412" y="154" fill="rgba(255,255,255,0.62)" font-family="JetBrains Mono" font-size="10">OPTICAL LOUPE</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · OPTICAL REFRACTION',
        title: '圆柱玻璃透镜下的字符与银盐网点',
        caption: '以实体暗房光学镜片为灵感，探索字符密度与物理折射叠加时的超现实质感。',
      },
      {
        fig: 'FIG 02 · KERNEL ARCHITECTURE',
        title: 'Sobel 梯度边缘锁定与折射率模型',
        caption: '高梯度轮廓自动路由至高亮语法通道，消除大面积平滑区域的字符噪点。',
      },
      {
        fig: 'FIG 03 · LIVE DEPLOYMENT',
        title: '从独立着色器实验到全站视觉语言',
        caption: '同一内核既能作为独立创意工具，也无缝融入首页与 Works 页面的暗室边界过渡。',
      },
    ],
    highlights: [
      { label: '着色管线', value: 'Single Pass' },
      { label: '边缘锁定', value: 'Sobel 3×3' },
      { label: '字形阶梯', value: '8 Levels' },
    ],
  },
  {
    id: 'field-h3-os',
    num: '06',
    slug: 'field-h3-pocket-synth-os',
    title: 'Field-H3 Pocket Synth OS',
    subtitle: '工业掌机三维原型与单色 OLED 仪器操作系统',
    category: 'hardware',
    categoryLabel: 'Hardware OS',
    year: '2026',
    role: 'Industrial 3D · Embedded UI · Web Audio',
    status: 'Hardware Prototype & Web 3D',
    metric: '250+ Instanced Parts',
    stack: 'Three.js PBR · GTAO · Procedural Normal Maps · Web Audio',
    heroImage: imgFieldH3,
    secondaryImage: imgKinetic,
    summary:
      '如果由软件工程师从零定义一台随身采样合成器，它该是什么手感？从 CNC 倒角机身、滚花金属旋钮到单色波形 OLED 与棘轮声学反馈，全部在浏览器内高保真还原。',
    narrative: [
      '网页端展示工业硬件往往像塑料低模，缺乏微倒角高光与真实接缝阴影。在 [[1:实体材质静物画幅]] 中，阳极氧化铝壳与多孔洞石台面构成克制的触觉对照。',
      '从 [[2:CNC 公差与单色 OLED 架构]] 出发，旋钮物理阻尼与屏幕波形缩放形成 1:1 因果映射；同时自研暗室柔光箱 HDR、程序化法线贴图与 Web Audio 棘轮声学反馈。',
      '全套超过 250 个实例化微零件无需加载外部重型模型（见 [[3:硬件渲染指标]]），并共享与 [[4:物理动效内核]] 同源的阻尼手感逻辑。',
    ],
    palette: ['#000000', '#EAEAEA', '#22C55E'],
    blueprintTitle: 'CNC Enclosure Tolerances & OLED Interface Stack',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#050505"/>
        <rect x="130" y="34" width="300" height="212" rx="18" stroke="rgba(255,255,255,0.62)" stroke-width="1.6"/>
        <rect x="164" y="64" width="232" height="84" fill="#000000" stroke="rgba(255,255,255,0.22)"/>
        <path d="M180 106 L196 92 L210 120 L226 78 L244 130 L262 84 L280 126 L298 76 L316 122 L334 94 L350 112 L380 106" stroke="#22C55E" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="204" cy="194" r="22" stroke="#FFFFFF" stroke-width="1.4"/>
        <circle cx="280" cy="194" r="22" stroke="#FFFFFF" stroke-width="1.4"/>
        <circle cx="356" cy="194" r="22" stroke="#FFFFFF" stroke-width="1.4"/>
        <line x1="204" y1="194" x2="215" y2="177" stroke="#22C55E" stroke-width="1.8"/>
        <line x1="280" y1="194" x2="280" y2="172" stroke="#22C55E" stroke-width="1.8"/>
        <line x1="356" y1="194" x2="342" y2="180" stroke="#22C55E" stroke-width="1.8"/>
        <text x="24" y="54" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono" font-size="9.5">CHAMFER R=3.2mm</text>
        <text x="24" y="72" fill="#22C55E" font-family="JetBrains Mono" font-size="9.5">ANODIZED 6061-AL</text>
        <text x="448" y="108" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono" font-size="9.5">OLED 256×128</text>
        <text x="448" y="198" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono" font-size="9.5">3× KNURLED</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · INDUSTRIAL STAGING',
        title: '阳极氧化机身与洞石台面的材质对话',
        caption: '冷峻的深灰 CNC 铝壳置于温暖多孔石材之上，用极简三旋钮与单色波形屏建立强记忆点。',
      },
      {
        fig: 'FIG 02 · MECHANICAL ELEVATION',
        title: '公差标注、微倒角结构与单色 UI 规范',
        caption: '软硬件同步设计：旋钮物理阻尼与屏幕波形缩放反馈形成 1:1 因果映射。',
      },
      {
        fig: 'FIG 03 · WEBGL TWIN',
        title: '纯浏览器 PBR 实时数字孪生',
        caption: '可前往 Lab 页面亲自 360° 旋转检视完整三视图与实时三维硬件模型。',
      },
    ],
    highlights: [
      { label: '实例化微零件', value: '250+' },
      { label: '物理材质通道', value: 'PBR + AO' },
      { label: '声学反馈', value: 'Web Audio' },
    ],
  },
];

const HASH_CASE_MAP: Record<string, string> = {
  '#case-01': 'oasis-frontier',
  '#case-02': 'canvas-spatial-saas',
  '#case-03': 'glyph-optical',
  '#case-04': 'chronos-kinetic',
  '#case-06': 'relay-agent',
};

function filterWorks(cat: ProductCategory): WorkItem[] {
  return cat === 'all' ? WORKS : WORKS.filter((w) => w.category === cat);
}

function formatInlinePlateRefs(text: string): string {
  return text.replace(/\[\[(\d):([^\]]+)\]\]/g, (_, idx: string, label: string) => {
    const plateNum = String(idx).padStart(2, '0');
    const activeCls = idx === '1' ? ' is-active' : '';
    return `<button type="button" class="ws-inline-jump${activeCls}" data-jump="ws-plate-${idx}"><span>${label}</span><sup class="ws-mono">${plateNum}</sup></button>`;
  });
}

function renderFilterNav(activeCat: ProductCategory, light = false): string {
  const cls = light ? 'wk-filter-btn is-light' : 'wk-filter-btn';
  return `
    <nav class="wk-filter-nav" role="tablist" aria-label="Filter works by discipline">
      ${CATEGORIES.map((c) => {
        const count = String(filterWorks(c.id).length).padStart(2, '0');
        const act = c.id === activeCat ? ' is-active' : '';
        return `
          <button type="button" role="tab" aria-selected="${c.id === activeCat ? 'true' : 'false'}" class="${cls}${act}" data-ws-cat="${c.id}">
            <span>${c.label}</span>
            <sup class="ws-mono">${count}</sup>
          </button>
        `;
      }).join('')}
    </nav>
  `;
}

// =========================================================================
// SHARED CASE STUDY DETAIL VIEW (APPROVED LEFT DOSSIER + TIGHT SHARP RIGHT GALLERY)
// =========================================================================
function renderCaseStudyView(
  stage: HTMLElement,
  item: WorkItem,
  onBack: () => void,
  onSelectProject: (id: string) => void
): () => void {
  const currentIdx = WORKS.findIndex((w) => w.id === item.id);
  const recommendedWorks: WorkItem[] = [];
  for (let offset = 1; offset <= 3; offset += 1) {
    const candidate = WORKS[(currentIdx + offset) % WORKS.length];
    if (candidate && candidate.id !== item.id) {
      recommendedWorks.push(candidate);
    }
  }

  const narrativeHtml = item.narrative
    .map((para) => `<p class="ws-case-prose">${formatInlinePlateRefs(para)}</p>`)
    .join('');

  stage.innerHTML = `
    <div class="ws-case">
      <div class="ws-case-shell">
        <aside class="ws-case-left" aria-label="Project overview and specifications">
          <div class="ws-case-sticky">
            <div class="ws-case-left-top">
              <div class="ws-case-backrow">
                <button type="button" class="ws-back-link" id="ws-case-back">← 返回作品目录</button>
                <span class="ws-mono ws-muted-d">${item.num} / 0${WORKS.length}</span>
              </div>

              <div class="ws-case-heading">
                <div class="ws-case-meta-line ws-mono">
                  <span>${item.categoryLabel}</span>
                  <span>·</span>
                  <span>${item.year}</span>
                </div>
                <h1 class="ws-case-title">${item.title}</h1>
                <p class="ws-case-lead">${item.subtitle}</p>
              </div>

              <div class="ws-case-narrative">
                ${narrativeHtml}
              </div>
            </div>
          </div>
        </aside>

        <div class="ws-case-right">
          <figure class="ws-plate" id="ws-plate-1">
            <div class="ws-plate-img-frame">
              <img src="${item.heroImage}" alt="${item.title} studio hero showcase" />
            </div>
          </figure>

          <section class="ws-plate" id="ws-plate-2">
            <div class="ws-pair-grid">
              <div class="ws-macro-frame">
                <img src="${item.heroImage}" alt="${item.title} macro detail view" class="ws-macro-zoom" />
              </div>
              <div class="ws-blueprint-frame">
                <div class="ws-bp-head ws-mono">
                  <span>ARCHITECTURE</span>
                  <span>${item.blueprintTitle}</span>
                </div>
                ${item.blueprintSvg}
              </div>
            </div>
          </section>

          <section class="ws-plate" id="ws-plate-3">
            <div class="ws-paper-plate">
              <div class="ws-paper-plate-head ws-mono">
                <span>SPECIMEN · ${item.num}</span>
                <span>${item.categoryLabel} · ${item.year}</span>
              </div>
              <div class="ws-paper-metrics">
                ${item.highlights
                  .map(
                    (h) => `
                  <div class="ws-paper-metric">
                    <span class="ws-mono">${h.label}</span>
                    <strong class="ws-mono">${h.value}</strong>
                  </div>
                `
                  )
                  .join('')}
              </div>
              <div class="ws-paper-plate-foot">
                <div class="ws-paper-swatches">
                  ${item.palette
                    .map(
                      (hex) => `
                    <div class="ws-paper-swatch">
                      <span class="ws-swatch-chip" style="background:${hex}"></span>
                      <span class="ws-mono">${hex}</span>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </section>

          <figure class="ws-plate" id="ws-plate-4">
            <div class="ws-plate-img-frame">
              <img src="${item.secondaryImage}" alt="${item.title} companion studio visual" />
            </div>
          </figure>

          <section class="ws-more-section" aria-label="More projects">
            <div class="ws-more-head">
              <span class="ws-mono ws-muted-d">MORE PROJECTS</span>
              <span class="ws-mono ws-more-sub">更多推荐作品</span>
            </div>
            <div class="ws-more-grid">
              ${recommendedWorks
                .map(
                  (w) => `
                <button type="button" class="ws-more-item" data-open-work="${w.id}">
                  <div class="ws-more-thumb">
                    <img src="${w.heroImage}" alt="${w.title}" loading="lazy" />
                  </div>
                  <div class="ws-more-meta">
                    <div class="ws-more-top ws-mono">
                      <span>${w.num}</span>
                      <span>${w.categoryLabel}</span>
                      <span>${w.year}</span>
                    </div>
                    <h3>${w.title}</h3>
                  </div>
                </button>
              `
                )
                .join('')}
            </div>
          </section>
        </div>
      </div>
    </div>
  `;

  window.scrollTo({ top: 0, behavior: 'smooth' });

  const cleanups: Array<() => void> = [];
  const backBtn = stage.querySelector<HTMLButtonElement>('#ws-case-back');
  if (backBtn) {
    const fn = () => {
      playDetentClick(0.92);
      onBack();
    };
    backBtn.addEventListener('click', fn);
    cleanups.push(() => backBtn.removeEventListener('click', fn));
  }

  stage.querySelectorAll<HTMLElement>('[data-open-work]').forEach((btn) => {
    const fn = () => {
      const targetId = btn.dataset.openWork;
      if (!targetId) return;
      playDetentClick(1.08);
      onSelectProject(targetId);
    };
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  const jumpBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-jump]'));
  jumpBtns.forEach((btn) => {
    const fn = () => {
      const target = document.getElementById(btn.dataset.jump || '');
      if (target) {
        playDetentClick(1.12);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  const plates = ['ws-plate-1', 'ws-plate-2', 'ws-plate-3', 'ws-plate-4']
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => Boolean(el));

  let io: IntersectionObserver | null = null;
  if ('IntersectionObserver' in window && plates.length > 0) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            jumpBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.jump === id));
          }
        });
      },
      { rootMargin: '-20% 0px -58% 0px', threshold: 0.05 }
    );
    plates.forEach((p) => io?.observe(p));
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onBack();
  };
  window.addEventListener('keydown', onKey);
  cleanups.push(() => window.removeEventListener('keydown', onKey));

  return () => {
    io?.disconnect();
    cleanups.forEach((fn) => fn());
  };
}

// =========================================================================
// SCHEME 01 — KINETIC HORIZONTAL FILMSTRIP (70mm Architectural Aperture Rail)
// Mathematical uniform horizon + C2-damped drag/wheel + optical image parallax
// =========================================================================
function renderFilmstripScheme(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);
  const first = list[0] || WORKS[0];

  stage.innerHTML = `
    <section class="wk-film">
      <div class="wk-wrap">
        <header class="wk-folio-head">
          <div class="wk-folio-left">
            <span class="ws-mono wk-folio-kicker">ARCHIVE 2024 — 2026</span>
            <h1 class="wk-folio-title">Selected Works</h1>
          </div>
          <div class="wk-folio-right">
            ${renderFilterNav(activeCat, false)}
          </div>
        </header>
      </div>

      <!-- Synchronized Architectural Aperture Stage -->
      <div class="wk-film-stage" id="wk-film-stage">
        <div class="wk-film-track" id="wk-film-track">
          ${list
            .map(
              (w, idx) => `
            <article class="wk-film-slide${idx === 0 ? ' is-center' : ''}" data-slide-idx="${idx}" data-open-work="${w.id}" tabindex="0" role="button" aria-label="Open ${w.title}">
              <div class="wk-film-top ws-mono">
                <span>PLATE ${w.num}</span>
                <span>${w.categoryLabel} · ${w.year}</span>
              </div>
              <div class="wk-film-aperture">
                <img src="${w.heroImage}" alt="${w.title}" draggable="false" />
                <div class="wk-film-shutter-cta ws-mono">VIEW CASE STUDY ↗</div>
              </div>
              <div class="wk-film-bottom">
                <div class="wk-film-title-row">
                  <h2>${w.title}</h2>
                  <span class="ws-mono wk-film-metric">${w.metric}</span>
                </div>
                <p>${w.subtitle}</p>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- Precision Vernier Scrubbing Ruler & Controls -->
      <div class="wk-wrap">
        <div class="wk-vernier-bar">
          <div class="wk-vernier-active">
            <span class="ws-mono wk-vernier-count" id="wk-film-counter">${first.num} / ${String(list.length).padStart(2, '0')}</span>
            <span class="wk-vernier-name" id="wk-film-active-name">${first.title}</span>
          </div>

          <div class="wk-vernier-ticks" id="wk-film-ticks" role="tablist" aria-label="Jump to work slide">
            ${list
              .map(
                (w, i) => `
              <button type="button" class="wk-vernier-tick${i === 0 ? ' is-active' : ''}" data-tick-idx="${i}" aria-label="Focus ${w.title}">
                <span class="ws-mono">${w.num}</span>
                <i aria-hidden="true"></i>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="wk-vernier-nav">
            <button type="button" class="wk-step-btn ws-mono" id="wk-film-prev" aria-label="Previous work">←</button>
            <button type="button" class="wk-step-btn ws-mono" id="wk-film-next" aria-label="Next work">→</button>
          </div>
        </div>
      </div>
    </section>
  `;

  const cleanups: Array<() => void> = [];
  const baseCleanup = bindFilterEvents(stage, onFilter);
  cleanups.push(baseCleanup);

  const stageEl = stage.querySelector<HTMLElement>('#wk-film-stage');
  const trackEl = stage.querySelector<HTMLElement>('#wk-film-track');
  const slides = Array.from(stage.querySelectorAll<HTMLElement>('.wk-film-slide'));
  const imgs = slides.map((s) => s.querySelector<HTMLImageElement>('img'));
  const ticks = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-tick-idx]'));
  const counterEl = stage.querySelector<HTMLElement>('#wk-film-counter');
  const nameEl = stage.querySelector<HTMLElement>('#wk-film-active-name');
  const prevBtn = stage.querySelector<HTMLButtonElement>('#wk-film-prev');
  const nextBtn = stage.querySelector<HTMLButtonElement>('#wk-film-next');

  if (!stageEl || !trackEl || slides.length === 0) {
    return () => cleanups.forEach((f) => f());
  }

  let currentX = 0;
  let targetX = 0;
  let velocity = 0;
  let activeIndex = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartTarget = 0;
  let dragDistance = 0;
  let rafId = 0;
  let lastT = performance.now();

  const getSlideMetrics = () => {
    const sw = slides[0]?.offsetWidth || 680;
    const style = window.getComputedStyle(trackEl);
    const gap = parseFloat(style.columnGap || style.gap || '36') || 36;
    const step = sw + gap;
    const maxScroll = Math.max(0, (slides.length - 1) * step);
    return { sw, gap, step, maxScroll };
  };

  const snapToIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, idx));
    const { step } = getSlideMetrics();
    targetX = clamped * step;
    activeIndex = clamped;
    playDetentClick(1.02 + clamped * 0.015);
  };

  const syncActiveUI = (idx: number) => {
    const item = list[idx] || list[0];
    if (!item) return;
    if (counterEl) {
      counterEl.textContent = `${item.num} / ${String(list.length).padStart(2, '0')}`;
    }
    if (nameEl) {
      nameEl.textContent = item.title;
    }
    slides.forEach((s, i) => s.classList.toggle('is-center', i === idx));
    ticks.forEach((t, i) => t.classList.toggle('is-active', i === idx));
  };

  // Drag scrubbing with click threshold
  const onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartTarget = targetX;
    dragDistance = 0;
    stageEl.classList.add('is-dragging');
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    dragDistance = Math.max(dragDistance, Math.abs(dx));
    const { maxScroll } = getSlideMetrics();
    targetX = Math.max(-48, Math.min(maxScroll + 48, dragStartTarget - dx * 1.15));
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    stageEl.classList.remove('is-dragging');
    const { step, maxScroll } = getSlideMetrics();
    const clamped = Math.max(0, Math.min(maxScroll, targetX));
    const nearest = Math.round(clamped / Math.max(1, step));
    targetX = nearest * step;
  };

  const onWheel = (e: WheelEvent) => {
    const { maxScroll } = getSlideMetrics();
    if (maxScroll <= 1) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    // Allow normal vertical page escape when at either boundary
    if ((targetX <= 1 && delta < 0) || (targetX >= maxScroll - 1 && delta > 0)) {
      return;
    }
    e.preventDefault();
    targetX = Math.max(0, Math.min(maxScroll, targetX + delta * 1.1));
  };

  stageEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  stageEl.addEventListener('wheel', onWheel, { passive: false });
  cleanups.push(() => {
    stageEl.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    stageEl.removeEventListener('wheel', onWheel);
  });

  slides.forEach((slide, idx) => {
    const onClick = () => {
      if (dragDistance > 10) return;
      if (idx !== activeIndex && slides.length > 1) {
        snapToIndex(idx);
        return;
      }
      const id = slide.dataset.openWork;
      if (id) {
        playDetentClick(1.12);
        onOpen(id);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const id = slide.dataset.openWork;
        if (id) onOpen(id);
      }
    };
    slide.addEventListener('click', onClick);
    slide.addEventListener('keydown', onKey);
    cleanups.push(() => {
      slide.removeEventListener('click', onClick);
      slide.removeEventListener('keydown', onKey);
    });
  });

  ticks.forEach((tick) => {
    const fn = () => snapToIndex(Number(tick.dataset.tickIdx) || 0);
    tick.addEventListener('click', fn);
    cleanups.push(() => tick.removeEventListener('click', fn));
  });

  const onPrev = () => snapToIndex(activeIndex - 1);
  const onNext = () => snapToIndex(activeIndex + 1);
  prevBtn?.addEventListener('click', onPrev);
  nextBtn?.addEventListener('click', onNext);
  cleanups.push(() => {
    prevBtn?.removeEventListener('click', onPrev);
    nextBtn?.removeEventListener('click', onNext);
  });

  const onKeyNav = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') snapToIndex(activeIndex + 1);
    else if (e.key === 'ArrowLeft') snapToIndex(activeIndex - 1);
  };
  window.addEventListener('keydown', onKeyNav);
  cleanups.push(() => window.removeEventListener('keydown', onKeyNav));

  const tick = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - lastT) * 0.001));
    lastT = now;

    // Critically damped C2 spring
    const omega = 10.5;
    const force = (targetX - currentX) * omega * omega - 2 * 0.96 * omega * velocity;
    velocity += force * dt;
    currentX += velocity * dt;

    const { step } = getSlideMetrics();
    const nearest = Math.max(0, Math.min(slides.length - 1, Math.round(currentX / Math.max(1, step))));
    if (nearest !== activeIndex) {
      activeIndex = nearest;
      syncActiveUI(activeIndex);
    }

    // Center active slide smoothly along viewport horizon
    const stageW = stageEl.clientWidth || 1200;
    const slideW = slides[0]?.offsetWidth || 680;
    const leftPad = Math.max(24, (stageW - slideW) * 0.5);
    const tx = leftPad - currentX;
    trackEl.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;

    // Subtle velocity-coupled internal image parallax (70mm film aperture shift)
    const clampedVel = Math.max(-1400, Math.min(1400, velocity));
    slides.forEach((_, i) => {
      const img = imgs[i];
      if (!img) return;
      const slideCenterOffset = (i * step - currentX) / Math.max(1, step);
      const shiftPct = Math.max(-7, Math.min(7, slideCenterOffset * 5.2 + clampedVel * 0.003));
      img.style.transform = `scale(1.09) translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
    });

    rafId = requestAnimationFrame(tick);
  };

  syncActiveUI(0);
  rafId = requestAnimationFrame(tick);
  cleanups.push(() => cancelAnimationFrame(rafId));

  return () => cleanups.forEach((f) => f());
}

// =========================================================================
// SCHEME 02 — ARCHITECTURAL MONOLITH CURTAINS (Equal Vertical Bays)
// Ironclad full-height vertical rhythm; hovering smoothly opens the architectural bay
// =========================================================================
function renderCurtainsScheme(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);

  stage.innerHTML = `
    <section class="wk-curtains">
      <div class="wk-wrap">
        <header class="wk-folio-head">
          <div class="wk-folio-left">
            <span class="ws-mono wk-folio-kicker">ARCHIVE 2024 — 2026</span>
            <h1 class="wk-folio-title">Selected Works</h1>
          </div>
          <div class="wk-folio-right">
            ${renderFilterNav(activeCat, false)}
          </div>
        </header>
      </div>

      <div class="wk-curtain-wall" id="wk-curtain-wall">
        ${list
          .map(
            (w, idx) => `
          <article class="wk-bay${idx === 0 ? ' is-open' : ''}" data-bay-idx="${idx}" data-open-work="${w.id}" tabindex="0" role="button" aria-label="${w.title}">
            <div class="wk-bay-media">
              <img src="${w.heroImage}" alt="${w.title}" loading="lazy" />
              <div class="wk-bay-scrim"></div>
            </div>

            <!-- Collapsed Vertical Spine -->
            <div class="wk-bay-spine">
              <span class="ws-mono wk-spine-num">${w.num}</span>
              <span class="wk-spine-title">${w.title}</span>
              <span class="ws-mono wk-spine-year">${w.year}</span>
            </div>

            <!-- Expanded Exhibition Plinth -->
            <div class="wk-bay-content">
              <div class="wk-bay-top ws-mono">
                <span>${w.num} / ${String(list.length).padStart(2, '0')}</span>
                <span>${w.categoryLabel} · ${w.year}</span>
              </div>
              <div class="wk-bay-bottom">
                <div class="ws-mono wk-bay-metric">${w.metric} · ${w.role}</div>
                <h2>${w.title}</h2>
                <p>${w.subtitle}</p>
                <span class="ws-mono wk-bay-cta">OPEN CASE STUDY ↗</span>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  const cleanups: Array<() => void> = [];
  cleanups.push(bindFilterEvents(stage, onFilter));

  const bays = Array.from(stage.querySelectorAll<HTMLElement>('.wk-bay'));
  let activeBay = 0;

  const setOpenBay = (idx: number) => {
    if (idx === activeBay) return;
    activeBay = idx;
    bays.forEach((b, i) => b.classList.toggle('is-open', i === idx));
  };

  bays.forEach((bay, idx) => {
    const onEnter = () => setOpenBay(idx);
    const onClick = () => {
      if (idx !== activeBay && window.innerWidth > 900) {
        playDetentClick(1.03);
        setOpenBay(idx);
        return;
      }
      const id = bay.dataset.openWork;
      if (id) {
        playDetentClick(1.12);
        onOpen(id);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const id = bay.dataset.openWork;
        if (id) onOpen(id);
      }
    };
    bay.addEventListener('mouseenter', onEnter);
    bay.addEventListener('focus', onEnter);
    bay.addEventListener('click', onClick);
    bay.addEventListener('keydown', onKey);
    cleanups.push(() => {
      bay.removeEventListener('mouseenter', onEnter);
      bay.removeEventListener('focus', onEnter);
      bay.removeEventListener('click', onClick);
      bay.removeEventListener('keydown', onKey);
    });
  });

  const onKeyNav = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') setOpenBay((activeBay + 1) % bays.length);
    else if (e.key === 'ArrowLeft') setOpenBay((activeBay - 1 + bays.length) % bays.length);
  };
  window.addEventListener('keydown', onKeyNav);
  cleanups.push(() => window.removeEventListener('keydown', onKeyNav));

  return () => cleanups.forEach((f) => f());
}

// =========================================================================
// SCHEME 03 — SWISS MODULAR SPECIMEN MATRIX (Pure White #FFFFFF)
// Razor 1px collapsed grid, identical cell math, monochrome-to-color optical focus
// =========================================================================
function renderSwissGridScheme(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);

  stage.innerHTML = `
    <section class="wk-swiss">
      <div class="wk-wrap">
        <header class="wk-folio-head is-light">
          <div class="wk-folio-left">
            <span class="ws-mono wk-folio-kicker">SWISS ARCHIVE · 2024 — 2026</span>
            <h1 class="wk-folio-title">Selected Works</h1>
          </div>
          <div class="wk-folio-right">
            ${renderFilterNav(activeCat, true)}
          </div>
        </header>

        <div class="wk-swiss-grid" id="wk-swiss-grid">
          ${list
            .map(
              (w) => `
            <article class="wk-specimen" data-open-work="${w.id}" tabindex="0" role="button" aria-label="Open ${w.title}">
              <div class="wk-spec-head ws-mono">
                <span>${w.num}</span>
                <span>${w.categoryLabel} · ${w.year}</span>
              </div>

              <div class="wk-spec-plate">
                <img src="${w.heroImage}" alt="${w.title}" loading="lazy" />
                <span class="wk-spec-coord ws-mono" aria-hidden="true">0.00 / 0.00</span>
              </div>

              <div class="wk-spec-body">
                <div class="wk-spec-title-row">
                  <h2>${w.title}</h2>
                  <span class="ws-mono wk-spec-arrow">↗</span>
                </div>
                <p>${w.subtitle}</p>
              </div>

              <div class="wk-spec-foot ws-mono">
                <span>${w.metric}</span>
                <span>CASE STUDY</span>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  const cleanups: Array<() => void> = [];
  cleanups.push(bindFilterEvents(stage, onFilter));
  cleanups.push(bindOpenEvents(stage, onOpen));

  const grid = stage.querySelector<HTMLElement>('#wk-swiss-grid');
  const cards = Array.from(stage.querySelectorAll<HTMLElement>('.wk-specimen'));

  cards.forEach((card) => {
    const plate = card.querySelector<HTMLElement>('.wk-spec-plate');
    const coord = card.querySelector<HTMLElement>('.wk-spec-coord');

    const onEnter = () => {
      grid?.classList.add('has-hover');
      card.classList.add('is-hovered');
    };
    const onLeave = () => {
      card.classList.remove('is-hovered');
      if (!cards.some((c) => c.classList.contains('is-hovered'))) {
        grid?.classList.remove('has-hover');
      }
    };
    const onMove = (e: MouseEvent) => {
      if (!plate || !coord) return;
      const r = plate.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / Math.max(1, r.height)));
      coord.textContent = `X ${nx.toFixed(2)} · Y ${ny.toFixed(2)}`;
    };

    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);
    plate?.addEventListener('mousemove', onMove);
    cleanups.push(() => {
      card.removeEventListener('mouseenter', onEnter);
      card.removeEventListener('mouseleave', onLeave);
      plate?.removeEventListener('mousemove', onMove);
    });
  });

  return () => cleanups.forEach((f) => f());
}

// =========================================================================
// SCHEME 04 — FULL-BLEED ARCHITECTURAL CHAPTERS (Pure Black #000000)
// Strict 12-column horizontal monograph bands + dual-plate hover shutter crossfade
// =========================================================================
function renderChaptersScheme(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);

  stage.innerHTML = `
    <section class="wk-chapters">
      <div class="wk-wrap">
        <header class="wk-folio-head">
          <div class="wk-folio-left">
            <span class="ws-mono wk-folio-kicker">MONOGRAPH EDITION · 2024 — 2026</span>
            <h1 class="wk-folio-title">Selected Works</h1>
          </div>
          <div class="wk-folio-right">
            ${renderFilterNav(activeCat, false)}
          </div>
        </header>

        <div class="wk-chapter-list">
          ${list
            .map(
              (w) => `
            <article class="wk-chapter" data-open-work="${w.id}" tabindex="0" role="button" aria-label="Open ${w.title}">
              <div class="wk-chapter-col-info">
                <div class="wk-chapter-top">
                  <span class="ws-mono wk-chapter-num">${w.num}</span>
                  <div class="wk-chapter-meta ws-mono">
                    <span>${w.categoryLabel}</span>
                    <span>/</span>
                    <span>${w.year}</span>
                  </div>
                </div>

                <div class="wk-chapter-mid">
                  <h2>${w.title}</h2>
                  <p class="wk-chapter-sub">${w.subtitle}</p>
                  <p class="wk-chapter-sum">${w.summary}</p>
                </div>

                <div class="wk-chapter-specs">
                  <div class="wk-spec-line">
                    <span class="ws-mono">METRIC</span>
                    <span class="ws-mono">${w.metric}</span>
                  </div>
                  <div class="wk-spec-line">
                    <span class="ws-mono">STACK</span>
                    <span class="ws-mono">${w.stack}</span>
                  </div>
                  <div class="wk-chapter-cta ws-mono">
                    <span>OPEN CASE STUDY</span>
                    <span>↗</span>
                  </div>
                </div>
              </div>

              <div class="wk-chapter-col-media">
                <div class="wk-chapter-frame">
                  <img class="wk-ch-img-primary" src="${w.heroImage}" alt="${w.title}" loading="lazy" />
                  <img class="wk-ch-img-secondary" src="${w.secondaryImage}" alt="${w.title} secondary view" loading="lazy" />
                  <div class="wk-chapter-shutter ws-mono">
                    <span class="wk-shutter-a">PLATE 01 · PRIMARY</span>
                    <span class="wk-shutter-b">PLATE 02 · COMPANION</span>
                  </div>
                </div>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  const cleanups: Array<() => void> = [];
  cleanups.push(bindFilterEvents(stage, onFilter));
  cleanups.push(bindOpenEvents(stage, onOpen));
  return () => cleanups.forEach((f) => f());
}

function bindFilterEvents(stage: HTMLElement, onFilter: (cat: ProductCategory) => void): () => void {
  const cleanups: Array<() => void> = [];
  stage.querySelectorAll<HTMLButtonElement>('[data-ws-cat]').forEach((btn) => {
    const fn = () => {
      const cat = (btn.dataset.wsCat || 'all') as ProductCategory;
      playDetentClick(1.04);
      onFilter(cat);
    };
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });
  return () => cleanups.forEach((f) => f());
}

function bindOpenEvents(stage: HTMLElement, onOpen: (id: string) => void): () => void {
  const cleanups: Array<() => void> = [];
  stage.querySelectorAll<HTMLElement>('[data-open-work]').forEach((el) => {
    const open = () => {
      const id = el.dataset.openWork;
      if (!id) return;
      playDetentClick(1.12);
      onOpen(id);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', onKey);
    cleanups.push(() => {
      el.removeEventListener('click', open);
      el.removeEventListener('keydown', onKey);
    });
  });
  return () => cleanups.forEach((f) => f());
}

// =========================================================================
// MAIN CONTROLLER
// =========================================================================
function initWorksShowcase(): void {
  const dock = document.getElementById('works-scheme-dock');
  const stage = document.getElementById('works-showcase-stage');
  if (!dock || !stage) return;

  dock.innerHTML = `
    <div class="wk-dock-shell" role="tablist" aria-label="Switch Works layout direction">
      ${SCHEMES.map(
        (s) => `
        <button type="button" role="tab" class="wk-dock-btn" data-ws-scheme="${s.id}" aria-selected="false">
          <span class="ws-mono wk-dock-num">${s.num}</span>
          <span class="wk-dock-label">${s.label}</span>
        </button>
      `
      ).join('')}
    </div>
  `;

  const dockBtns = Array.from(dock.querySelectorAll<HTMLButtonElement>('[data-ws-scheme]'));

  let activeScheme: WorksSchemeId = 'filmstrip';
  let activeCategory: ProductCategory = 'all';
  let activeCaseId: string | null = null;
  let activeCleanup: (() => void) | null = null;
  let isInitialBoot = true;

  const syncHeaderDock = (docked: boolean | null) => {
    window.FO9C?.setHeaderDock?.(docked, {
      keepLinks: true,
      immediate: isInitialBoot,
    });
  };

  const syncUrl = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('scheme', activeScheme);
      if (activeCaseId) url.searchParams.set('case', activeCaseId);
      else url.searchParams.delete('case');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore sandbox history limits
    }
  };

  const render = () => {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    dockBtns.forEach((btn) => {
      const isCur = btn.dataset.wsScheme === activeScheme;
      btn.classList.toggle('is-active', isCur);
      btn.setAttribute('aria-selected', isCur ? 'true' : 'false');
    });

    // Case study detail view
    if (activeCaseId) {
      const found = WORKS.find((w) => w.id === activeCaseId);
      if (found) {
        syncHeaderDock(true);
        dock.style.display = 'none';
        document.body.dataset.worksSurface = 'black';
        activeCleanup = renderCaseStudyView(
          stage,
          found,
          () => {
            activeCaseId = null;
            render();
          },
          (nextId) => {
            activeCaseId = nextId;
            render();
          }
        );
        syncUrl();
        isInitialBoot = false;
        return;
      }
      activeCaseId = null;
    }

    syncHeaderDock(null);
    dock.style.display = '';
    document.body.dataset.worksSurface = activeScheme === 'swiss-grid' ? 'white' : 'black';

    const handleFilter = (cat: ProductCategory) => {
      activeCategory = cat;
      render();
    };
    const handleOpen = (id: string) => {
      activeCaseId = id;
      render();
    };

    if (activeScheme === 'filmstrip') {
      activeCleanup = renderFilmstripScheme(stage, activeCategory, handleFilter, handleOpen);
    } else if (activeScheme === 'curtains') {
      activeCleanup = renderCurtainsScheme(stage, activeCategory, handleFilter, handleOpen);
    } else if (activeScheme === 'swiss-grid') {
      activeCleanup = renderSwissGridScheme(stage, activeCategory, handleFilter, handleOpen);
    } else {
      activeCleanup = renderChaptersScheme(stage, activeCategory, handleFilter, handleOpen);
    }

    syncUrl();
    isInitialBoot = false;
  };

  dockBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.wsScheme as WorksSchemeId;
      if (!next || next === activeScheme) return;
      playDetentClick(1.06);
      activeScheme = next;
      activeCaseId = null;
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      render();
    });
  });

  const params = new URLSearchParams(window.location.search);
  const qScheme = params.get('scheme') as WorksSchemeId | null;
  const qCase = params.get('case');
  if (qScheme && SCHEMES.some((s) => s.id === qScheme)) {
    activeScheme = qScheme;
  }
  if (qCase && WORKS.some((w) => w.id === qCase)) {
    activeCaseId = qCase;
  } else if (window.location.hash && HASH_CASE_MAP[window.location.hash]) {
    activeCaseId = HASH_CASE_MAP[window.location.hash];
  }

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWorksShowcase);
} else {
  initWorksShowcase();
}
