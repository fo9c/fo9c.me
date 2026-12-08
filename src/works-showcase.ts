import imgRelay from './assets/images/work_agent_relay_1796398185341.jpg';
import imgSpatial from './assets/images/work_spatial_saas_1796398187797.jpg';
import imgKinetic from './assets/images/work_kinetic_ui_1796398188042.jpg';
import imgGlyph from './assets/images/work_glyph_optical_1796398187317.jpg';
import imgFieldH3 from './assets/images/work_field_h3_1796398189271.jpg';
import { playDetentClick } from './lab-audio';

declare global {
  interface Window {
    FO9C?: {
      getLang?: () => 'en' | 'zh';
      setHeaderDock?: (
        docked: boolean | null,
        opts?: { keepLinks?: boolean; immediate?: boolean }
      ) => void;
    };
  }
}

type WorksSchemeId = 'filmstrip' | 'curtains' | 'swiss-grid' | 'chapters';
type ProductCategory = 'all' | 'websites' | 'software' | 'agentic';
type DisciplineId = Exclude<ProductCategory, 'all'>;

interface DisciplineMeta {
  id: DisciplineId;
  num: string;
  titleEn: string;
  titleZh: string;
  subEn: string;
  subZh: string;
  descEn: string;
  descZh: string;
  focusEn: string;
  focusZh: string;
  featured: string;
  schematicSvg: string;
}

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

interface ExternalLinksConfig {
  liveUrl: string;
  repoUrl: string;
}

interface MotionReelFrame {
  src: string;
  num: string;
  labelEn: string;
  labelZh: string;
  captionEn: string;
  captionZh: string;
  drift: 'zoom-in' | 'pan-diag' | 'pan-horizon' | 'zoom-deep' | 'pan-right';
}

interface OpticalCompareConfig {
  beforeSrc: string;
  afterSrc: string;
  beforeLabelEn: string;
  beforeLabelZh: string;
  afterLabelEn: string;
  afterLabelZh: string;
  captionEn: string;
  captionZh: string;
}

interface MonographFrame {
  src: string;
  fig: string;
  titleEn: string;
  titleZh: string;
  spec: string;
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
  date: string;
  role: string;
  scopeLines: string[];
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
  externalLinks?: ExternalLinksConfig;
  motionReel?: MotionReelFrame[];
  opticalCompare?: OpticalCompareConfig;
  monographGallery?: MonographFrame[];
}

const SCHEMES: SchemeMeta[] = [
  { id: 'filmstrip', num: '01', label: '宽银幕胶片序列', en: 'Kinetic Filmstrip' },
  { id: 'curtains', num: '02', label: '建筑百叶展幕', en: 'Monolith Curtains' },
  { id: 'swiss-grid', num: '03', label: '瑞士模数矩阵', en: 'Swiss Specimen Grid' },
  { id: 'chapters', num: '04', label: '全幅建筑双页册', en: 'Editorial Chapters' },
];

const CATEGORIES: Array<{ id: ProductCategory; labelEn: string; labelZh: string }> = [
  { id: 'all', labelEn: 'All Works', labelZh: '全部作品' },
  { id: 'websites', labelEn: 'Websites', labelZh: '网站' },
  { id: 'software', labelEn: 'Software', labelZh: '软件' },
  { id: 'agentic', labelEn: 'Agentic Apps', labelZh: 'Agentic 应用' },
];

const PRACTICE_PILLARS: DisciplineMeta[] = [
  {
    id: 'websites',
    num: '01',
    titleEn: 'Websites',
    titleZh: '网站与品牌旗舰',
    subEn: 'Brand Flagships · WebGL Worlds · Editorial Web',
    subZh: '品牌官网 · 实时 WebGL 空间 · 交互叙事',
    descEn:
      'Architectural websites and interactive digital flagships where editorial typography, custom shaders, and instant loading speed work as one surface.',
    descZh:
      '把平面编辑秩序、实时着色器与极速首屏加载融为一体，打造兼具电影级记忆点与克制高级感的品牌官网和数字空间。',
    focusEn: 'Editorial Architecture · GLSL & WebGL · Instant UX',
    focusZh: '编辑式版面 · GLSL 与 WebGL · 零闪烁极速体验',
    featured: 'WebGL Black Hole · OASIS: Northern Frontier',
    schematicSvg: `
      <svg viewBox="0 0 320 132" fill="none" xmlns="http://www.w3.org/2000/svg" class="wk-pillar-svg" aria-hidden="true">
        <rect x="14" y="14" width="292" height="104" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <line x1="14" y1="34" x2="306" y2="34" stroke="currentColor" stroke-opacity="0.18" stroke-width="1"/>
        <circle cx="28" cy="24" r="2.2" fill="currentColor" fill-opacity="0.38"/>
        <circle cx="38" cy="24" r="2.2" fill="currentColor" fill-opacity="0.22"/>
        <line x1="254" y1="24" x2="294" y2="24" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>
        <line x1="112" y1="34" x2="112" y2="118" stroke="currentColor" stroke-opacity="0.1" stroke-width="1"/>
        <line x1="210" y1="34" x2="210" y2="118" stroke="currentColor" stroke-opacity="0.1" stroke-width="1"/>
        <line x1="30" y1="54" x2="96" y2="54" stroke="currentColor" stroke-opacity="0.72" stroke-width="1.4"/>
        <line x1="30" y1="66" x2="82" y2="66" stroke="currentColor" stroke-opacity="0.32" stroke-width="1"/>
        <path d="M126 98 C152 98, 162 56, 198 62 C230 68, 250 96, 290 50" class="wk-svg-accent" stroke-width="1.5"/>
        <path d="M126 106 C158 106, 174 74, 212 78 C244 82, 260 104, 290 70" stroke="currentColor" stroke-opacity="0.2" stroke-width="1" stroke-dasharray="3 3"/>
        <circle cx="198" cy="62" r="3" class="wk-svg-dot"/>
      </svg>
    `,
  },
  {
    id: 'software',
    num: '02',
    titleEn: 'Software',
    titleZh: '软件与交互系统',
    subEn: 'Motion Engines · Desktop Tools · Hardware OS',
    subZh: '桌面生产力工具 · 物理动效内核 · 仪器操作系统',
    descEn:
      'High-density software systems engineered like physical instruments — deterministic state, critically damped springs, and 60fps zero-jitter responsiveness.',
    descZh:
      '以精密仪器的公差标准打磨软件系统——确定性状态架构、临界阻尼弹簧手感，以及稳定 60fps 的零抖动交互响应。',
    focusEn: 'Spring Physics · Precision UI Systems · Embedded OS',
    focusZh: '物理阻尼求解 · 高精度组件内核 · 软硬一体 OS',
    featured: 'Chronos Kinetic UI · Field-H3 Pocket Synth OS',
    schematicSvg: `
      <svg viewBox="0 0 320 132" fill="none" xmlns="http://www.w3.org/2000/svg" class="wk-pillar-svg" aria-hidden="true">
        <rect x="14" y="14" width="126" height="104" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <rect x="150" y="14" width="156" height="104" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <line x1="14" y1="42" x2="140" y2="42" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
        <line x1="14" y1="68" x2="140" y2="68" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
        <line x1="14" y1="94" x2="140" y2="94" stroke="currentColor" stroke-opacity="0.12" stroke-width="1"/>
        <rect x="26" y="24" width="44" height="8" fill="currentColor" fill-opacity="0.48"/>
        <rect x="26" y="52" width="76" height="5" fill="currentColor" fill-opacity="0.2"/>
        <rect x="26" y="78" width="60" height="5" fill="currentColor" fill-opacity="0.2"/>
        <line x1="168" y1="98" x2="290" y2="98" stroke="currentColor" stroke-opacity="0.16" stroke-width="1"/>
        <line x1="168" y1="54" x2="290" y2="54" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" stroke-dasharray="3 3"/>
        <path d="M168 98 C196 98, 206 34, 232 54 C248 66, 260 51, 290 54" class="wk-svg-accent" stroke-width="1.6"/>
        <line x1="232" y1="26" x2="232" y2="104" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <circle cx="232" cy="54" r="3.2" class="wk-svg-dot"/>
      </svg>
    `,
  },
  {
    id: 'agentic',
    num: '03',
    titleEn: 'Agentic Apps',
    titleZh: 'Agentic 与 AI 集成应用',
    subEn: 'Multi-Agent DAGs · Spatial AI · Verifiable Tools',
    subZh: '多智能体编排 · AI 协同空间 · 可控工具链路',
    descEn:
      'AI-native products that break out of single-thread chatboxes — transparent agent topologies, spatial context reasoning, and human-in-the-loop control.',
    descZh:
      '突破线性对话框的局限，将大模型与工具调用重构为可视、可暂停、可验证的多智能体协作流与二维空间推理应用。',
    focusEn: 'Agent Orchestration · Spatial Context · Human Control',
    focusZh: '多智能体拓扑 · 上下文空间协同 · 人机协同校验',
    featured: 'Relay Agent Studio · CanvasOS · Spatial AI',
    schematicSvg: `
      <svg viewBox="0 0 320 132" fill="none" xmlns="http://www.w3.org/2000/svg" class="wk-pillar-svg" aria-hidden="true">
        <path d="M84 66 C110 66, 110 38, 134 38" class="wk-svg-accent" stroke-width="1.5"/>
        <path d="M84 66 C110 66, 110 94, 134 94" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="3 3"/>
        <path d="M204 38 C226 38, 226 66, 244 66" class="wk-svg-accent" stroke-width="1.5"/>
        <path d="M204 94 C226 94, 226 66, 244 66" stroke="currentColor" stroke-opacity="0.28" stroke-width="1.2"/>
        <rect x="16" y="48" width="68" height="36" stroke="currentColor" stroke-opacity="0.34" stroke-width="1"/>
        <line x1="28" y1="62" x2="62" y2="62" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.2"/>
        <line x1="28" y1="72" x2="50" y2="72" stroke="currentColor" stroke-opacity="0.28" stroke-width="1"/>
        <rect x="134" y="20" width="70" height="36" class="wk-svg-accent" stroke-width="1.2"/>
        <line x1="146" y1="34" x2="184" y2="34" stroke="currentColor" stroke-opacity="0.82" stroke-width="1.2"/>
        <line x1="146" y1="44" x2="172" y2="44" stroke="currentColor" stroke-opacity="0.35" stroke-width="1"/>
        <rect x="134" y="76" width="70" height="36" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <line x1="146" y1="90" x2="180" y2="90" stroke="currentColor" stroke-opacity="0.52" stroke-width="1.2"/>
        <line x1="146" y1="100" x2="168" y2="100" stroke="currentColor" stroke-opacity="0.24" stroke-width="1"/>
        <rect x="244" y="48" width="60" height="36" stroke="currentColor" stroke-opacity="0.44" stroke-width="1"/>
        <circle cx="274" cy="66" r="4" class="wk-svg-dot"/>
      </svg>
    `,
  },
];

const WORKS: WorkItem[] = [
  {
    id: 'webgl-black-hole',
    num: '01',
    slug: 'webgl-black-hole',
    title: 'WebGL Black Hole',
    subtitle: '两个文件、零依赖、~50 KB，按史瓦西度规实时光线弯曲的 60fps 网页黑洞',
    category: 'websites',
    categoryLabel: 'Websites',
    year: '2026',
    date: '2026-03-18',
    role: 'Shader Author, Physics & WebGL2',
    scopeLines: ['Websites', 'GLSL Shaders & WebGL2'],
    status: 'Open-Source Live WebGL',
    metric: '50 KB · 60 FPS · 0 Deps',
    stack: 'WebGL2 · GLSL Ray Marching · Schwarzschild Metric · Volumetric Disk',
    heroImage: '/assets/black-hole/hero.jpg',
    secondaryImage: '/assets/black-hole/cinematic.jpg',
    summary:
      '打开网页即可把玩的实时广义相对论黑洞。仅用两个静态文件、零第三方依赖、总计约 50 KB，在普通笔记本浏览器里稳定跑出 60fps：每像素独立积分弯曲光线、体积湍流吸积盘、引力透镜星空与 22 项实时可分享参数。',
    narrative: [
      '浏览器端实时黑洞往往依赖庞大引擎或预渲染贴图。在 [[1:70mm 电影级多视角动态画幅]] 中，上方翻折的光弧、下方引力透镜次像与贴近事件视界的光子环，全部由每个像素沿史瓦西度规实时光线积分自然涌现。',
      '滑动 [[2:相对论多普勒聚束光学对比幕]]，可在完全一致的相机机位下直接剖开默认光场与相对论效应：迎向视线一侧因多普勒聚束剧烈蓝移增亮，背离侧暗红衰减；右侧同步拆解底层史瓦西测地线与体积吸积盘结构。',
      '整套程序收束在两个静态文件与约 50 KB 体积内，普通笔记本即可稳跑 60fps（见 [[3:核心工程标本]]）；[[4:高清渲染图集与 22 项参数控制台]] 完整呈现赤道平视、极轴俯视、大倾角电影构图与 URL 参数分享界面。',
    ],
    palette: ['#050507', '#E9A54A', '#F6E2B8'],
    blueprintTitle: 'Schwarzschild Geodesic Ray Integration & Volumetric Disk',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#121316"/>
        <g stroke="rgba(244,242,238,0.06)" stroke-width="1">
          <path d="M0 70H560M0 140H560M0 210H560M112 0V280M224 0V280M336 0V280M448 0V280"/>
        </g>
        <path d="M24 58 C170 58, 224 72, 280 84 C338 96, 405 130, 536 178" stroke="#E9A54A" stroke-opacity="0.72" stroke-width="1.3"/>
        <path d="M24 88 C164 88, 214 96, 252 112 C288 128, 304 168, 272 184" stroke="#F6E2B8" stroke-opacity="0.85" stroke-width="1.5"/>
        <path d="M24 222 C170 222, 224 208, 280 196 C338 184, 405 150, 536 102" stroke="#E9A54A" stroke-opacity="0.48" stroke-width="1.2" stroke-dasharray="4 4"/>
        <ellipse cx="280" cy="140" rx="166" ry="24" stroke="#E9A54A" stroke-opacity="0.45" stroke-width="1.2"/>
        <ellipse cx="280" cy="140" rx="122" ry="16" stroke="#F6E2B8" stroke-opacity="0.78" stroke-width="1.5"/>
        <circle cx="280" cy="140" r="56" stroke="#22C55E" stroke-opacity="0.75" stroke-width="1.2" stroke-dasharray="4 4"/>
        <circle cx="280" cy="140" r="38" fill="#050507" stroke="#F6E2B8" stroke-width="1.6"/>
        <text x="26" y="34" fill="#E9A54A" font-family="JetBrains Mono" font-size="9.5">METRIC: SCHWARZSCHILD · PER-PIXEL RAY MARCH</text>
        <text x="26" y="254" fill="rgba(244,242,238,0.58)" font-family="JetBrains Mono" font-size="9.5">SHADOW b_crit = 3√3 M · PHOTON RING r = 3M</text>
        <text x="356" y="34" fill="#22C55E" font-family="JetBrains Mono" font-size="9.5">2 FILES · ~50 KB · 0 DEPS</text>
        <text x="356" y="254" fill="rgba(244,242,238,0.58)" font-family="JetBrains Mono" font-size="9.5">DISK 4.5M–24M · 22 PARAMS</text>
      </svg>
    `,
    plates: [
      {
        fig: 'FIG 01 · CINEMA SHOWREEL',
        title: '70mm 多视角动态渲染序列',
        caption: '高分辨率渲染画幅以缓动镜头运动循环切换五种空间视角，点击任意画幅可全屏暗室赏析。',
      },
      {
        fig: 'FIG 02 · RELATIVISTIC OPTICS',
        title: '相对论多普勒聚束光学对比与测地线拓扑',
        caption: '左右滑动分割线直观对比关闭/开启相对论效应时的吸积盘亮度不对称与引力红移。',
      },
      {
        fig: 'FIG 03 · ENGINEERING SPECIMEN',
        title: '零依赖 50KB 交付与自适应分辨率',
        caption: '通过滞回自适应缩放保持笔记本端 60fps 丝滑渲染，并支持单帧全分辨截图与 URL 参数分享。',
      },
    ],
    highlights: [
      { label: '交付体积 / 依赖', value: '50 KB · 0' },
      { label: '可调实时参数', value: '22 + 6 预设' },
      { label: '实测渲染帧率', value: '60 FPS' },
    ],
    externalLinks: {
      liveUrl: 'https://fo9c.github.io/WebGL-Black-Hole/',
      repoUrl: 'https://github.com/fo9c/WebGL-Black-Hole',
    },
    motionReel: [
      {
        src: '/assets/black-hole/hero.jpg',
        num: '01',
        labelEn: 'Schwarzschild Horizon',
        labelZh: '史瓦西视界 · 默认视角',
        captionEn: 'Per-pixel geodesic ray bending around the photon sphere with turbulent volumetric gas.',
        captionZh: '每像素沿史瓦西度规精确积分，自然涌现上方翻折光弧、下方次像与贴边光子环。',
        drift: 'zoom-in',
      },
      {
        src: '/assets/black-hole/cinematic.jpg',
        num: '02',
        labelEn: 'Cinematic Close-Up',
        labelZh: '电影构图 · 倾角 -62°',
        captionEn: 'Close-range tilted camera slicing diagonally across the glowing volumetric accretion plane.',
        captionZh: '近距离大倾斜电影构图，斜切发光体积吸积盘，凸显深空巨构的压迫尺度感。',
        drift: 'pan-diag',
      },
      {
        src: '/assets/black-hole/edge-on.jpg',
        num: '03',
        labelEn: 'Equatorial Edge-On',
        labelZh: '赤道平视 · 0.5°',
        captionEn: 'True 3D volumetric thickness prevents the disk from collapsing into a flat razor line.',
        captionZh: '具备真实参差厚度的体积尘埃盘，即便在 0.5° 赤道平视下依然呈现立体纵深。',
        drift: 'pan-horizon',
      },
      {
        src: '/assets/black-hole/top-down.jpg',
        num: '04',
        labelEn: 'Polar Top-Down',
        labelZh: '极轴俯视 · 62°',
        captionEn: 'Turbulent luminous inner plasma transitioning into illuminated dark outer dust filaments.',
        captionZh: '高俯仰角俯瞰内区自发光湍流团块与外圈被照亮的暗色尘埃丝状纹理。',
        drift: 'zoom-deep',
      },
      {
        src: '/assets/black-hole/relativistic.jpg',
        num: '05',
        labelEn: 'Relativistic Beaming',
        labelZh: '相对论多普勒聚束',
        captionEn: 'Approaching gas intensifies via relativistic beaming while receding plasma redshifts and dims.',
        captionZh: '开启 100% 相对论效应：迎向观测者一侧剧烈增亮蓝移，背离侧发生引力红移衰减。',
        drift: 'pan-right',
      },
    ],
    opticalCompare: {
      beforeSrc: '/assets/black-hole/hero.jpg',
      afterSrc: '/assets/black-hole/relativistic.jpg',
      beforeLabelEn: 'SYMMETRIC · 0%',
      beforeLabelZh: '默认光场 · 0%',
      afterLabelEn: 'DOPPLER BEAMING · 100%',
      afterLabelZh: '相对论聚束 · 100%',
      captionEn: 'Drag or hover across the event horizon to compare symmetric emission vs. relativistic Doppler beaming.',
      captionZh: '横向滑动光标，在同机位下对比对称辐射与相对论多普勒聚束效应。',
    },
    monographGallery: [
      {
        src: '/assets/black-hole/cinematic.jpg',
        fig: 'PLATE A · CINEMATIC',
        titleEn: 'Tilted Horizon Close-Up',
        titleZh: '大倾角近距电影构图',
        spec: 'DIST 22M · ROLL -62° · YAW -8°',
      },
      {
        src: '/assets/black-hole/top-down.jpg',
        fig: 'PLATE B · TOP-DOWN',
        titleEn: 'Volumetric Turbulence Field',
        titleZh: '极轴俯视体积湍流场',
        spec: 'ELEV 62° · DIST 38M · DUST 60%',
      },
      {
        src: '/assets/black-hole/edge-on.jpg',
        fig: 'PLATE C · EDGE-ON',
        titleEn: 'Equatorial Disk Thickness',
        titleZh: '赤道平视三维盘体厚度',
        spec: 'ELEV 0.5° · FOV 34° · PHOTON RING',
      },
      {
        src: '/assets/black-hole/interface.jpg',
        fig: 'PLATE D · INSTRUMENT UI',
        titleEn: '22-Parameter Live Console & URL Sync',
        titleZh: '22 项参数面板与链接分享系统',
        spec: '22 SLIDERS · 6 PRESETS · FPS GRAPH',
      },
    ],
  },
  {
    id: 'relay-agent',
    num: '02',
    slug: 'relay-agent-studio',
    title: 'Relay Agent Studio',
    subtitle: '多智能体拓扑编排与毫秒级断点回放工作台',
    category: 'agentic',
    categoryLabel: 'Agentic Apps',
    year: '2026',
    date: '2026-02-11',
    role: 'Product Design & Architecture',
    scopeLines: ['Agentic Apps', 'Product Design & Architecture'],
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
    palette: ['#16171A', '#FFFFFF', '#22C55E'],
    blueprintTitle: 'Multi-Agent DAG Signal Topology',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#16171A"/>
        <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
          <path d="M0 70H560M0 140H560M0 210H560M112 0V280M224 0V280M336 0V280M448 0V280"/>
        </g>
        <path d="M126 140 C175 140, 175 78, 224 78" stroke="#22C55E" stroke-width="1.8"/>
        <path d="M126 140 C175 140, 175 202, 224 202" stroke="rgba(255,255,255,0.42)" stroke-width="1.4" stroke-dasharray="4 4"/>
        <path d="M336 78 C382 78, 382 140, 424 140" stroke="#22C55E" stroke-width="1.8"/>
        <path d="M336 202 C382 202, 382 140, 424 140" stroke="rgba(255,255,255,0.42)" stroke-width="1.4"/>
        <rect x="28" y="114" width="98" height="52" fill="#1D1F24" stroke="rgba(255,255,255,0.24)"/>
        <text x="42" y="136" fill="#22C55E" font-family="JetBrains Mono" font-size="9">01 · TRIGGER</text>
        <text x="42" y="153" fill="#FFFFFF" font-family="Inter" font-size="11">Intent Router</text>
        <rect x="224" y="52" width="112" height="52" fill="#1D1F24" stroke="#22C55E"/>
        <text x="238" y="74" fill="#22C55E" font-family="JetBrains Mono" font-size="9">02A · PLANNER</text>
        <text x="238" y="91" fill="#FFFFFF" font-family="Inter" font-size="11">Tool Synthesis</text>
        <rect x="224" y="176" width="112" height="52" fill="#1D1F24" stroke="rgba(255,255,255,0.22)"/>
        <text x="238" y="198" fill="rgba(255,255,255,0.55)" font-family="JetBrains Mono" font-size="9">02B · CRITIC</text>
        <text x="238" y="215" fill="#FFFFFF" font-family="Inter" font-size="11">Schema Verify</text>
        <rect x="424" y="114" width="108" height="52" fill="#1D1F24" stroke="rgba(255,255,255,0.34)"/>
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
    num: '03',
    slug: 'canvasos-spatial-ai',
    title: 'CanvasOS · Spatial AI',
    subtitle: '超越垂直聊天框的无限画布 AI 协同工作台',
    category: 'agentic',
    categoryLabel: 'Agentic Apps',
    year: '2026',
    date: '2026-01-24',
    role: 'Design & Engineering',
    scopeLines: ['Agentic Apps', 'Spatial Design & Engineering'],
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
    palette: ['#FFFFFF', '#16171A', '#22C55E'],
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
        <text x="104" y="128" fill="#16171A" font-family="Inter" font-size="11.5" font-weight="600">Product Spec v3</text>
        <rect x="256" y="84" width="198" height="128" fill="#16171A"/>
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
    num: '04',
    slug: 'oasis-northern-frontier',
    title: 'OASIS: Northern Frontier',
    subtitle: '2.7MB 实时 120fps 粗野主义极寒建筑 WebGL 官网空间',
    category: 'websites',
    categoryLabel: 'Websites',
    year: '2026',
    date: '2026-01-09',
    role: 'Worldbuilding, Shaders & 3D Pipeline',
    scopeLines: ['Websites', 'Worldbuilding & 3D Shaders'],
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
    palette: ['#16171A', '#EAEAEA', '#22C55E'],
    blueprintTitle: '2.7 MB Asset Delivery & Single-Pass Fog Pipeline',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#16171A"/>
        <text x="32" y="42" fill="#22C55E" font-family="JetBrains Mono" font-size="10">DELIVERY BUDGET BREAKDOWN · TOTAL 2.70 MB</text>
        <rect x="32" y="64" width="496" height="28" fill="#141414"/>
        <rect x="32" y="64" width="210" height="28" fill="#FFFFFF"/>
        <rect x="246" y="64" width="168" height="28" fill="#4A4A4A"/>
        <rect x="418" y="64" width="110" height="28" fill="#22C55E"/>
        <text x="42" y="82" fill="#000000" font-family="JetBrains Mono" font-size="10" font-weight="600">KTX2 GI LIGHTMAPS 1.15 MB</text>
        <text x="256" y="82" fill="#FFFFFF" font-family="JetBrains Mono" font-size="10">DRACO MESH 0.92 MB</text>
        <text x="426" y="82" fill="#000000" font-family="JetBrains Mono" font-size="10" font-weight="600">GLSL 0.63 MB</text>
        <g transform="translate(32,128)">
          <rect width="154" height="114" fill="#1D1F24" stroke="rgba(255,255,255,0.14)"/>
          <text x="14" y="26" fill="rgba(255,255,255,0.5)" font-family="JetBrains Mono" font-size="9">PASS 01</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">Baked GI Mesh</text>
          <text x="14" y="74" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">Zero dynamic shadow</text>
          <text x="14" y="92" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">draw calls at runtime</text>
        </g>
        <g transform="translate(203,128)">
          <rect width="154" height="114" fill="#1D1F24" stroke="#22C55E"/>
          <text x="14" y="26" fill="#22C55E" font-family="JetBrains Mono" font-size="9">PASS 02</text>
          <text x="14" y="48" fill="#FFFFFF" font-family="Inter" font-size="13" font-weight="600">Depth Volume Fog</text>
          <text x="14" y="74" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">Single fragment pass</text>
          <text x="14" y="92" fill="rgba(255,255,255,0.65)" font-family="Inter" font-size="11">with pointer parallax</text>
        </g>
        <g transform="translate(374,128)">
          <rect width="154" height="114" fill="#1D1F24" stroke="rgba(255,255,255,0.14)"/>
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
    num: '05',
    slug: 'chronos-kinetic-ui',
    title: 'Chronos Kinetic UI',
    subtitle: '临界阻尼弹簧与零跳变打断的物理动效软件内核',
    category: 'software',
    categoryLabel: 'Software',
    year: '2025',
    date: '2025-11-14',
    role: 'Design Systems & Motion Engine',
    scopeLines: ['Software', 'Design Systems & Motion'],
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
    palette: ['#16171A', '#EFEFEF', '#22C55E'],
    blueprintTitle: 'Critically Damped Spring vs Linear Easing Response',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#16171A"/>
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
    num: '06',
    slug: 'glyph-optical-kernel',
    title: 'Glyph Optical Kernel',
    subtitle: '面向品牌数字空间的实时字符语法与光学折射渲染引擎',
    category: 'websites',
    categoryLabel: 'Websites',
    year: '2026',
    date: '2026-02-28',
    role: 'Shader Author & Creative Coding',
    scopeLines: ['Websites', 'Shader Author & Creative Code'],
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
    palette: ['#16171A', '#FFFFFF', '#22C55E'],
    blueprintTitle: 'Luminance -> Sobel Gradient -> Glyph Density Mapping',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#16171A"/>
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
    num: '07',
    slug: 'field-h3-pocket-synth-os',
    title: 'Field-H3 Pocket Synth OS',
    subtitle: '工业掌机三维数字孪生与单色 OLED 仪器软件系统',
    category: 'software',
    categoryLabel: 'Software',
    year: '2026',
    date: '2026-03-04',
    role: 'Industrial 3D, Embedded UI & Web Audio',
    scopeLines: ['Software', 'Industrial 3D & Embedded UI'],
    status: 'Hardware Prototype',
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
    palette: ['#16171A', '#EAEAEA', '#22C55E'],
    blueprintTitle: 'CNC Enclosure Tolerances & OLED Interface Stack',
    blueprintSvg: `
      <svg viewBox="0 0 560 280" fill="none" xmlns="http://www.w3.org/2000/svg" class="ws-bp-svg">
        <rect width="560" height="280" fill="#16171A"/>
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
  '#case-00': 'webgl-black-hole',
  '#case-bh': 'webgl-black-hole',
  '#case-01': 'oasis-frontier',
  '#case-02': 'canvas-spatial-saas',
  '#case-03': 'glyph-optical',
  '#case-04': 'chronos-kinetic',
  '#case-06': 'relay-agent',
};

function filterWorks(cat: ProductCategory): WorkItem[] {
  return cat === 'all' ? WORKS : WORKS.filter((w) => w.category === cat);
}

function stripInlinePlateRefs(text: string): string {
  return text
    .replace(/\[\[\d:([^\]]+)\]\]/g, '$1')
    .replace(/([\u4e00-\u9fff])\s+([\u4e00-\u9fff（])/g, '$1$2')
    .replace(/([\u4e00-\u9fff）])\s+([\u4e00-\u9fff])/g, '$1$2');
}

function formatShortUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function getCompactBodyParagraph(item: WorkItem): string {
  const cleaned = item.narrative.map((p) => stripInlinePlateRefs(p).trim()).filter(Boolean);
  if (cleaned.length === 0) return '';
  // Combine first two key sentences cleanly so single-screen vertical height stays strictly bounded
  const primary = cleaned[1] || cleaned[0];
  const secondary = cleaned[2] || '';
  const merged = secondary && primary.length < 78 ? `${primary} ${secondary}` : primary;
  return merged;
}

function getLang(): 'en' | 'zh' {
  const fromApi = window.FO9C?.getLang?.();
  if (fromApi === 'en' || fromApi === 'zh') return fromApi;
  return document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en';
}

function renderFilterNav(activeCat: ProductCategory, light = false): string {
  const isZh = getLang() === 'zh';
  const cls = light ? 'wk-filter-btn is-light' : 'wk-filter-btn';
  return `
    <nav class="wk-filter-nav" role="tablist" aria-label="Filter works by discipline">
      ${CATEGORIES.map((c) => {
        const count = String(filterWorks(c.id).length).padStart(2, '0');
        const act = c.id === activeCat ? ' is-active' : '';
        return `
          <button type="button" role="tab" aria-selected="${c.id === activeCat ? 'true' : 'false'}" class="${cls}${act}" data-ws-cat="${c.id}">
            <span>${isZh ? c.labelZh : c.labelEn}</span>
            <sup class="ws-mono">${count}</sup>
          </button>
        `;
      }).join('')}
    </nav>
  `;
}

function renderPortfolioHeader(activeCat: ProductCategory, light = false): string {
  const isZh = getLang() === 'zh';
  const list = filterWorks(activeCat);
  const countStr = String(list.length).padStart(2, '0');
  const activePillar = PRACTICE_PILLARS.find((p) => p.id === activeCat);
  const heading = activePillar
    ? `${activePillar.num}. ${isZh ? activePillar.titleZh : activePillar.titleEn}`
    : isZh
      ? '全部精选作品'
      : 'Selected Works';
  const kicker = activePillar
    ? isZh
      ? `精选作品集 · 已筛选 ${countStr} 件`
      : `Selected Portfolio · ${countStr} Works in Discipline`
    : isZh
      ? `精选作品集 · 01 — 0${WORKS.length}`
      : `Selected Portfolio · 01 — 0${WORKS.length}`;

  return `
    <header class="wk-folio-head${light ? ' is-light' : ''}" id="wk-portfolio-anchor">
      <div class="wk-folio-left">
        <span class="ws-mono wk-folio-kicker">${kicker}</span>
        <h2 class="wk-folio-title">${heading}</h2>
      </div>
      <div class="wk-folio-right">
        ${renderFilterNav(activeCat, light)}
      </div>
    </header>
  `;
}

function renderPracticeSection(activeCat: ProductCategory): string {
  const isZh = getLang() === 'zh';
  const totalStr = String(WORKS.length).padStart(2, '0');

  return `
    <section class="wk-practice" id="wk-practice-section" aria-label="${isZh ? '核心方向介绍' : 'Practice Disciplines'}">
      <div class="wk-wrap">
        <header class="wk-practice-head">
          <div class="wk-practice-lead-col">
            <span class="ws-mono wk-practice-eyebrow">
              ${isZh ? '核心方向与作品目录 · 2024 – 2026' : 'Practice & Selected Works · 2024 – 2026'}
            </span>
            <h1 class="wk-practice-title">
              ${isZh ? '网站、软件与 Agentic 应用。' : 'Websites, Software & Agentic Apps.'}
            </h1>
          </div>
          <div class="wk-practice-intro-col">
            <p class="wk-practice-desc">
              ${
                isZh
                  ? '我的创作围绕三条彼此贯通的主线展开：兼具叙事张力的品牌网站、以精密仪器标准打磨的软件工具，以及真正面向真实工作流的 AI 原生 Agentic 应用。'
                  : 'Three connected surfaces where editorial craft meets systems engineering — expressive web flagships, tactile software instruments, and AI-native agentic applications.'
              }
            </p>
            <button type="button" class="wk-practice-jump ws-mono" id="wk-jump-portfolio">
              <span>${isZh ? `直达下方 ${totalStr} 件真实作品` : `Explore ${totalStr} Realized Works`}</span>
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </header>

        <div class="wk-pillars-grid" role="list" aria-label="${isZh ? '三大产品方向' : 'Three core disciplines'}">
          ${PRACTICE_PILLARS.map((pillar) => {
            const count = String(filterWorks(pillar.id).length).padStart(2, '0');
            const isSelected = activeCat === pillar.id;
            const actionLabel = isSelected
              ? isZh
                ? '当前已筛选 · 点击恢复全部 ↺'
                : 'Active Filter · Show All ↺'
              : isZh
                ? `查看该方向作品 (${count}) ↓`
                : `Filter ${pillar.titleEn} (${count}) ↓`;

            return `
              <article
                class="wk-pillar${isSelected ? ' is-selected' : ''}"
                role="button"
                tabindex="0"
                data-pillar-cat="${pillar.id}"
                aria-pressed="${isSelected ? 'true' : 'false'}"
                aria-label="${isZh ? `${pillar.num}. ${pillar.titleZh}` : `${pillar.num}. ${pillar.titleEn}`}"
              >
                <div class="wk-pillar-top ws-mono">
                  <span class="wk-pillar-num">${pillar.num}</span>
                  <span class="wk-pillar-count">${isZh ? `${count} 件精选作品` : `${count} Selected Works`}</span>
                </div>

                <div class="wk-pillar-schematic">
                  ${pillar.schematicSvg}
                </div>

                <div class="wk-pillar-body">
                  <h2 class="wk-pillar-title">${isZh ? pillar.titleZh : pillar.titleEn}</h2>
                  <p class="wk-pillar-sub">${isZh ? pillar.subZh : pillar.subEn}</p>
                  <p class="wk-pillar-desc">${isZh ? pillar.descZh : pillar.descEn}</p>
                </div>

                <div class="wk-pillar-specs">
                  <div class="wk-pillar-spec-row">
                    <span class="ws-mono wk-pillar-spec-key">${isZh ? '核心维度' : 'Focus'}</span>
                    <span class="wk-pillar-spec-val">${isZh ? pillar.focusZh : pillar.focusEn}</span>
                  </div>
                  <div class="wk-pillar-spec-row">
                    <span class="ws-mono wk-pillar-spec-key">${isZh ? '代表作品' : 'Archive'}</span>
                    <span class="wk-pillar-spec-val">${pillar.featured}</span>
                  </div>
                </div>

                <div class="wk-pillar-foot ws-mono">
                  <span>${actionLabel}</span>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>
  `;
}

// =========================================================================
// SHARED CASE STUDY DETAIL VIEW (APPROVED LEFT DOSSIER + TIGHT SHARP RIGHT GALLERY)
// Art-directed 70mm Cinema Showreel, pixel-aligned Optical Split-Curtain,
// 2x2 Monograph Plates, and Fullscreen Darkroom HD Lightbox (zero embedded iframes)
// =========================================================================
function renderCaseStudyView(
  stage: HTMLElement,
  item: WorkItem,
  onBack: () => void,
  onSelectProject: (id: string) => void
): () => void {
  const isZh = getLang() === 'zh';
  const currentIdx = WORKS.findIndex((w) => w.id === item.id);
  const recommendedWorks: WorkItem[] = [];
  for (let offset = 1; offset <= 3; offset += 1) {
    const candidate = WORKS[(currentIdx + offset) % WORKS.length];
    if (candidate && candidate.id !== item.id) {
      recommendedWorks.push(candidate);
    }
  }

  const prevWork = WORKS[(currentIdx - 1 + WORKS.length) % WORKS.length];
  const nextWork = WORKS[(currentIdx + 1) % WORKS.length];

  // Clean, single-viewport uninterrupted narrative (zero inline jump links or superscripts)
  const leadParagraph = item.summary;
  const bodyParagraph = getCompactBodyParagraph(item);

  // Unified gallery dataset for Fullscreen Darkroom Lightbox
  const lightboxItems: Array<{ src: string; title: string; spec: string }> = [];
  if (item.motionReel && item.motionReel.length > 0) {
    item.motionReel.forEach((f) => {
      lightboxItems.push({
        src: f.src,
        title: isZh ? f.labelZh : f.labelEn,
        spec: isZh ? f.captionZh : f.captionEn,
      });
    });
  }
  if (item.monographGallery) {
    item.monographGallery.forEach((g) => {
      if (!lightboxItems.some((x) => x.src === g.src)) {
        lightboxItems.push({
          src: g.src,
          title: isZh ? g.titleZh : g.titleEn,
          spec: g.spec,
        });
      }
    });
  }
  if (lightboxItems.length === 0) {
    lightboxItems.push(
      { src: item.heroImage, title: item.title, spec: `${item.categoryLabel} · ${item.year}` },
      { src: item.secondaryImage, title: `${item.title} — Companion`, spec: item.metric }
    );
  }

  const linkRowValueHtml = item.externalLinks
    ? `
      <div class="ws-spec-links">
        <a href="${item.externalLinks.liveUrl}" target="_blank" rel="noopener noreferrer" class="ws-spec-link">
          <span>${formatShortUrl(item.externalLinks.liveUrl)}</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a href="${item.externalLinks.repoUrl}" target="_blank" rel="noopener noreferrer" class="ws-spec-link">
          <span>GitHub</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    `
    : `
      <div class="ws-spec-links">
        <button type="button" class="ws-spec-btn" data-open-lightbox>
          <span>${isZh ? '暗室大图' : 'Inspect'}</span>
          <span aria-hidden="true">⤢</span>
        </button>
      </div>
    `;

  const scopeValueHtml = `
    <div class="ws-spec-stack">
      ${item.scopeLines.map((line) => `<span>${line}</span>`).join('')}
    </div>
  `;

  // PLATE 01: Full-Bleed 70mm Editorial Cinema Showreel (high-res animated motion loop)
  const plate1Html =
    item.motionReel && item.motionReel.length > 0
      ? `
        <figure class="ws-plate" id="ws-plate-1">
          <div class="ws-cinema-shell" id="ws-cinema-reel">
            <div class="ws-cinema-stage" id="ws-cinema-stage">
              ${item.motionReel
                .map(
                  (frame, idx) => `
                <img
                  src="${frame.src}"
                  alt="${item.title} — ${frame.labelEn}"
                  class="ws-cinema-img is-drift-${frame.drift}${idx === 0 ? ' is-active' : ''}"
                  data-cinema-idx="${idx}"
                />
              `
                )
                .join('')}
              <div class="ws-cinema-vignette" aria-hidden="true"></div>
              <button
                type="button"
                class="ws-cinema-expand ws-mono"
                id="ws-cinema-expand"
                aria-label="${isZh ? '全屏查看高清画幅' : 'Inspect fullscreen plate'}"
              >
                <span>${isZh ? '全屏赏析' : 'INSPECT'}</span>
                <span aria-hidden="true">⤢</span>
              </button>
              <div class="ws-cinema-progress" aria-hidden="true">
                <div class="ws-cinema-progress-fill" id="ws-cinema-progress-fill"></div>
              </div>
            </div>

            <figcaption class="ws-cinema-bar">
              <div class="ws-cinema-info">
                <div class="ws-cinema-meta ws-mono">
                  <span class="ws-cinema-seq" id="ws-cinema-seq">01 / 0${item.motionReel.length}</span>
                  <span aria-hidden="true">·</span>
                  <span class="ws-cinema-title" id="ws-cinema-title">${isZh ? item.motionReel[0].labelZh : item.motionReel[0].labelEn}</span>
                </div>
                <p class="ws-cinema-caption" id="ws-cinema-caption">${isZh ? item.motionReel[0].captionZh : item.motionReel[0].captionEn}</p>
              </div>

              <div class="ws-cinema-controls ws-mono">
                <div class="ws-cinema-ticks" role="tablist" aria-label="Select cinema showreel chapter">
                  ${item.motionReel
                    .map(
                      (frame, idx) => `
                    <button
                      type="button"
                      role="tab"
                      aria-selected="${idx === 0 ? 'true' : 'false'}"
                      class="ws-cinema-tick${idx === 0 ? ' is-active' : ''}"
                      data-cinema-select="${idx}"
                    >${frame.num}</button>
                  `
                    )
                    .join('')}
                </div>
                <button type="button" class="ws-cinema-pause" id="ws-cinema-pause">${isZh ? '暂停' : 'Pause'}</button>
              </div>
            </figcaption>
          </div>
        </figure>
      `
      : `
        <figure class="ws-plate" id="ws-plate-1">
          <div class="ws-plate-img-frame">
            <img src="${item.heroImage}" alt="${item.title} studio hero showcase" />
          </div>
        </figure>
      `;

  // PLATE 02 LEFT: Interactive Relativistic Optical Split-Curtain Comparator
  const plate2LeftHtml = item.opticalCompare
    ? `
      <div class="ws-compare-frame" id="ws-optical-compare">
        <div class="ws-compare-stage" id="ws-compare-stage">
          <img
            src="${item.opticalCompare.beforeSrc}"
            alt="${item.opticalCompare.beforeLabelEn}"
            class="ws-compare-img ws-compare-before"
            draggable="false"
          />
          <img
            src="${item.opticalCompare.afterSrc}"
            alt="${item.opticalCompare.afterLabelEn}"
            class="ws-compare-img ws-compare-after"
            id="ws-compare-after"
            draggable="false"
          />
          <div class="ws-compare-divider" id="ws-compare-divider" aria-hidden="true">
            <span class="ws-compare-knob ws-mono">⇄</span>
          </div>
          <div class="ws-compare-labels ws-mono">
            <span>${isZh ? item.opticalCompare.beforeLabelZh : item.opticalCompare.beforeLabelEn}</span>
            <span>${isZh ? item.opticalCompare.afterLabelZh : item.opticalCompare.afterLabelEn}</span>
          </div>
        </div>
        <div class="ws-compare-foot">
          <span class="ws-mono ws-compare-kicker">${isZh ? '光学剖面对比' : 'OPTICAL SPLIT'}</span>
          <span class="ws-compare-note">${isZh ? item.opticalCompare.captionZh : item.opticalCompare.captionEn}</span>
        </div>
      </div>
    `
    : `
      <div class="ws-macro-frame">
        <img src="${item.heroImage}" alt="${item.title} macro detail view" class="ws-macro-zoom" />
      </div>
    `;

  // PLATE 04: 2x2 Curated HD Exhibition Monograph Grid (Click any plate for Fullscreen Darkroom Lightbox)
  const plate4Html =
    item.monographGallery && item.monographGallery.length > 0
      ? `
        <section class="ws-plate" id="ws-plate-4">
          <div class="ws-mono-gallery">
            <div class="ws-mono-gallery-head ws-mono">
              <span>${isZh ? '全视角高清渲染图集与 22 项参数控制台' : 'CURATED HIGH-RESOLUTION RENDER MONOGRAPH'}</span>
              <span>${isZh ? '点击任意画幅进入暗室大图' : 'CLICK ANY PLATE TO INSPECT'}</span>
            </div>
            <div class="ws-mono-grid">
              ${item.monographGallery
                .map(
                  (g) => `
                <button
                  type="button"
                  class="ws-mono-card"
                  data-lightbox-src="${g.src}"
                  aria-label="${isZh ? g.titleZh : g.titleEn}"
                >
                  <div class="ws-mono-img-wrap">
                    <img src="${g.src}" alt="${g.titleEn}" loading="lazy" />
                    <span class="ws-mono-zoom-hint ws-mono" aria-hidden="true">⤢</span>
                  </div>
                  <div class="ws-mono-card-meta">
                    <div class="ws-mono-card-top ws-mono">
                      <span>${g.fig}</span>
                      <span>${g.spec}</span>
                    </div>
                    <h3>${isZh ? g.titleZh : g.titleEn}</h3>
                  </div>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      `
      : `
        <figure class="ws-plate" id="ws-plate-4">
          <div class="ws-plate-img-frame">
            <img src="${item.secondaryImage}" alt="${item.title} companion studio visual" />
          </div>
        </figure>
      `;

  stage.innerHTML = `
    <div class="ws-case" id="ws-case-root">
      <div class="ws-case-shell">
        <aside class="ws-case-left" aria-label="Project overview and specifications">
          <div class="ws-case-sticky">
            <div class="ws-top-bar">
              <button type="button" class="ws-back-link" id="ws-case-back">
                <span aria-hidden="true">←</span>
                <span>${isZh ? '所有项目' : 'All Works'}</span>
              </button>
              <div class="ws-top-nav">
                <button type="button" class="ws-nav-arrow" data-open-work="${prevWork.id}" aria-label="${isZh ? '上一个作品' : 'Previous work'}" title="${prevWork.title}">←</button>
                <span class="ws-nav-idx ws-mono">${item.num} / 0${WORKS.length}</span>
                <button type="button" class="ws-nav-arrow" data-open-work="${nextWork.id}" aria-label="${isZh ? '下一个作品' : 'Next work'}" title="${nextWork.title}">→</button>
              </div>
            </div>

            <div class="ws-title-block">
              <h1 class="ws-case-title">${item.title}</h1>
            </div>

            <dl class="ws-spec-table" aria-label="${isZh ? '项目参数规范' : 'Project specifications'}">
              <div class="ws-spec-row">
                <dt class="ws-spec-key">${isZh ? '项目' : 'Project'}</dt>
                <dd class="ws-spec-val">${item.status}</dd>
              </div>
              <div class="ws-spec-row">
                <dt class="ws-spec-key">${isZh ? '日期' : 'Date'}</dt>
                <dd class="ws-spec-val ws-mono">${item.date}</dd>
              </div>
              <div class="ws-spec-row">
                <dt class="ws-spec-key">${isZh ? '范围' : 'Scope'}</dt>
                <dd class="ws-spec-val">${scopeValueHtml}</dd>
              </div>
              <div class="ws-spec-row">
                <dt class="ws-spec-key">${isZh ? '链接' : 'Link'}</dt>
                <dd class="ws-spec-val">${linkRowValueHtml}</dd>
              </div>
            </dl>

            <div class="ws-narrative-block">
              <p class="ws-prose-lead">${leadParagraph}</p>
              ${bodyParagraph ? `<p class="ws-prose-body">${bodyParagraph}</p>` : ''}
            </div>
          </div>
        </aside>

        <div class="ws-case-right">
          ${plate1Html}

          <section class="ws-plate" id="ws-plate-2">
            <div class="ws-pair-grid">
              ${plate2LeftHtml}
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

          ${plate4Html}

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

  const existingVerDock = document.getElementById('ws-case-ver-dock');
  if (existingVerDock) existingVerDock.remove();

  // Fullscreen Darkroom HD Lightbox (Pure photography/render inspection)
  let lightboxEl: HTMLElement | null = null;
  let lightboxIdx = 0;

  const closeLightbox = () => {
    if (!lightboxEl) return;
    lightboxEl.remove();
    lightboxEl = null;
    document.body.style.overflow = '';
  };

  const renderLightboxFrame = () => {
    if (!lightboxEl || lightboxItems.length === 0) return;
    const cur = lightboxItems[lightboxIdx];
    const imgEl = lightboxEl.querySelector<HTMLImageElement>('#ws-lb-img');
    const titleEl = lightboxEl.querySelector<HTMLElement>('#ws-lb-title');
    const specEl = lightboxEl.querySelector<HTMLElement>('#ws-lb-spec');
    const countEl = lightboxEl.querySelector<HTMLElement>('#ws-lb-count');
    if (imgEl) {
      imgEl.src = cur.src;
      imgEl.alt = cur.title;
    }
    if (titleEl) titleEl.textContent = cur.title;
    if (specEl) specEl.textContent = cur.spec;
    if (countEl) {
      countEl.textContent = `${String(lightboxIdx + 1).padStart(2, '0')} / ${String(lightboxItems.length).padStart(2, '0')}`;
    }
  };

  const openLightboxAt = (indexOrSrc: number | string) => {
    if (lightboxItems.length === 0) return;
    if (typeof indexOrSrc === 'string') {
      const foundIdx = lightboxItems.findIndex((x) => x.src === indexOrSrc);
      lightboxIdx = foundIdx >= 0 ? foundIdx : 0;
    } else {
      lightboxIdx = ((indexOrSrc % lightboxItems.length) + lightboxItems.length) % lightboxItems.length;
    }

    playDetentClick(1.1);
    if (!lightboxEl) {
      const el = document.createElement('div');
      el.className = 'ws-lightbox';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.setAttribute('aria-label', `${item.title} High-Resolution Render Gallery`);
      el.innerHTML = `
        <div class="ws-lb-top ws-mono">
          <span class="ws-lb-brand">${item.title} · <span id="ws-lb-count">01 / 06</span></span>
          <div class="ws-lb-actions">
            <button type="button" class="ws-lb-btn" id="ws-lb-prev" aria-label="Previous plate">←</button>
            <button type="button" class="ws-lb-btn" id="ws-lb-next" aria-label="Next plate">→</button>
            <button type="button" class="ws-lb-btn is-close" id="ws-lb-close">${isZh ? '关闭 (ESC)' : 'Close (ESC)'}</button>
          </div>
        </div>
        <div class="ws-lb-body" id="ws-lb-backdrop">
          <img id="ws-lb-img" src="" alt="" />
        </div>
        <div class="ws-lb-foot">
          <strong id="ws-lb-title"></strong>
          <span class="ws-mono" id="ws-lb-spec"></span>
        </div>
      `;
      document.body.appendChild(el);
      document.body.style.overflow = 'hidden';
      lightboxEl = el;

      el.querySelector('#ws-lb-prev')?.addEventListener('click', () => {
        playDetentClick(1.0);
        lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
        renderLightboxFrame();
      });
      el.querySelector('#ws-lb-next')?.addEventListener('click', () => {
        playDetentClick(1.0);
        lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
        renderLightboxFrame();
      });
      el.querySelector('#ws-lb-close')?.addEventListener('click', () => {
        playDetentClick(0.92);
        closeLightbox();
      });
      el.querySelector('#ws-lb-backdrop')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeLightbox();
      });
    }
    renderLightboxFrame();
  };
  cleanups.push(closeLightbox);

  // Plate 01 — 70mm Editorial Cinema Showreel controller
  let activeCinemaIdx = 0;
  if (item.motionReel && item.motionReel.length > 1) {
    const frames = item.motionReel;
    const imgs = Array.from(stage.querySelectorAll<HTMLImageElement>('.ws-cinema-img'));
    const ticks = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-cinema-select]'));
    const seqEl = stage.querySelector<HTMLElement>('#ws-cinema-seq');
    const titleEl = stage.querySelector<HTMLElement>('#ws-cinema-title');
    const captionEl = stage.querySelector<HTMLElement>('#ws-cinema-caption');
    const pauseBtn = stage.querySelector<HTMLButtonElement>('#ws-cinema-pause');
    const expandBtn = stage.querySelector<HTMLButtonElement>('#ws-cinema-expand');
    const progressEl = stage.querySelector<HTMLElement>('#ws-cinema-progress-fill');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const DURATION_MS = 4600;
    let playing = !reducedMotion;
    let elapsed = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const showFrame = (idx: number) => {
      activeCinemaIdx = (idx + frames.length) % frames.length;
      elapsed = 0;
      imgs.forEach((img, i) => {
        const isCur = i === activeCinemaIdx;
        if (isCur) {
          // Restart smooth Ken Burns drift cleanly when a shot enters
          img.classList.remove('is-active');
          void img.offsetWidth;
          img.classList.add('is-active');
        } else {
          img.classList.remove('is-active');
        }
      });
      ticks.forEach((t, i) => {
        const act = i === activeCinemaIdx;
        t.classList.toggle('is-active', act);
        t.setAttribute('aria-selected', act ? 'true' : 'false');
      });
      const f = frames[activeCinemaIdx];
      if (seqEl) seqEl.textContent = `${f.num} / 0${frames.length}`;
      if (titleEl) titleEl.textContent = isZh ? f.labelZh : f.labelEn;
      if (captionEl) captionEl.textContent = isZh ? f.captionZh : f.captionEn;
      if (progressEl) progressEl.style.transform = 'scaleX(0)';
    };

    const tickLoop = (now: number) => {
      const dt = Math.min(100, now - lastTs);
      lastTs = now;
      if (playing && !lightboxEl) {
        elapsed += dt;
        const pct = Math.min(1, elapsed / DURATION_MS);
        if (progressEl) progressEl.style.transform = `scaleX(${pct.toFixed(4)})`;
        if (elapsed >= DURATION_MS) {
          showFrame(activeCinemaIdx + 1);
        }
      }
      rafId = requestAnimationFrame(tickLoop);
    };

    ticks.forEach((t) => {
      const fn = () => {
        playDetentClick(1.04);
        showFrame(Number(t.dataset.cinemaSelect) || 0);
      };
      t.addEventListener('click', fn);
      cleanups.push(() => t.removeEventListener('click', fn));
    });

    if (pauseBtn) {
      pauseBtn.textContent = playing ? (isZh ? '暂停' : 'Pause') : isZh ? '播放' : 'Play';
      const fn = () => {
        playing = !playing;
        playDetentClick(1.0);
        pauseBtn.textContent = playing ? (isZh ? '暂停' : 'Pause') : isZh ? '播放' : 'Play';
        stage.querySelector('#ws-cinema-reel')?.classList.toggle('is-paused', !playing);
      };
      pauseBtn.addEventListener('click', fn);
      cleanups.push(() => pauseBtn.removeEventListener('click', fn));
    }

    if (expandBtn) {
      const fn = () => openLightboxAt(activeCinemaIdx);
      expandBtn.addEventListener('click', fn);
      cleanups.push(() => expandBtn.removeEventListener('click', fn));
    }

    rafId = requestAnimationFrame(tickLoop);
    cleanups.push(() => cancelAnimationFrame(rafId));
  }

  // Left dossier lightbox trigger buttons & Plate 04 monograph cards
  stage.querySelectorAll<HTMLButtonElement>('[data-open-lightbox]').forEach((btn) => {
    const fn = () => openLightboxAt(activeCinemaIdx);
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  stage.querySelectorAll<HTMLButtonElement>('[data-lightbox-src]').forEach((card) => {
    const fn = () => {
      const src = card.dataset.lightboxSrc;
      if (src) openLightboxAt(src);
    };
    card.addEventListener('click', fn);
    cleanups.push(() => card.removeEventListener('click', fn));
  });

  // Plate 02 Left — Interactive Relativistic Optical Split-Curtain
  const compareStage = stage.querySelector<HTMLElement>('#ws-compare-stage');
  const compareAfter = stage.querySelector<HTMLElement>('#ws-compare-after');
  const compareDivider = stage.querySelector<HTMLElement>('#ws-compare-divider');
  if (compareStage && compareAfter && compareDivider) {
    let pct = 52;
    let userTouched = false;
    let dragging = false;
    let idleRaf = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applySplit = (nextPct: number) => {
      pct = Math.max(4, Math.min(96, nextPct));
      compareAfter.style.clipPath = `inset(0 0 0 ${pct.toFixed(2)}%)`;
      compareDivider.style.left = `${pct.toFixed(2)}%`;
    };

    const setFromClientX = (clientX: number) => {
      const rect = compareStage.getBoundingClientRect();
      if (rect.width <= 0) return;
      userTouched = true;
      applySplit(((clientX - rect.left) / rect.width) * 100);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      compareStage.setPointerCapture(e.pointerId);
      setFromClientX(e.clientX);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging || e.pointerType === 'mouse') {
        setFromClientX(e.clientX);
      }
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (compareStage.hasPointerCapture(e.pointerId)) {
        compareStage.releasePointerCapture(e.pointerId);
      }
    };

    compareStage.addEventListener('pointerdown', onDown);
    compareStage.addEventListener('pointermove', onMove);
    compareStage.addEventListener('pointerup', onUp);
    compareStage.addEventListener('pointercancel', onUp);
    cleanups.push(() => {
      compareStage.removeEventListener('pointerdown', onDown);
      compareStage.removeEventListener('pointermove', onMove);
      compareStage.removeEventListener('pointerup', onUp);
      compareStage.removeEventListener('pointercancel', onUp);
    });

    applySplit(52);
    if (!reducedMotion) {
      const t0 = performance.now();
      const breathe = (now: number) => {
        if (userTouched) return;
        const t = (now - t0) * 0.0011;
        applySplit(50 + Math.sin(t) * 26);
        idleRaf = requestAnimationFrame(breathe);
      };
      idleRaf = requestAnimationFrame(breathe);
      cleanups.push(() => cancelAnimationFrame(idleRaf));
    }
  }

  const onKey = (e: KeyboardEvent) => {
    if (lightboxEl) {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        lightboxIdx = (lightboxIdx + 1) % lightboxItems.length;
        renderLightboxFrame();
      } else if (e.key === 'ArrowLeft') {
        lightboxIdx = (lightboxIdx - 1 + lightboxItems.length) % lightboxItems.length;
        renderLightboxFrame();
      }
      return;
    }
    if (e.key === 'Escape') {
      onBack();
    }
  };
  window.addEventListener('keydown', onKey);
  cleanups.push(() => window.removeEventListener('keydown', onKey));

  return () => {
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
        ${renderPortfolioHeader(activeCat, false)}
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
        ${renderPortfolioHeader(activeCat, false)}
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
        ${renderPortfolioHeader(activeCat, true)}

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
// SCHEME 04 — FULL-BLEED ARCHITECTURAL CHAPTERS (Matte Dark Charcoal #16171A)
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
        ${renderPortfolioHeader(activeCat, false)}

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

function bindCardMotionPreview(root: HTMLElement): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }
  const cleanups: Array<() => void> = [];
  root.querySelectorAll<HTMLElement>('[data-open-work]').forEach((card) => {
    const id = card.dataset.openWork;
    const item = WORKS.find((w) => w.id === id);
    if (!item?.motionReel || item.motionReel.length === 0) return;

    const img = card.querySelector<HTMLImageElement>('img:not(.wk-ch-img-secondary)');
    if (!img) return;

    const frames = Array.from(new Set([item.heroImage, ...item.motionReel.map((f) => f.src)]));
    let timer = 0;
    let idx = 0;

    const start = () => {
      window.clearInterval(timer);
      idx = 0;
      timer = window.setInterval(() => {
        idx = (idx + 1) % frames.length;
        img.src = frames[idx];
      }, 1150);
    };

    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
      img.src = item.heroImage;
    };

    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
    cleanups.push(() => {
      window.clearInterval(timer);
      card.removeEventListener('mouseenter', start);
      card.removeEventListener('mouseleave', stop);
    });
  });

  return () => cleanups.forEach((fn) => fn());
}

// =========================================================================
// MAIN CONTROLLER (ACT I: THREE CORE DISCIPLINES + ACT II: PORTFOLIO ARCHIVE)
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
  let practiceCleanup: (() => void) | null = null;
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
      if (activeCategory !== 'all') url.searchParams.set('cat', activeCategory);
      else url.searchParams.delete('cat');
      if (activeCaseId) url.searchParams.set('case', activeCaseId);
      else url.searchParams.delete('case');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore sandbox history limits
    }
  };

  const scrollToPortfolio = () => {
    const anchor = document.getElementById('wk-portfolio-anchor') || document.getElementById('wk-portfolio-root');
    if (anchor) {
      const top = anchor.getBoundingClientRect().top + window.scrollY - 54;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const bindPracticeEvents = (practiceRoot: HTMLElement): (() => void) => {
    const cleanups: Array<() => void> = [];

    const jumpBtn = practiceRoot.querySelector<HTMLButtonElement>('#wk-jump-portfolio');
    if (jumpBtn) {
      const onJump = () => {
        playDetentClick(1.02);
        scrollToPortfolio();
      };
      jumpBtn.addEventListener('click', onJump);
      cleanups.push(() => jumpBtn.removeEventListener('click', onJump));
    }

    practiceRoot.querySelectorAll<HTMLElement>('[data-pillar-cat]').forEach((card) => {
      const selectPillar = () => {
        const cat = card.dataset.pillarCat as DisciplineId | undefined;
        if (!cat) return;
        playDetentClick(1.06);
        const togglingOff = activeCategory === cat;
        activeCategory = togglingOff ? 'all' : cat;
        render();
        if (!togglingOff) {
          requestAnimationFrame(scrollToPortfolio);
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPillar();
        }
      };
      card.addEventListener('click', selectPillar);
      card.addEventListener('keydown', onKey);
      cleanups.push(() => {
        card.removeEventListener('click', selectPillar);
        card.removeEventListener('keydown', onKey);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  };

  const render = () => {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    if (practiceCleanup) {
      practiceCleanup();
      practiceCleanup = null;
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

    // Two-Act Architectural Composition:
    // Act I: Three Core Practice Disciplines (Websites / Software / Agentic Apps)
    // Act II: Realized Works Portfolio Archive
    stage.innerHTML = `
      <div id="wk-practice-root">${renderPracticeSection(activeCategory)}</div>
      <div id="wk-portfolio-root"></div>
    `;

    const practiceRoot = stage.querySelector<HTMLElement>('#wk-practice-root');
    const portfolioRoot = stage.querySelector<HTMLElement>('#wk-portfolio-root');
    if (practiceRoot) {
      practiceCleanup = bindPracticeEvents(practiceRoot);
    }

    if (portfolioRoot) {
      const handleFilter = (cat: ProductCategory) => {
        activeCategory = cat;
        render();
      };
      const handleOpen = (id: string) => {
        activeCaseId = id;
        render();
      };

      let schemeCleanup: () => void;
      if (activeScheme === 'filmstrip') {
        schemeCleanup = renderFilmstripScheme(portfolioRoot, activeCategory, handleFilter, handleOpen);
      } else if (activeScheme === 'curtains') {
        schemeCleanup = renderCurtainsScheme(portfolioRoot, activeCategory, handleFilter, handleOpen);
      } else if (activeScheme === 'swiss-grid') {
        schemeCleanup = renderSwissGridScheme(portfolioRoot, activeCategory, handleFilter, handleOpen);
      } else {
        schemeCleanup = renderChaptersScheme(portfolioRoot, activeCategory, handleFilter, handleOpen);
      }
      const previewCleanup = bindCardMotionPreview(portfolioRoot);
      activeCleanup = () => {
        previewCleanup();
        schemeCleanup();
      };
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
      render();
      requestAnimationFrame(scrollToPortfolio);
    });
  });

  window.addEventListener('fo9c:langchange', () => {
    render();
  });

  const params = new URLSearchParams(window.location.search);
  const qScheme = params.get('scheme') as WorksSchemeId | null;
  const qCat = params.get('cat') as ProductCategory | null;
  const qCase = params.get('case');
  if (qScheme && SCHEMES.some((s) => s.id === qScheme)) {
    activeScheme = qScheme;
  }
  if (qCat && CATEGORIES.some((c) => c.id === qCat)) {
    activeCategory = qCat;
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
