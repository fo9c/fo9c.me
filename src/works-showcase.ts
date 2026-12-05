import imgRelay from './assets/images/work_agent_relay_1796398185341.jpg';
import imgSpatial from './assets/images/work_spatial_saas_1796398187797.jpg';
import imgKinetic from './assets/images/work_kinetic_ui_1796398188042.jpg';
import imgGlyph from './assets/images/work_glyph_optical_1796398187317.jpg';
import imgFieldH3 from './assets/images/work_field_h3_1796398189271.jpg';
import { playDetentClick } from './lab-audio';

type WorksSchemeId = 'asymmetric' | 'monograph' | 'contact' | 'tracks' | 'original';
type ProductCategory = 'all' | 'agent' | 'saas' | 'engine' | 'system' | 'hardware';

interface SchemeMeta {
  id: WorksSchemeId;
  num: string;
  label: string;
  ref: string;
  pitch: string;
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
  track: 'ai' | 'graphics' | 'craft';
  year: string;
  role: string;
  status: string;
  metric: string;
  stack: string;
  heroImage: string;
  secondaryImage: string;
  aspect: 'wide' | 'square' | 'tall';
  spanClass: 'w-span-7' | 'w-span-5' | 'w-span-6' | 'w-span-12';
  summary: string;
  problem: string;
  approach: string;
  impact: string;
  palette: [string, string, string];
  blueprintTitle: string;
  blueprintSvg: string;
  plates: [CasePlate, CasePlate, CasePlate];
  highlights: Array<{ label: string; value: string }>;
}

const SCHEMES: SchemeMeta[] = [
  {
    id: 'asymmetric',
    num: '01',
    label: '暗室非对称画廊墙',
    ref: 'Basement Studio · Showcase Wall',
    pitch: '最接近 basement.studio/showcase 的黑灰非对称视觉照片墙，按产品类型筛选，点击直入「左说明 + 右精装视觉流」详情页。'
  },
  {
    id: 'monograph',
    num: '02',
    label: '暖纸策展画册墙',
    ref: 'Swiss Print Catalogue · Braun',
    pitch: '用 fo9c 暖纸色系承接大画幅产品摄影与图版编号，把 Agent / SaaS / 硬件作品当成工业设计年鉴来陈列。'
  },
  {
    id: 'contact',
    num: '03',
    label: '目录索引 × 实时画幅',
    ref: 'Editorial Index · Live Stage',
    pitch: '左侧高密度产品档案表，右侧固定大画幅暗室预览窗；悬停 5 秒扫完所有产品线，点击展开完整图文案例。'
  },
  {
    id: 'tracks',
    num: '04',
    label: '三条产品线策展货架',
    ref: 'Indie Builder Taxonomy',
    pitch: '直接按独立创造者的三条核心产品线（AI Agent 与 SaaS / 实时图形与系统 / 光学与硬件）分区策展，清晰传达你的能力版图。'
  },
  {
    id: 'original',
    num: '00',
    label: '原版 Works',
    ref: 'Current Works · Preserved',
    pitch: '完整保留你原有的 OASIS、Spatial AI、Glyph 实时交互演示与归档表页面。'
  }
];

const CATEGORIES: Array<{ id: ProductCategory; label: string }> = [
  { id: 'all', label: '全部产品' },
  { id: 'agent', label: 'AI Agent' },
  { id: 'saas', label: 'Spatial SaaS' },
  { id: 'engine', label: '3D / Engine' },
  { id: 'system', label: 'Design System' },
  { id: 'hardware', label: 'Hardware OS' }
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
    track: 'ai',
    year: '2026',
    role: 'Product Design & Architecture',
    status: 'Independent Product',
    metric: '3.2x Faster Debug',
    stack: 'TypeScript · Streaming DAG · SSE · WebGL Canvas',
    heroImage: imgRelay,
    secondaryImage: imgSpatial,
    aspect: 'wide',
    spanClass: 'w-span-7',
    summary:
      '把黑盒式的多 Agent 异步调用重构为清晰可见的信号拓扑图。每一个 Prompt、工具调用与异常重试都成为画布上可暂停、可热重载的物理节点。',
    problem:
      '当 4 个以上 Agent 并行调用工具与流式输出时，线性日志几乎无法定位上下文污染或超时瓶颈，团队往往只能整条链路重跑。',
    approach:
      '引入自动分层拓扑布局与时间轴快照，将每个节点的输入契约、Token 流向与耗时直接映射为信号线脉冲，支持从任意中间节点分叉重放。',
    impact:
      '单节点热重载调试降至毫秒级，复杂 Agent 工作流排查耗时缩短 68%，成为内部日常高频使用的编排母机。',
    palette: ['#0E1013', '#F3F1EC', '#22C55E'],
    blueprintTitle: 'Multi-Agent DAG Signal Topology',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#101215"/>
        <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
          <path d="M0 70H560M0 140H560M0 210H560M112 0V280M224 0V280M336 0V280M448 0V280"/>
        </g>
        <path d="M126 140 C175 140, 175 78, 224 78" stroke="#22C55E" stroke-width="1.8"/>
        <path d="M126 140 C175 140, 175 202, 224 202" stroke="rgba(243,241,236,0.45)" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path d="M336 78 C382 78, 382 140, 424 140" stroke="#22C55E" stroke-width="1.8"/>
        <path d="M336 202 C382 202, 382 140, 424 140" stroke="rgba(243,241,236,0.45)" stroke-width="1.4"/>
        <rect x="28" y="114" width="98" height="52" rx="4" fill="#181B20" stroke="rgba(255,255,255,0.24)"/>
        <text x="42" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="9">01 · TRIGGER</text>
        <text x="42" y="153" fill="#F4F2EE" font-family="Inter" font-size="11">Intent Router</text>
        <rect x="224" y="52" width="112" height="52" rx="4" fill="#181B20" stroke="#22C55E"/>
        <text x="238" y="74" fill="#22C55E" font-family="JetBrains Mono" font-size="9">02A · PLANNER</text>
        <text x="238" y="91" fill="#F4F2EE" font-family="Inter" font-size="11">Tool Synthesis</text>
        <rect x="224" y="176" width="112" height="52" rx="4" fill="#181B20" stroke="rgba(255,255,255,0.22)"/>
        <text x="238" y="198" fill="rgba(244,242,238,0.55)" font-family="JetBrains Mono" font-size="9">02B · CRITIC</text>
        <text x="238" y="215" fill="#F4F2EE" font-family="Inter" font-size="11">Schema Verify</text>
        <rect x="424" y="114" width="108" height="52" rx="4" fill="#181B20" stroke="rgba(255,255,255,0.34)"/>
        <text x="438" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="9">03 · COMMIT</text>
        <text x="438" y="153" fill="#F4F2EE" font-family="Inter" font-size="11">Stream Output</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · STUDIO HERO',
        title: '暗室主画布与信号路由视觉语言',
        caption: '以 92% 深炭灰压低界面噪音，仅在活跃 Agent 推理路径点亮信号绿，让复杂编排一眼可读。'
      },
      {
        fig: 'FIG 02 · ARCHITECTURE & CLOSE-UP',
        title: '有向无环图契约与断点快照机制',
        caption: '左侧展示节点级微交互细节，右侧对应底层三段式 DAG 路由与 Schema 校验流。'
      },
      {
        fig: 'FIG 03 · DESIGN SYSTEM SPEC',
        title: '信息密度与零重排性能约束',
        caption: '在高并发 SSE 推流状态下保持 60fps 视口平移，单帧布局开销控制在 1.8ms 以内。'
      }
    ],
    highlights: [
      { label: '调试效率提升', value: '3.2×' },
      { label: '最大并发节点', value: '1,200+' },
      { label: '帧率预算', value: '60 FPS' }
    ]
  },
  {
    id: 'canvas-spatial-saas',
    num: '02',
    slug: 'canvasos-spatial-ai',
    title: 'CanvasOS · Spatial AI',
    subtitle: '超越垂直聊天框的无限画布 AI 协同 SaaS',
    category: 'saas',
    categoryLabel: 'Spatial SaaS',
    track: 'ai',
    year: '2026',
    role: 'Founder · Design & Engineering',
    status: 'Live Beta SaaS',
    metric: '1,000+ Nodes @ 60fps',
    stack: 'TypeScript · Quadtree Viewport · CRDT · Canvas2D',
    heroImage: imgSpatial,
    secondaryImage: imgRelay,
    aspect: 'square',
    spanClass: 'w-span-5',
    summary:
      '思考从来不是单线程的。CanvasOS 将文档、参考图、代码片段与多模型分支摆放在同一张二维工作台纸面上，用空间距离代替冗长对话历史。',
    problem:
      '传统 Chat UI 把创意探索锁死在从上到下的单列瀑布流里，横向对比三个方案或同时引用五份上下文时体验极度割裂。',
    approach:
      '以瑞士建筑草图纸面为隐喻，用四叉树视口裁剪与 CRDT 增量同步驱动无限画布；框选任意卡片集群即可直接发起空间上下文推理。',
    impact:
      '在千级节点并发下维持 60fps 阻尼拖拽，将团队从灵感到可交付方案的多分支探索周期压缩 58%。',
    palette: ['#F3F1EC', '#16171A', '#16A34A'],
    blueprintTitle: 'Spatial Context Clustering & Quadtree Culling',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#F3F1EC"/>
        <g stroke="rgba(17,18,20,0.08)" stroke-width="1">
          <path d="M0 56H560M0 112H560M0 168H560M0 224H560M112 0V280M224 0V280M336 0V280M448 0V280"/>
        </g>
        <rect x="64" y="42" width="432" height="196" rx="6" stroke="#16A34A" stroke-width="1.4" stroke-dasharray="6 4" fill="rgba(22,163,74,0.04)"/>
        <text x="78" y="62" fill="#16A34A" font-family="JetBrains Mono" font-size="10">ACTIVE VIEWPORT QUAD · 14 VISIBLE / 1,040 TOTAL</text>
        <rect x="92" y="84" width="124" height="62" rx="4" fill="#FAF9F6" stroke="rgba(17,18,20,0.2)"/>
        <text x="104" y="108" fill="#62605A" font-family="JetBrains Mono" font-size="9">SOURCE BRIEF</text>
        <text x="104" y="128" fill="#111214" font-family="Inter" font-size="11.5" font-weight="600">Product Spec v3</text>
        <rect x="256" y="84" width="198" height="128" rx="4" fill="#16171A"/>
        <text x="272" y="108" fill="#22C55E" font-family="JetBrains Mono" font-size="9">SYNTHESIS CLUSTER</text>
        <text x="272" y="130" fill="#F4F2EE" font-family="Inter" font-size="12" font-weight="600">3 Parallel Architecture Branches</text>
        <line x1="272" y1="148" x2="436" y2="148" stroke="rgba(255,255,255,0.14)"/>
        <text x="272" y="170" fill="rgba(244,242,238,0.72)" font-family="JetBrains Mono" font-size="10">Branch A · Latency 42ms</text>
        <text x="272" y="190" fill="rgba(244,242,238,0.72)" font-family="JetBrains Mono" font-size="10">Branch B · Cost -34%</text>
        <path d="M216 115 H256" stroke="#16A34A" stroke-width="1.6"/>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · PRODUCT STAGING',
        title: '暖纸空间画布与物理景深层次',
        caption: '采用暖纸底色承载长时阅读，把当前聚焦的 AI 推理卡片以暗房高反差框体锚定视觉中心。'
      },
      {
        fig: 'FIG 02 · SPATIAL ENGINE',
        title: '四叉树视口裁剪与框选推理协议',
        caption: '只渲染当前视口相交的节点，确保超大画布下缩放、惯性平移与多人协同时刻跟手。'
      },
      {
        fig: 'FIG 03 · INTERACTION GRAMMAR',
        title: '从对话流到二维空间关系',
        caption: '用连线与区域分组取代重复粘贴 Prompt，让研究笔记自然长成可交付的产品方案书。'
      }
    ],
    highlights: [
      { label: '方案探索提速', value: '-58%' },
      { label: '协同同步延迟', value: '< 18ms' },
      { label: '画布节点容量', value: '1,000+' }
    ]
  },
  {
    id: 'oasis-frontier',
    num: '03',
    slug: 'oasis-northern-frontier',
    title: 'OASIS: Northern Frontier',
    subtitle: '2.7MB 实时 120fps 粗野主义极寒建筑 WebGL 世界',
    category: 'engine',
    categoryLabel: '3D / Engine',
    track: 'graphics',
    year: '2026',
    role: 'Worldbuilding · Shaders · 3D Pipeline',
    status: 'Flagship WebGL World',
    metric: '2.7 MB · 120 FPS',
    stack: 'Blender · Three.js · Draco/KTX2 · Custom GLSL Fog',
    heroImage: '/assets/oasis.jpg',
    secondaryImage: '/assets/creation-hands.jpg',
    aspect: 'wide',
    spanClass: 'w-span-5',
    summary:
      '证明浏览器三维体验不必在「电影级大气氛围」与「秒开体积预算」之间二选一。整座冰原粗野主义建筑群与单 Pass 体积雾被压进 2.7MB。',
    problem:
      '高精度 3D 场景在网页端动辄 40–80MB，未优化的实时阴影与后处理常让轻薄本掉至 20fps 以下。',
    approach:
      '在 Blender 中离线烘焙全局光照贴图，经由 Draco 几何压缩与 KTX2 GPU 纹理转码，再叠加上层自定义深度视差与低开销体光 GLSL 着色器。',
    impact:
      '首屏加载速度比常规 WebGL 场景快 9 倍，桌面端稳定锁帧 120fps，成为整个作品集最具记忆点的世界观锚点。',
    palette: ['#131519', '#E8E5DE', '#22C55E'],
    blueprintTitle: '2.7 MB Asset Delivery & Single-Pass Fog Pipeline',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#101215"/>
        <text x="32" y="42" fill="#22C55E" font-family="JetBrains Mono" font-size="10">DELIVERY BUDGET BREAKDOWN · TOTAL 2.70 MB</text>
        <rect x="32" y="64" width="496" height="28" rx="4" fill="#1B1E24"/>
        <rect x="32" y="64" width="210" height="28" rx="4" fill="#F3F1EC"/>
        <rect x="246" y="64" width="168" height="28" fill="#525763"/>
        <rect x="418" y="64" width="110" height="28" rx="4" fill="#22C55E"/>
        <text x="42" y="82" fill="#111214" font-family="JetBrains Mono" font-size="10" font-weight="600">KTX2 GI LIGHTMAPS 1.15 MB</text>
        <text x="256" y="82" fill="#F4F2EE" font-family="JetBrains Mono" font-size="10">DRACO MESH 0.92 MB</text>
        <text x="426" y="82" fill="#0B0C0E" font-family="JetBrains Mono" font-size="10" font-weight="600">GLSL 0.63 MB</text>
        <g transform="translate(32,128)">
          <rect width="154" height="114" rx="4" fill="#16181D" stroke="rgba(255,255,255,0.12)"/>
          <text x="14" y="26" fill="rgba(244,242,238,0.52)" font-family="JetBrains Mono" font-size="9">PASS 01</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">Baked GI Mesh</text>
          <text x="14" y="74" fill="rgba(244,242,238,0.65)" font-family="Inter" font-size="11">Zero dynamic shadow</text>
          <text x="14" y="92" fill="rgba(244,242,238,0.65)" font-family="Inter" font-size="11">draw calls at runtime</text>
        </g>
        <g transform="translate(203,128)">
          <rect width="154" height="114" rx="4" fill="#16181D" stroke="#22C55E"/>
          <text x="14" y="26" fill="#22C55E" font-family="JetBrains Mono" font-size="9">PASS 02</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">Depth Volume Fog</text>
          <text x="14" y="74" fill="rgba(244,242,238,0.65)" font-family="Inter" font-size="11">Single fragment pass</text>
          <text x="14" y="92" fill="rgba(244,242,238,0.65)" font-family="Inter" font-size="11">with pointer parallax</text>
        </g>
        <g transform="translate(374,128)">
          <rect width="154" height="114" rx="4" fill="#16181D" stroke="rgba(255,255,255,0.12)"/>
          <text x="14" y="26" fill="rgba(244,242,238,0.52)" font-family="JetBrains Mono" font-size="9">OUTPUT</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">120 FPS Target</text>
          <text x="14" y="74" fill="rgba(244,242,238,0.65)" font-family="Inter" font-size="11">ACES Filmic Tone</text>
          <text x="14" y="92" fill="rgba(244,242,238,0.65)" font-family="Inter" font-size="11">2.4ms GPU frame</text>
        </g>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · WORLD KEYFRAME',
        title: '极寒野兽派建筑与大气景深氛围',
        caption: '巨构混凝土体量与低饱和冷雾形成强烈尺度反差，让观者进入页面瞬间产生空间沉浸感。'
      },
      {
        fig: 'FIG 02 · PIPELINE TELEMETRY',
        title: '离线烘焙 + 轻量化着色器工程拆解',
        caption: '把 80% 的真实光影提前编码进贴图，把宝贵的运行时算力全部留给空气感与交互帧率。'
      },
      {
        fig: 'FIG 03 · MATERIAL & LIGHTING',
        title: 'ACES 电影色调映射与暗部层次控制',
        caption: '精准约束暗部黑位与高光滚落，避免常见 WebGL 场景发灰或塑料感过曝。'
      }
    ],
    highlights: [
      { label: '整套场景体积', value: '2.7 MB' },
      { label: '实测渲染帧率', value: '120 FPS' },
      { label: '首屏可交互', value: '< 1.1s' }
    ]
  },
  {
    id: 'chronos-kinetic',
    num: '04',
    slug: 'chronos-kinetic-ui',
    title: 'Chronos Kinetic UI',
    subtitle: '临界阻尼弹簧与零跳变打断的物理动效组件库',
    category: 'system',
    categoryLabel: 'Design System',
    track: 'graphics',
    year: '2025',
    role: 'Design Systems & Motion Engine',
    status: 'Open-Spec Architecture',
    metric: '< 0.4ms Frame Jitter',
    stack: 'Spring Physics · Jerk-Limited Solver · TypeScript · CSS Tokens',
    heroImage: imgKinetic,
    secondaryImage: imgFieldH3,
    aspect: 'tall',
    spanClass: 'w-span-7',
    summary:
      '一套为「高精度生产力工具」打造的微交互内核。用统一的二阶弹簧求解器接管所有抽屉、悬浮导航、折叠面板与拖拽回弹，彻底消除打断瞬间的速度跳变。',
    problem:
      '常规固定时长贝塞尔动画在用户快速连续点击时会出现生硬折返与失重感，让专业软件显得廉价迟钝。',
    approach:
      '构建纯标量驱动的临界阻尼（ζ ≈ 0.88）与 C2 加加速度限制求解器，所有组件共享同一套物理质量与刚度 Token，同时只操作 GPU 合成层属性。',
    impact:
      '已在多个 Web 产品与本站全局胶囊导航系统中落地，连续打断测试下帧时间抖动低于 0.4ms。',
    palette: ['#15171B', '#ECEAE3', '#22C55E'],
    blueprintTitle: 'Critically Damped Spring vs Linear Easing Response',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#101215"/>
        <g stroke="rgba(255,255,255,0.08)" stroke-width="1">
          <line x1="48" y1="224" x2="520" y2="224"/>
          <line x1="48" y1="56" x2="48" y2="224"/>
          <line x1="48" y1="112" x2="520" y2="112" stroke-dasharray="4 4"/>
        </g>
        <path d="M48 224 C120 224, 150 72, 224 112 C280 142, 320 104, 390 112 L520 112" stroke="#F3F1EC" stroke-width="2.4"/>
        <path d="M48 224 L250 112 L520 112" stroke="rgba(244,242,238,0.28)" stroke-width="1.2" stroke-dasharray="5 5"/>
        <line x1="224" y1="42" x2="224" y2="236" stroke="#22C55E" stroke-width="1.5"/>
        <circle cx="224" cy="112" r="5" fill="#22C55E"/>
        <text x="236" y="64" fill="#22C55E" font-family="JetBrains Mono" font-size="10">INTERRUPT POINT · VELOCITY PRESERVED</text>
        <text x="60" y="42" fill="rgba(244,242,238,0.55)" font-family="JetBrains Mono" font-size="10">STIFFNESS k=240 · DAMPING c=28 · MASS m=1.0</text>
        <text x="410" y="246" fill="rgba(244,242,238,0.5)" font-family="JetBrains Mono" font-size="10">SETTLE &lt; 320ms</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · MOTION SPECIMEN',
        title: '物理阻尼曲线与金属蚀刻视觉隐喻',
        caption: '把动效参数当成精密机械公差来调校，视觉上保持克制而可验证的工程美感。'
      },
      {
        fig: 'FIG 02 · SOLVER CURVE',
        title: '任意时刻打断的速度连续性保障',
        caption: '实线展示临界阻尼弹簧在中断瞬间承接既有速度矢量，彻底告别生硬归零回弹。'
      },
      {
        fig: 'FIG 03 · COMPONENT TOKENS',
        title: '跨组件统一的触觉节奏家族',
        caption: '仅用 3 组弹簧预设（Snappy / Gentle / Heavy）覆盖全站 100% 交互场景，零样式臃肿。'
      }
    ],
    highlights: [
      { label: '帧时间抖动', value: '< 0.4ms' },
      { label: '核心体积', value: '3.8 KB' },
      { label: '合成层达标率', value: '100%' }
    ]
  },
  {
    id: 'glyph-optical',
    num: '05',
    slug: 'glyph-optical-kernel',
    title: 'Glyph Optical Kernel',
    subtitle: '实时亮度转字符语法与光学折射渲染引擎',
    category: 'system',
    categoryLabel: 'Creative Tool',
    track: 'craft',
    year: '2026',
    role: 'Shader Author & Creative Coding',
    status: 'Interactive Engine',
    metric: 'Single-Pass Sobel',
    stack: 'WebGL2 · GLSL · Sobel Edge Kernel · Domain-Warped FBM',
    heroImage: imgGlyph,
    secondaryImage: '/assets/oasis.jpg',
    aspect: 'square',
    spanClass: 'w-span-6',
    summary:
      '将代码字符本身变成直接承载光影、法线与景深的光学介质。结合 Sobel 边缘梯度检测与柱面玻璃透镜折射，让文字矩阵具备银盐暗房般的雕刻层次。',
    problem:
      '常见 ASCII / 半调滤镜在动态画面边缘容易闪烁撕裂，且缺乏真实光学玻璃的局部畸变与景深聚焦。',
    approach:
      '在单帧着色管线中联合采样亮度场、Sobel 边缘权重与域扭曲 FBM 微点，让高反差轮廓线自动切换为信号绿语法边界。',
    impact:
      '直接驱动本站跨区块流体接缝与多套互动视觉实验，成为 `fo9c` 最具辨识度的技术签名之一。',
    palette: ['#0B0C0E', '#EDE9DF', '#22C55E'],
    blueprintTitle: 'Luminance -> Sobel Gradient -> Glyph Density Mapping',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#0D0E11"/>
        <circle cx="280" cy="140" r="88" stroke="rgba(243,241,236,0.28)" stroke-width="1.2"/>
        <circle cx="280" cy="140" r="56" stroke="#22C55E" stroke-width="1.4" stroke-dasharray="4 4"/>
        <line x1="164" y1="140" x2="396" y2="140" stroke="#22C55E" stroke-width="1"/>
        <line x1="280" y1="34" x2="280" y2="246" stroke="#22C55E" stroke-width="1"/>
        <text x="36" y="44" fill="#F3F1EC" font-family="JetBrains Mono" font-size="10">CHARSET RAMP: [ · : + f o 9 c █ ]</text>
        <text x="36" y="252" fill="rgba(244,242,238,0.58)" font-family="JetBrains Mono" font-size="10">SOBEL THRESHOLD &gt; 0.34 → EMERALD EDGE LOCK</text>
        <text x="412" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="10">IOR 1.52</text>
        <text x="412" y="154" fill="rgba(244,242,238,0.62)" font-family="JetBrains Mono" font-size="10">OPTICAL LOUPE</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · OPTICAL REFRACTION',
        title: '圆柱玻璃透镜下的字符与银盐网点',
        caption: '以实体暗房光学镜片为灵感，探索字符密度与物理折射叠加时的超现实质感。'
      },
      {
        fig: 'FIG 02 · KERNEL ARCHITECTURE',
        title: 'Sobel 梯度边缘锁定与折射率模型',
        caption: '高梯度轮廓自动路由至高亮语法通道，消除大面积平滑区域的字符噪点。'
      },
      {
        fig: 'FIG 03 · LIVE DEPLOYMENT',
        title: '从独立着色器实验到全站视觉语言',
        caption: '同一内核既能作为独立创意工具，也无缝融入首页与 Works 页面的暗室边界过渡。'
      }
    ],
    highlights: [
      { label: '着色管线', value: 'Single Pass' },
      { label: '边缘锁定', value: 'Sobel 3×3' },
      { label: '字形阶梯', value: '8 Levels' }
    ]
  },
  {
    id: 'field-h3-os',
    num: '06',
    slug: 'field-h3-pocket-synth-os',
    title: 'Field-H3 Pocket Synth OS',
    subtitle: '工业掌机三维原型与单色 OLED 仪器操作系统',
    category: 'hardware',
    categoryLabel: 'Hardware OS',
    track: 'craft',
    year: '2026',
    role: 'Industrial 3D · Embedded UI · Web Audio',
    status: 'Hardware Prototype & Web 3D',
    metric: '250+ Instanced Parts',
    stack: 'Three.js PBR · GTAO · Procedural Normal Maps · Web Audio',
    heroImage: imgFieldH3,
    secondaryImage: imgKinetic,
    aspect: 'wide',
    spanClass: 'w-span-6',
    summary:
      '如果由软件工程师从零定义一台随身采样合成器，它该是什么手感？从 CNC 倒角机身、滚花金属旋钮到单色波形 OLED 与棘轮声学反馈，全部在浏览器内高保真还原。',
    problem:
      '纯网页端展示工业硬件往往像廉价低模塑料壳，缺乏真实的金属微倒角高光、接缝阴影与实体操作反馈。',
    approach:
      '自研暗室柔光箱 HDR 环境贴图与 Sobel 法线/粗糙度贴图生成器，配合 GTAO 环境光遮蔽与程序化 Foley 音频，让每个旋钮和按键都具备真实阻尼。',
    impact:
      '在无需下载任何外部重型模型的前提下，在 Lab 展厅中实现可 360° 检视的实体级硬件交互体验。',
    palette: ['#18191C', '#EAE6DC', '#22C55E'],
    blueprintTitle: 'CNC Enclosure Tolerances & OLED Interface Stack',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#121417"/>
        <rect x="130" y="34" width="300" height="212" rx="18" stroke="rgba(243,241,236,0.62)" stroke-width="1.6"/>
        <rect x="164" y="64" width="232" height="84" rx="4" fill="#090A0C" stroke="rgba(255,255,255,0.22)"/>
        <path d="M180 106 L196 92 L210 120 L226 78 L244 130 L262 84 L280 126 L298 76 L316 122 L334 94 L350 112 L380 106" stroke="#22C55E" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="204" cy="194" r="22" stroke="#F3F1EC" stroke-width="1.4"/>
        <circle cx="280" cy="194" r="22" stroke="#F3F1EC" stroke-width="1.4"/>
        <circle cx="356" cy="194" r="22" stroke="#F3F1EC" stroke-width="1.4"/>
        <line x1="204" y1="194" x2="215" y2="177" stroke="#22C55E" stroke-width="1.8"/>
        <line x1="280" y1="194" x2="280" y2="172" stroke="#22C55E" stroke-width="1.8"/>
        <line x1="356" y1="194" x2="342" y2="180" stroke="#22C55E" stroke-width="1.8"/>
        <text x="24" y="54" fill="rgba(244,242,238,0.55)" font-family="JetBrains Mono" font-size="9.5">CHAMFER R=3.2mm</text>
        <text x="24" y="72" fill="#22C55E" font-family="JetBrains Mono" font-size="9.5">ANODIZED 6061-AL</text>
        <text x="448" y="108" fill="rgba(244,242,238,0.55)" font-family="JetBrains Mono" font-size="9.5">OLED 256×128</text>
        <text x="448" y="198" fill="rgba(244,242,238,0.55)" font-family="JetBrains Mono" font-size="9.5">3× KNURLED</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · INDUSTRIAL STAGING',
        title: '阳极氧化机身与洞石台面的材质对话',
        caption: '冷峻的深灰 CNC 铝壳置于温暖多孔石材之上，用极简三旋钮与单色波形屏建立强记忆点。'
      },
      {
        fig: 'FIG 02 · MECHANICAL ELEVATION',
        title: '公差标注、微倒角结构与单色 UI 规范',
        caption: '软硬件同步设计：旋钮物理阻尼与屏幕波形缩放反馈形成 1:1 因果映射。'
      },
      {
        fig: 'FIG 03 · WEBGL TWIN',
        title: '纯浏览器 PBR 实时数字孪生',
        caption: '可前往 Lab 页面亲自 360° 旋转检视完整三视图与实时三维硬件模型。'
      }
    ],
    highlights: [
      { label: '实例化微零件', value: '250+' },
      { label: '物理材质通道', value: 'PBR + AO' },
      { label: '声学反馈', value: 'Web Audio' }
    ]
  }
];

function filterWorks(cat: ProductCategory): WorkItem[] {
  return cat === 'all' ? WORKS : WORKS.filter((w) => w.category === cat);
}

// =========================================================================
// SHARED CASE STUDY DETAIL VIEW (BASEMENT STUDIO: FIXED LEFT PRAGMATIC DOSSIER + SCROLLING RIGHT GALLERY)
// =========================================================================
function renderCaseStudyView(
  stage: HTMLElement,
  item: WorkItem,
  onBack: () => void,
  onSelectProject: (id: string) => void
): () => void {
  const currentIdx = WORKS.findIndex((w) => w.id === item.id);
  const prevWork = WORKS[(currentIdx - 1 + WORKS.length) % WORKS.length];
  const nextWork = WORKS[(currentIdx + 1) % WORKS.length];

  stage.innerHTML = `
    <div class="ws-case">
      <div class="ws-case-shell">
        <!-- LEFT COLUMN: VIEWPORT-LOCKED PRAGMATIC EXPLANATION -->
        <aside class="ws-case-left" aria-label="Project specifications and overview">
          <div class="ws-case-sticky">
            <div class="ws-case-left-top">
              <div class="ws-case-backrow">
                <button type="button" class="ws-back-link" id="ws-case-back">← 返回作品墙</button>
                <span class="ws-mono ws-muted-d">${item.num} / 0${WORKS.length}</span>
              </div>

              <div class="ws-case-heading">
                <div class="ws-case-meta-line ws-mono">
                  <span>${item.categoryLabel}</span>
                  <span>·</span>
                  <span>${item.status}</span>
                </div>
                <h1 class="ws-case-title">${item.title}</h1>
                <p class="ws-case-summary">${item.summary}</p>
              </div>

              <!-- Basement-style Pragmatic 2-Col Metadata Grid -->
              <dl class="ws-pragmatic-meta">
                <div><dt>YEAR</dt><dd class="ws-mono">${item.year}</dd></div>
                <div><dt>TYPE</dt><dd>${item.categoryLabel}</dd></div>
                <div><dt>ROLE</dt><dd>${item.role}</dd></div>
                <div><dt>RESULT</dt><dd class="ws-mono ws-green-txt">${item.metric}</dd></div>
                <div class="ws-meta-wide"><dt>STACK</dt><dd class="ws-mono">${item.stack}</dd></div>
              </dl>

              <!-- Compact Pragmatic Brief Tabs (keeps left panel cleanly locked in 100vh) -->
              <div class="ws-brief-box">
                <div class="ws-brief-tabs" role="tablist" aria-label="Project engineering breakdown">
                  <button type="button" class="ws-btab is-active" data-brief="problem">01 痛点</button>
                  <button type="button" class="ws-btab" data-brief="approach">02 解法</button>
                  <button type="button" class="ws-btab" data-brief="impact">03 结果</button>
                </div>
                <p class="ws-brief-text" id="ws-brief-text">${item.problem}</p>
              </div>
            </div>

            <!-- Pinned Bottom Controls: Scroll-Synced Plate Index + Prev/Next -->
            <div class="ws-case-left-foot">
              <nav class="ws-plate-rail" aria-label="Jump to visual plate">
                <button type="button" class="ws-rail-btn is-active" data-jump="ws-plate-1">01 主视觉</button>
                <button type="button" class="ws-rail-btn" data-jump="ws-plate-2">02 细节与架构</button>
                <button type="button" class="ws-rail-btn" data-jump="ws-plate-3">03 指标图版</button>
                <button type="button" class="ws-rail-btn" data-jump="ws-plate-4">04 延展视觉</button>
              </nav>

              <div class="ws-case-pager">
                <button type="button" class="ws-pager-btn" data-open-work="${prevWork.id}" title="${prevWork.title}">← ${prevWork.num} 上一个</button>
                <button type="button" class="ws-pager-btn" data-open-work="${nextWork.id}" title="${nextWork.title}">${nextWork.num} 下一个 →</button>
              </div>
            </div>
          </div>
        </aside>

        <!-- RIGHT COLUMN: INDEPENDENTLY SCROLLING CURATED VISUAL STREAM -->
        <div class="ws-case-right">
          <!-- Plate 01: Full-Bleed Studio Hero -->
          <figure class="ws-plate" id="ws-plate-1">
            <div class="ws-plate-img-frame">
              <img src="${item.heroImage}" alt="${item.title} studio hero showcase" />
            </div>
            <figcaption class="ws-plate-cap">
              <span class="ws-mono ws-green-txt">${item.plates[0].fig}</span>
              <div>
                <strong>${item.plates[0].title}</strong>
                <p>${item.plates[0].caption}</p>
              </div>
            </figcaption>
          </figure>

          <!-- Plate 02: Asymmetric Editorial 2-Up (Macro Zoom + Engineering Blueprint) -->
          <section class="ws-plate" id="ws-plate-2">
            <div class="ws-pair-grid">
              <div class="ws-macro-frame">
                <img src="${item.heroImage}" alt="${item.title} macro detail view" class="ws-macro-zoom" />
                <div class="ws-frame-tag ws-mono">MACRO · 180%</div>
              </div>
              <div class="ws-blueprint-frame">
                <div class="ws-bp-head ws-mono">
                  <span>ARCHITECTURE</span>
                  <span class="ws-green-txt">${item.blueprintTitle}</span>
                </div>
                ${item.blueprintSvg}
              </div>
            </div>
            <div class="ws-plate-cap">
              <span class="ws-mono ws-green-txt">${item.plates[1].fig}</span>
              <div>
                <strong>${item.plates[1].title}</strong>
                <p>${item.plates[1].caption}</p>
              </div>
            </div>
          </section>

          <!-- Plate 03: Warm Paper Print Insert (fo9c Signature Contrast) -->
          <section class="ws-plate" id="ws-plate-3">
            <div class="ws-paper-plate">
              <div class="ws-paper-plate-head ws-mono">
                <span>SPECIMEN SHEET · ${item.num}</span>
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
                <p>${item.plates[2].caption}</p>
              </div>
            </div>
          </section>

          <!-- Plate 04: Companion Full-Width Visual + Next Project Handoff -->
          <section class="ws-plate" id="ws-plate-4">
            <div class="ws-plate-img-frame">
              <img src="${item.secondaryImage}" alt="${item.title} companion studio visual" />
            </div>
            <div class="ws-plate-cap">
              <span class="ws-mono ws-green-txt">${item.plates[2].fig}</span>
              <div>
                <strong>${item.plates[2].title}</strong>
                <p>${item.impact}</p>
              </div>
            </div>
          </section>

          <!-- Next Project Editorial Handoff -->
          <button type="button" class="ws-next-banner" data-open-work="${nextWork.id}">
            <div>
              <span class="ws-mono ws-green-txt">NEXT CASE · ${nextWork.num} / 0${WORKS.length}</span>
              <h3>${nextWork.title}</h3>
              <p>${nextWork.subtitle}</p>
            </div>
            <div class="ws-next-thumb">
              <img src="${nextWork.heroImage}" alt="${nextWork.title}" />
            </div>
          </button>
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

  // Pragmatic brief tabs (Problem / Approach / Impact)
  const briefMap: Record<'problem' | 'approach' | 'impact', string> = {
    problem: item.problem,
    approach: item.approach,
    impact: item.impact
  };
  const briefText = stage.querySelector<HTMLElement>('#ws-brief-text');
  const briefBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-brief]'));
  briefBtns.forEach((btn) => {
    const fn = () => {
      const key = btn.dataset.brief as 'problem' | 'approach' | 'impact';
      if (!key || !briefText) return;
      playDetentClick(1.06);
      briefBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      briefText.textContent = briefMap[key];
    };
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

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

  // Track active right plate in fixed left sidebar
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
      { rootMargin: '-22% 0px -58% 0px', threshold: 0.05 }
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
// SCHEME 01: DARKROOM ASYMMETRIC PHOTO WALL (Basement Studio DNA)
// =========================================================================
function renderAsymmetricWall(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);

  stage.innerHTML = `
    <div class="ws-s1">
      <div class="ws-wrap">
        <header class="ws-wall-head">
          <div>
            <div class="ws-mono ws-green-txt ws-kicker">SHOWCASE · INDEPENDENT PRODUCTS &amp; SYSTEMS</div>
            <h1>不堆客户 Logo，用产品本身建立墙面秩序。</h1>
          </div>
          <p class="ws-head-note">
            参考 basement.studio/showcase 的非对称视觉照片墙结构，将独立开发者的真实产出按 <strong>AI Agent / Spatial SaaS / 3D 引擎 / 设计系统 / 硬件 OS</strong> 陈列。点击任意作品进入「左说明 + 右精装视觉流」案例详情。
          </p>
        </header>

        <div class="ws-filter-strip" role="tablist" aria-label="Filter by product category">
          ${CATEGORIES.map(
            (c) => `
            <button type="button" class="ws-fbtn ${c.id === activeCat ? 'is-active' : ''}" data-ws-cat="${c.id}">
              ${c.label}
              <span class="ws-mono ws-fcount">${String(filterWorks(c.id).length).padStart(2, '0')}</span>
            </button>
          `
          ).join('')}
        </div>

        <div class="ws-asym-grid">
          ${list
            .map(
              (w) => `
            <article class="ws-tile ${w.spanClass}" data-open-work="${w.id}" tabindex="0" role="button" aria-label="Open ${w.title} case study">
              <div class="ws-tile-media ws-aspect-${w.aspect}">
                <img src="${w.heroImage}" alt="${w.title}" loading="lazy" />
                <div class="ws-tile-hover-cta ws-mono">OPEN CASE STUDY →</div>
              </div>
              <div class="ws-tile-foot">
                <div class="ws-tile-meta ws-mono">
                  <span>${w.num}</span>
                  <span>·</span>
                  <span>${w.categoryLabel}</span>
                  <span>·</span>
                  <span>${w.year}</span>
                  <span>·</span>
                  <span class="ws-green-txt">${w.metric}</span>
                </div>
                <div class="ws-tile-title-row">
                  <h2>${w.title}</h2>
                  <span class="ws-tile-arrow ws-mono">↗</span>
                </div>
                <p>${w.subtitle}</p>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  return bindWallEvents(stage, onFilter, onOpen);
}

// =========================================================================
// SCHEME 02: WARM PAPER MONOGRAPH GALLERY (Swiss Exhibition Catalogue)
// =========================================================================
function renderMonographWall(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);

  stage.innerHTML = `
    <div class="ws-s2">
      <div class="ws-wrap">
        <header class="ws-s2-head">
          <div class="ws-mono ws-muted">EXHIBITION CATALOGUE · FO9C PRODUCT ARCHIVE</div>
          <h1>把数字软件当成工业设计图鉴来策展。</h1>
          <div class="ws-filter-strip ws-filter-light" role="tablist">
            ${CATEGORIES.map(
              (c) => `
              <button type="button" class="ws-fbtn-light ${c.id === activeCat ? 'is-active' : ''}" data-ws-cat="${c.id}">
                ${c.label} · ${String(filterWorks(c.id).length).padStart(2, '0')}
              </button>
            `
            ).join('')}
          </div>
        </header>

        <div class="ws-mono-grid">
          ${list
            .map(
              (w, i) => `
            <article class="ws-mono-card ${i % 2 === 1 ? 'is-offset' : ''}" data-open-work="${w.id}" tabindex="0" role="button">
              <div class="ws-mono-plate-bar ws-mono">
                <span>PLATE ${w.num}</span>
                <span>${w.categoryLabel} · ${w.year}</span>
              </div>
              <div class="ws-mono-img-wrap">
                <img src="${w.heroImage}" alt="${w.title}" loading="lazy" />
              </div>
              <div class="ws-mono-copy">
                <div class="ws-mono-title-row">
                  <h2>${w.title}</h2>
                  <span class="ws-mono ws-green-deep">${w.metric}</span>
                </div>
                <p>${w.subtitle}</p>
                <span class="ws-mono ws-read-link">展开左侧说明与右侧图集 →</span>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  return bindWallEvents(stage, onFilter, onOpen);
}

// =========================================================================
// SCHEME 03: EDITORIAL INDEX × LIVE DARKROOM PREVIEW STAGE
// =========================================================================
function renderContactIndexWall(
  stage: HTMLElement,
  activeCat: ProductCategory,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const list = filterWorks(activeCat);
  const first = list[0] || WORKS[0];

  stage.innerHTML = `
    <div class="ws-s3">
      <div class="ws-wrap">
        <div class="ws-s3-top">
          <div>
            <div class="ws-mono ws-green-txt">INDEX × CONTACT SHEET</div>
            <h1>高密度产品索引与实时暗室画幅。</h1>
          </div>
          <div class="ws-filter-strip" role="tablist">
            ${CATEGORIES.map(
              (c) => `
              <button type="button" class="ws-fbtn ${c.id === activeCat ? 'is-active' : ''}" data-ws-cat="${c.id}">
                ${c.label}
              </button>
            `
            ).join('')}
          </div>
        </div>

        <div class="ws-s3-split">
          <div class="ws-index-list">
            <div class="ws-index-head ws-mono ws-muted-d">
              <span>NO.</span>
              <span>PRODUCT &amp; THESIS</span>
              <span>TYPE</span>
              <span style="text-align:right;">METRIC</span>
            </div>
            ${list
              .map(
                (w, idx) => `
              <button type="button" class="ws-index-row ${idx === 0 ? 'is-active' : ''}" data-preview-id="${w.id}" data-open-work="${w.id}">
                <span class="ws-mono ws-idx-num">${w.num}</span>
                <span class="ws-idx-main">
                  <strong>${w.title}</strong>
                  <small>${w.subtitle}</small>
                </span>
                <span class="ws-mono ws-idx-cat">${w.categoryLabel}</span>
                <span class="ws-mono ws-idx-metric">${w.metric}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <aside class="ws-live-stage">
            <div class="ws-live-frame" id="ws-s3-open-cur" data-open-work="${first.id}" role="button" tabindex="0">
              <img id="ws-s3-img" src="${first.heroImage}" alt="${first.title}" />
              <div class="ws-live-caption">
                <div class="ws-mono ws-green-txt" id="ws-s3-meta">${first.num} · ${first.categoryLabel} · ${first.year}</div>
                <h2 id="ws-s3-title">${first.title}</h2>
                <p id="ws-s3-summary">${first.summary}</p>
                <span class="ws-mono ws-live-cta">点击进入完整案例详情 →</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `;

  const baseCleanup = bindWallEvents(stage, onFilter, onOpen);
  const rows = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-preview-id]'));
  const imgEl = stage.querySelector<HTMLImageElement>('#ws-s3-img');
  const metaEl = stage.querySelector<HTMLElement>('#ws-s3-meta');
  const titleEl = stage.querySelector<HTMLElement>('#ws-s3-title');
  const sumEl = stage.querySelector<HTMLElement>('#ws-s3-summary');
  const frameEl = stage.querySelector<HTMLElement>('#ws-s3-open-cur');
  const cleanups: Array<() => void> = [];

  rows.forEach((row) => {
    const onHover = () => {
      const w = WORKS.find((item) => item.id === row.dataset.previewId);
      if (!w) return;
      rows.forEach((r) => r.classList.toggle('is-active', r === row));
      if (imgEl) imgEl.src = w.heroImage;
      if (metaEl) metaEl.textContent = `${w.num} · ${w.categoryLabel} · ${w.year}`;
      if (titleEl) titleEl.textContent = w.title;
      if (sumEl) sumEl.textContent = w.summary;
      if (frameEl) frameEl.dataset.openWork = w.id;
    };
    row.addEventListener('mouseenter', onHover);
    row.addEventListener('focus', onHover);
    cleanups.push(() => {
      row.removeEventListener('mouseenter', onHover);
      row.removeEventListener('focus', onHover);
    });
  });

  return () => {
    baseCleanup();
    cleanups.forEach((fn) => fn());
  };
}

// =========================================================================
// SCHEME 04: THREE CURATED PRODUCT TRACKS (Agent/SaaS · Engine/UI · Craft/Hardware)
// =========================================================================
function renderProductTracksWall(
  stage: HTMLElement,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
  const tracks: Array<{
    key: 'ai' | 'graphics' | 'craft';
    num: string;
    name: string;
    en: string;
    rationale: string;
  }> = [
    {
      key: 'ai',
      num: 'TRACK 01',
      name: 'AI Agent 与空间型 SaaS 产品',
      en: 'Agent Orchestration & Spatial SaaS',
      rationale:
        '最能向雇主、客户与投资人证明「你能从 0 到 1 定义下一代软件产品」。展示你如何解决多 Agent 编排与超越对话框的 AI 协同体验。'
    },
    {
      key: 'graphics',
      num: 'TRACK 02',
      name: '实时三维引擎与物理设计系统',
      en: 'WebGL Worlds & Kinetic UI Systems',
      rationale:
        '拉开你与普通前端工程师身位的技术护城河——既有 2.7MB 120fps 的三维世界，也有零跳变阻尼交互组件库。'
    },
    {
      key: 'craft',
      num: 'TRACK 03',
      name: '光学着色器与工业硬件交互原型',
      en: 'Optical Kernels & Industrial Hardware OS',
      rationale:
        '展现你独一无二的个人审美标签（暗房光学 + 工业机械质感），让作品集不止「有用」，而且「过目不忘」。'
    }
  ];

  stage.innerHTML = `
    <div class="ws-s4">
      <div class="ws-wrap">
        <header class="ws-s4-head">
          <div class="ws-mono ws-green-txt">PRODUCT LINE STRATEGY · WHAT TO PUT ON YOUR WALL</div>
          <h1>不放代工案例，按三条核心产品线陈列你的代表作。</h1>
          <p>
            Basement Studio 面向大厂接单，所以照片墙放品牌客户；作为独立创造者，最强的背书是把作品收束成清晰的 <strong>2+2+2 产品矩阵</strong>（2 个 AI/SaaS 产品 + 2 个图形/组件基础设施 + 2 个审美签名实验）。点击任意卡片直接进入左说明右画廊的案例详情。
          </p>
        </header>

        <div class="ws-tracks-stack">
          ${tracks
            .map((t) => {
              const items = WORKS.filter((w) => w.track === t.key);
              return `
                <section class="ws-track-row">
                  <div class="ws-track-info">
                    <div class="ws-mono ws-green-txt">${t.num} · ${t.en}</div>
                    <h2>${t.name}</h2>
                    <p>${t.rationale}</p>
                  </div>
                  <div class="ws-track-cards">
                    ${items
                      .map(
                        (w) => `
                      <article class="ws-track-card" data-open-work="${w.id}" tabindex="0" role="button">
                        <div class="ws-track-img">
                          <img src="${w.heroImage}" alt="${w.title}" loading="lazy" />
                        </div>
                        <div class="ws-track-body">
                          <div class="ws-mono ws-muted-d">${w.categoryLabel} · ${w.year} · ${w.metric}</div>
                          <h3>${w.title}</h3>
                          <p>${w.subtitle}</p>
                        </div>
                      </article>
                    `
                      )
                      .join('')}
                  </div>
                </section>
              `;
            })
            .join('')}
        </div>
      </div>
    </div>
  `;

  return bindWallEvents(stage, onFilter, onOpen);
}

function bindWallEvents(
  stage: HTMLElement,
  onFilter: (cat: ProductCategory) => void,
  onOpen: (id: string) => void
): () => void {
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

  return () => cleanups.forEach((fn) => fn());
}

// =========================================================================
// MAIN CONTROLLER
// =========================================================================
function initWorksShowcase(): void {
  const bar = document.getElementById('works-scheme-bar');
  const stage = document.getElementById('works-showcase-stage');
  const legacy = document.getElementById('works-legacy-original');
  if (!bar || !stage || !legacy) return;

  bar.innerHTML = `
    <div class="ws-bar-inner">
      <div class="ws-bar-top">
        <div class="ws-bar-meta">
          <span class="ws-mono ws-bar-kicker">WORKS SHOWCASE · BASEMENT STUDIO DIRECTIONS</span>
          <span class="ws-bar-pitch" id="ws-bar-pitch"></span>
        </div>
        <span class="ws-mono ws-bar-ref" id="ws-bar-ref"></span>
      </div>
      <nav class="ws-bar-tabs" role="tablist" aria-label="Works Showcase Design Schemes">
        ${SCHEMES.map(
          (s) => `
          <button type="button" role="tab" class="ws-tab" data-ws-scheme="${s.id}" aria-selected="false">
            <span class="ws-mono ws-tab-num">${s.num}</span>
            <span>${s.label}</span>
          </button>
        `
        ).join('')}
      </nav>
    </div>
  `;

  const pitchEl = document.getElementById('ws-bar-pitch');
  const refEl = document.getElementById('ws-bar-ref');
  const tabs = Array.from(bar.querySelectorAll<HTMLButtonElement>('[data-ws-scheme]'));

  let activeScheme: WorksSchemeId = 'asymmetric';
  let activeCategory: ProductCategory = 'all';
  let activeCaseId: string | null = null;
  let activeCleanup: (() => void) | null = null;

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

    const meta = SCHEMES.find((s) => s.id === activeScheme) || SCHEMES[0];
    if (pitchEl) pitchEl.textContent = meta.pitch;
    if (refEl) refEl.textContent = `REF · ${meta.ref}`;

    tabs.forEach((t) => {
      const isCur = t.dataset.wsScheme === activeScheme;
      t.classList.toggle('is-active', isCur);
      t.setAttribute('aria-selected', isCur ? 'true' : 'false');
    });

    if (activeScheme === 'original') {
      bar.style.display = '';
      stage.innerHTML = '';
      stage.style.display = 'none';
      legacy.style.display = '';
      window.dispatchEvent(new Event('resize'));
      syncUrl();
      return;
    }

    legacy.style.display = 'none';
    stage.style.display = '';

    if (activeCaseId) {
      const found = WORKS.find((w) => w.id === activeCaseId);
      if (found) {
        // Hide scheme proposal switcher while inside Case Study so Fixed Left Pane owns full viewport cleanly
        bar.style.display = 'none';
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
        return;
      }
      activeCaseId = null;
    }

    bar.style.display = '';

    const handleFilter = (cat: ProductCategory) => {
      activeCategory = cat;
      render();
    };
    const handleOpen = (id: string) => {
      activeCaseId = id;
      render();
    };

    if (activeScheme === 'asymmetric') {
      activeCleanup = renderAsymmetricWall(stage, activeCategory, handleFilter, handleOpen);
    } else if (activeScheme === 'monograph') {
      activeCleanup = renderMonographWall(stage, activeCategory, handleFilter, handleOpen);
    } else if (activeScheme === 'contact') {
      activeCleanup = renderContactIndexWall(stage, activeCategory, handleFilter, handleOpen);
    } else if (activeScheme === 'tracks') {
      activeCleanup = renderProductTracksWall(stage, handleFilter, handleOpen);
    }
    syncUrl();
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = tab.dataset.wsScheme as WorksSchemeId;
      if (!next) return;
      playDetentClick(1.06);
      activeScheme = next;
      activeCaseId = null;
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
  }

  render();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWorksShowcase);
} else {
  initWorksShowcase();
}
