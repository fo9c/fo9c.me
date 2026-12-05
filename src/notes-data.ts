export type VisualKey =
  | 'halftone'
  | 'spring'
  | 'oasis'
  | 'spatial'
  | 'reflow'
  | 'palette'
  | 'brdf';

export interface NoteCodeBlock {
  label: string;
  raw: string;
  body: string;
}

export interface NoteQuote {
  text: string;
  cite: string;
}

export interface NoteSection {
  id: string;
  num: string;
  heading: string;
  paragraphs: string[];
  code?: NoteCodeBlock;
  quote?: NoteQuote;
}

export interface NoteArticle {
  id: string;
  index: string;
  year: string;
  month: string;
  date: string;
  topic: '视觉工程' | '物理动效' | '三维空间' | '产品与审美';
  readTime: string;
  shortRead: string;
  visualKey: VisualKey;
  coverImage: string;
  coverAlt: string;
  figureTitle: string;
  figureCaption: string;
  metricLabel: string;
  metricValue: string;
  sparkPath: string;
  title: string;
  deck: string;
  sections: NoteSection[];
}

export const NOTES_TOPICS = ['all', '视觉工程', '物理动效', '三维空间', '产品与审美'] as const;
export type NotesTopic = (typeof NOTES_TOPICS)[number];

// Bespoke high-resolution Swiss graphic cover plates (data-URI SVG) for notes 05 & 06
// so all 7 essays have crisp, cohesive studio artwork with zero placeholder boxes.
const REFLOW_COVER_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ECE9E2"/>
      <stop offset="100%" stop-color="#DCD8CE"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E2025"/>
      <stop offset="100%" stop-color="#111215"/>
    </linearGradient>
    <filter id="sh" x="-10%" y="-20%" width="120%" height="160%">
      <feDropShadow dx="0" dy="26" stdDeviation="24" flood-color="#111214" flood-opacity="0.22"/>
    </filter>
  </defs>
  <rect width="1280" height="720" fill="url(#bg)"/>
  <g stroke="#121315" stroke-opacity="0.07" stroke-width="1">
    <line x1="140" y1="0" x2="140" y2="720"/><line x1="360" y1="0" x2="360" y2="720"/>
    <line x1="640" y1="0" x2="640" y2="720"/><line x1="920" y1="0" x2="920" y2="720"/>
    <line x1="1140" y1="0" x2="1140" y2="720"/>
    <line x1="0" y1="180" x2="1280" y2="180"/><line x1="0" y1="360" x2="1280" y2="360"/>
    <line x1="0" y1="540" x2="1280" y2="540"/>
  </g>
  <!-- Outer full-width ghost frame p=0 -->
  <rect x="96" y="196" width="1088" height="328" rx="4" fill="none" stroke="#121315" stroke-opacity="0.18" stroke-dasharray="6 6" stroke-width="1.5"/>
  <!-- Mid transition shell p=0.5 -->
  <rect x="198" y="244" width="884" height="232" rx="44" fill="none" stroke="#121315" stroke-opacity="0.32" stroke-width="1.5"/>
  <!-- Inner solid pill shell p=1.0 -->
  <rect x="304" y="294" width="672" height="132" rx="66" fill="url(#bar)" filter="url(#sh)"/>
  <rect x="305" y="295" width="670" height="130" rx="65" fill="none" stroke="#F3F1EC" stroke-opacity="0.14" stroke-width="1.5"/>
  <!-- Emerald calibration crosshairs -->
  <line x1="304" y1="140" x2="304" y2="580" stroke="#16A34A" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 4"/>
  <line x1="976" y1="140" x2="976" y2="580" stroke="#16A34A" stroke-opacity="0.55" stroke-width="1.2" stroke-dasharray="4 4"/>
  <circle cx="370" cy="360" r="14" fill="none" stroke="#F3F1EC" stroke-opacity="0.72" stroke-width="2"/>
  <line x1="440" y1="360" x2="548" y2="360" stroke="#F3F1EC" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>
  <line x1="590" y1="360" x2="698" y2="360" stroke="#F3F1EC" stroke-opacity="0.35" stroke-width="2" stroke-linecap="round"/>
  <rect x="852" y="346" width="64" height="28" rx="14" fill="#22C55E"/>
  <!-- Corner dimension arrows -->
  <path d="M96 360 L294 360" stroke="#16A34A" stroke-width="1.5"/>
  <path d="M986 360 L1184 360" stroke="#16A34A" stroke-width="1.5"/>
  <circle cx="304" cy="360" r="4" fill="#22C55E"/>
  <circle cx="976" cy="360" r="4" fill="#22C55E"/>
</svg>`)}`;

const PALETTE_COVER_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <defs>
    <filter id="cardSh" x="-10%" y="-10%" width="130%" height="130%">
      <feDropShadow dx="0" dy="22" stdDeviation="22" flood-color="#0B0C0E" flood-opacity="0.28"/>
    </filter>
  </defs>
  <rect width="1280" height="720" fill="#E8E5DD"/>
  <!-- Warm Paper 60% architectural sheet -->
  <rect x="76" y="76" width="680" height="568" rx="6" fill="#F3F1EC" filter="url(#cardSh)"/>
  <line x1="124" y1="548" x2="412" y2="548" stroke="#121315" stroke-opacity="0.16" stroke-width="1.5"/>
  <line x1="124" y1="572" x2="290" y2="572" stroke="#121315" stroke-opacity="0.1" stroke-width="1.5"/>
  <!-- Dark Room 30% obsidian plate -->
  <rect x="596" y="128" width="444" height="464" rx="6" fill="#16171A" filter="url(#cardSh)"/>
  <rect x="597" y="129" width="442" height="462" rx="5" fill="none" stroke="#F3F1EC" stroke-opacity="0.12" stroke-width="1"/>
  <!-- Subtle architectural grid inside dark plate -->
  <g stroke="#F3F1EC" stroke-opacity="0.06" stroke-width="1">
    <line x1="680" y1="128" x2="680" y2="592"/><line x1="780" y1="128" x2="780" y2="592"/>
    <line x1="880" y1="128" x2="880" y2="592"/><line x1="596" y1="260" x2="1040" y2="260"/>
    <line x1="596" y1="390" x2="1040" y2="390"/>
  </g>
  <!-- Emerald Signal 10% razor calibration bar -->
  <rect x="1084" y="182" width="118" height="356" rx="6" fill="#22C55E" filter="url(#cardSh)"/>
  <!-- Precision alignment line connecting all three surfaces -->
  <line x1="76" y1="360" x2="1202" y2="360" stroke="#22C55E" stroke-opacity="0.45" stroke-width="1.2" stroke-dasharray="5 5"/>
  <circle cx="596" cy="360" r="5" fill="#22C55E"/>
  <circle cx="1084" cy="360" r="5" fill="#F3F1EC"/>
</svg>`)}`;

export const NOTES_ARTICLES: NoteArticle[] = [
  {
    id: 'note-1',
    index: '01',
    year: '2026',
    month: '11月',
    date: '2026.11',
    topic: '视觉工程',
    readTime: '6 分钟阅读',
    shortRead: '6 min',
    visualKey: 'halftone',
    coverImage: '/src/assets/images/note_cover_halftone_1796400939461.jpg',
    coverAlt: '暖纸与暗房之间以微点阵流体边界过渡的宏观材质摄影',
    figureTitle: '图 01 · 4.5px 微点阵流体溶解场',
    figureCaption: '通过 Domain Warping 与逻辑像素量化驱动暖纸与暗房的物理边界，中段注入 3.2% 翡翠信号脉冲。',
    metricLabel: 'Pitch / Sparkle',
    metricValue: '4.5px · 3.2%',
    sparkPath: 'M2,24 C16,24 24,6 38,6 C52,6 60,22 74,18 C86,14 94,4 108,4',
    title: '在浏览器里雕刻光影：纯字符明暗矩阵与微点阵流体着色器复盘',
    deck: '当页面转场不再依赖整块淡入淡出，而是用 4.5px 物理网格和流体噪声场在 WebGL2 里拆解暖纸与暗房的边界，光影就从装饰变成了材料本身。',
    sections: [
      {
        id: 'sec-1-1',
        num: '01',
        heading: '为什么放弃整块遮罩，转向物理网格溶解',
        paragraphs: [
          '传统网页在暗色与亮色区块之间做切换时，最常见的做法是一条直切线或一层 `linear-gradient` 渐变。问题在于，渐变一旦拉宽，中间过渡区就会显得发灰且缺乏结构感；而直线切割又过于生硬，无法传达材质切换的重量。',
          '在 `fo9c` 的转场实验室里，我们选用了两套互补的语言：其一是基于亮度权重映射的字符矩阵（`f o 9 c + : # █`），其二是运行在 Fragment Shader 中的 4.5px 物理微点阵（Micro-Dot Halftone）。两者共同遵循一条原则——每一颗像素或字符都必须是离散、可数、有几何边缘的实体。'
        ]
      },
      {
        id: 'sec-1-2',
        num: '02',
        heading: '用 Domain Warping 驱动波浪前缘',
        paragraphs: [
          '单纯的正弦波很快会被人眼识破周期性。为了让液态前缘具备印刷油墨渗透纸纤维的有机质感，我们在 `WAVE_FS` 里引入了两层错相位的 Simplex FBM，用第一层的向量场 `q` 去扭曲第二层的采样坐标。',
          '注意这里对像素尺寸的处理：我们将 `gl_FragCoord.xy` 除以 `uDpr` 得到逻辑 CSS 像素坐标，再按固定 `pitch = 4.5` 取整。这样无论用户使用 1x 外接屏还是 2x Retina 屏幕，点阵密度在物理视觉上都能保持完全一致。'
        ],
        code: {
          label: 'fo9c-core.js · Micro-Dot Boundary (GLSL)',
          raw: `float pitch = 4.5;
vec2 fragPx = gl_FragCoord.xy / max(0.5, uDpr);
vec2 cell = floor(fragPx / pitch);
vec2 local = fract(fragPx / pitch) - 0.5;

float dotRadius = (1.0 - m) * (0.44 + 0.34 * heroLum);
float dotMask = 1.0 - smoothstep(max(0.0, dotRadius - 0.12), dotRadius + 0.12, length(local));
float sparkle = (hash2(cell + uSeed) > 0.968 && m > 0.25 && m < 0.75) ? 1.0 : 0.0;`,
          body: `<span class="c-cm">// 1. 逻辑像素网格划分，保证跨 DPR 物理尺寸恒定</span>
<span class="c-kw">float</span> pitch = <span class="c-num">4.5</span>;
<span class="c-kw">vec2</span> fragPx = gl_FragCoord.xy / max(<span class="c-num">0.5</span>, uDpr);
<span class="c-kw">vec2</span> cell = floor(fragPx / pitch);
<span class="c-kw">vec2</span> local = fract(fragPx / pitch) - <span class="c-num">0.5</span>;

<span class="c-cm">// 2. 依据过渡进度 m 收缩点阵半径，并在边缘注入克制的翡翠粒子</span>
<span class="c-kw">float</span> dotRadius = (<span class="c-num">1.0</span> - m) * (<span class="c-num">0.44</span> + <span class="c-num">0.34</span> * heroLum);
<span class="c-kw">float</span> dotMask = <span class="c-num">1.0</span> - smoothstep(max(<span class="c-num">0.0</span>, dotRadius - <span class="c-num">0.12</span>), dotRadius + <span class="c-num">0.12</span>, length(local));
<span class="c-kw">float</span> sparkle = (hash2(cell + uSeed) &gt; <span class="c-num">0.968</span> &amp;&amp; m &gt; <span class="c-num">0.25</span> &amp;&amp; m &lt; <span class="c-num">0.75</span>) ? <span class="c-num">1.0</span> : <span class="c-num">0.0</span>;`
        }
      },
      {
        id: 'sec-1-3',
        num: '03',
        heading: '3.2% 翡翠闪烁与视口休眠',
        paragraphs: [
          '终端绿 `#22C55E` 在这个系统里被严格限制为「信号色」。在 `sparkle` 阈值上我们反复对比过 `0.90`、`0.95` 与 `0.968`：只有将随机触发概率压到约 3.2% 且仅限过渡带中段（`0.25 < m < 0.75`）时，绿点才像暗房示波器上的偶发脉冲，而不是廉价的彩色噪点。',
          '性能侧则通过 `IntersectionObserver` 只激活当前视口及上下 `240px` 缓冲区内的边界画布。页面静止阅读正文时，GPU 几乎零唤醒。'
        ],
        quote: {
          text: '视觉工程的克制不在于少写 Shader，而在于让每一行算力都服务于材质的真实边界，把炫技的冲动收敛进 3.2% 的信号密度里。',
          cite: 'Visual Signal Density · 2026'
        }
      }
    ]
  },
  {
    id: 'note-2',
    index: '02',
    year: '2026',
    month: '10月',
    date: '2026.10',
    topic: '物理动效',
    readTime: '5 分钟阅读',
    shortRead: '5 min',
    visualKey: 'spring',
    coverImage: '/src/assets/images/note_cover_spring_1796400939819.jpg',
    coverAlt: '阳极氧化黑色阻尼器与精密金属弹簧在暖纸表面的静物微距摄影',
    figureTitle: '图 02 · 二阶临界阻尼弹簧 vs 贝塞尔打断响应',
    figureCaption: '点击「中途打断目标」观察速度连续性：贝塞尔曲线出现明显速度断崖，而临界阻尼弹簧平滑反转且零过冲。',
    metricLabel: 'Angular Freq',
    metricValue: 'ω = 15.5 rad/s',
    sparkPath: 'M2,24 C18,24 22,5 44,5 C62,5 76,6 108,6',
    title: '为什么物理阻尼比花哨动画更耐看：二阶弹簧与 Jerk 平滑控制',
    deck: '贝塞尔曲线假设时间是单向不回头的，而真实交互随时会被手指、滚轮或状态切换打断。二阶弹簧的价值，在于让「打断」也保有连续的速度与质量感。',
    sections: [
      {
        id: 'sec-2-1',
        num: '01',
        heading: '时间驱动缓动的致命盲区：速度断崖',
        paragraphs: [
          '当我们写 `transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)` 时，系统隐含了一个前提：用户不会在 `0.15s` 时改变主意。一旦目标值在半途逆转，CSS 往往只能从新起点重新计算斜率，或者把旧速度粗暴清零。',
          '人眼对位置误差不敏感，但对加速度突变（即 Jerk，位置对时间的三阶导数）极为敏锐。哪怕只有一帧的速度归零，交互就会立刻失去「实体感」，显出网页 DOM 的塑料味。'
        ]
      },
      {
        id: 'sec-2-2',
        num: '02',
        heading: '临界阻尼弹簧：只需一个固有频率参数 ω',
        paragraphs: [
          '在 `fo9c-core.js` 的导航变形器中，我们没有使用繁琐的刚度 `stiffness` 与阻尼比 `damping` 双参组合，而是直接采用临界阻尼方程（Damping Ratio = 1）。只需要调节单一角频率 `omega = 15.5`，就能稳定获得「干脆收紧、绝不回弹抖动」的机械阻尼手感。',
          '同时，任何 `rAF` 积分器都必须把 `dt` 钳位在 `0.032s` 以内。否则标签页切换回来时，巨大的时间差会让数值瞬间爆炸。'
        ],
        code: {
          label: 'fo9c-core.js · Critically Damped Spring (JS)',
          raw: `const dt = Math.min(0.032, Math.max(0.001, (now - lastT) * 0.001));
const omega = 15.5;

vel += ((targetP - currentP) * (omega * omega) - 2.0 * omega * vel) * dt;
currentP += vel * dt;

if (Math.abs(targetP - currentP) < 0.0008 && Math.abs(vel) < 0.005) {
  currentP = targetP;
  vel = 0;
}`,
          body: `<span class="c-kw">const</span> dt = Math.min(<span class="c-num">0.032</span>, Math.max(<span class="c-num">0.001</span>, (now - lastT) * <span class="c-num">0.001</span>));
<span class="c-kw">const</span> omega = <span class="c-num">15.5</span>;

<span class="c-cm">// 二阶临界阻尼微分方程：k = ω^2, c = 2ω</span>
vel += ((targetP - currentP) * (omega * omega) - <span class="c-num">2.0</span> * omega * vel) * dt;
currentP += vel * dt;

<span class="c-cm">// 速度与位移双重收敛阈值，避免无限微颤占用 rAF</span>
<span class="c-kw">if</span> (Math.abs(targetP - currentP) &lt; <span class="c-num">0.0008</span> &amp;&amp; Math.abs(vel) &lt; <span class="c-num">0.005</span>) {
  currentP = targetP;
  vel = <span class="c-num">0</span>;
}`
        }
      },
      {
        id: 'sec-2-3',
        num: '03',
        heading: '为不可控输入引入 Jerk 滤波',
        paragraphs: [
          '对于鼠标光标追踪或滚动进度映射这类高频噪音输入，直接把原始坐标喂给弹簧依然会有颗粒感。在目标端增加一层轻量低通预滤波，或者在极值反转时对速度做软限幅，能让最终呈现的曲线平滑得像液压阻尼门。'
        ],
        quote: {
          text: '好的动效在用户眼里应该是「消失的」——你不会想起这里有个动画，只会觉得屏幕上的元件恰好拥有它该有的重量。',
          cite: 'Mass Over Decoration · 2026'
        }
      }
    ]
  },
  {
    id: 'note-3',
    index: '03',
    year: '2026',
    month: '09月',
    date: '2026.09',
    topic: '三维空间',
    readTime: '8 分钟阅读',
    shortRead: '8 min',
    visualKey: 'oasis',
    coverImage: '/src/assets/images/note_cover_oasis_1796400942418.jpg',
    coverAlt: '迷雾中耸立的粗野主义清水混凝土巨构建筑摄影',
    figureTitle: '图 03 · OASIS 管线体积衰减瀑布图与巨构线框',
    figureCaption: '从 48.0 MB 原始建筑资产收敛至 2.71 MB 实时网页交付包的四个关键压缩阶段与最终内存分布。',
    metricLabel: 'Asset Budget',
    metricValue: '48MB → 2.71MB',
    sparkPath: 'M2,4 L26,4 L34,15 L60,15 L68,21 L92,21 L98,24 L108,24',
    title: 'OASIS 空间设定手记：如何将粗野主义巨构压缩进 2.7MB 实时网页',
    deck: '在浏览器里搭建一个有呼吸感的三维世界，真正的难点从来不是建模有多精细，而是如何在 3MB 以内的传输预算下守住体量感与空气透视。',
    sections: [
      {
        id: 'sec-3-1',
        num: '01',
        heading: '粗野主义建筑是天然的 Web3D 盟友',
        paragraphs: [
          'OASIS 的视觉骨架源自粗野主义混凝土巨构：大尺度斜切立面、深凹窗洞、重复模数柱廊与强烈的天光剪影。这种建筑语言天然适合实时网页——它不依赖百万面级的曲面雕花，而是依靠清晰的一级体块关系与硬朗的明暗交界线建立秩序。',
          '我们将原本超过 48MB 的原始场景拆解为「视觉锚点近景」与「剪影远景层」，把所有装饰性倒角替换为法线加权（Weighted Normals）与少量程序化微凹凸，首轮就砍掉了 74% 的三角面。'
        ]
      },
      {
        id: 'sec-3-2',
        num: '02',
        heading: '管线预算表：Draco + KTX2 + 光照烘焙',
        paragraphs: [
          '实时阴影贴图（Shadow Map）在移动端与集显上极其昂贵。因此 OASIS 将静态建筑的全局光照（GI）与环境遮蔽（AO）全部预烘焙进双通道轻量化 Lightmap，实时渲染器仅保留一盏方向主光与雾效散射。',
          '资产交付严格执行双通道压缩：几何体走 `Draco` 14-bit 位置量化，漫反射与法线贴图统一转码为 `KTX2 (Basis Universal UASTC)`，直接上传 GPU 显存解码，避免解压成未压缩 RGBA 纹理撑爆内存。'
        ],
        code: {
          label: 'oasis-build · glTF-Transform Asset Budget',
          raw: `gltf-transform optimize oasis-master.glb oasis-dist.glb \\
  --compress draco \\
  --texture-compress ktx2 \\
  --simplify-error 0.002`,
          body: `<span class="c-cm"># 合并冗余节点、Draco 几何量化 + KTX2 GPU 纹理压缩</span>
gltf-transform optimize oasis-master.glb oasis-dist.glb \\
  --compress draco \\
  --texture-compress ktx2 \\
  --simplify-error <span class="c-num">0.002</span>

<span class="c-cm"># 最终产物体积分解 (Total: 2.71 MB gzipped):</span>
<span class="c-cm">#   geometry (Draco) .... 0.84 MB</span>
<span class="c-cm">#   ktx2 textures ....... 1.62 MB</span>
<span class="c-cm">#   scene graph + anim .. 0.25 MB</span>`
        }
      },
      {
        id: 'sec-3-3',
        num: '03',
        heading: '空气深度：比高分辨率贴图更省钱的沉浸感',
        paragraphs: [
          '决定建筑宏伟感的往往不是墙面有多少裂纹，而是前景与远景之间的空气厚度。我们在场景着色器里叠加了高度指数雾（Height-Aware Exponential Fog）与低频体积尘埃粒子，用不到 15 行 GLSL 就让 2.7MB 的模型拥有了电影级的空间纵深。'
        ],
        quote: {
          text: '把每一千个三角面省下来，去换取一层呼吸均匀的大气散射——这是网页三维造境最划算的交易。',
          cite: 'OASIS Logbook · 2026'
        }
      }
    ]
  },
  {
    id: 'note-4',
    index: '04',
    year: '2026',
    month: '08月',
    date: '2026.08',
    topic: '产品与审美',
    readTime: '7 分钟阅读',
    shortRead: '7 min',
    visualKey: 'spatial',
    coverImage: '/src/assets/images/note_cover_spatial_1796400943480.jpg',
    coverAlt: '建筑制图桌上悬浮的烟熏玻璃空间卡片与翡翠焦点模型摄影',
    figureTitle: '图 04 · 空间上下文拓扑与 Token 切片预算',
    figureCaption: '点击任意画布节点，实时查看上游规则继承关系与局部上下文 Token 占用变化，对比线性聊天流的信息稀释。',
    metricLabel: 'Context Slice',
    metricValue: '4,096 tok',
    sparkPath: 'M6,20 L34,8 L64,18 L98,6',
    title: '跳出对话框：空间画布（Spatial Canvas）如何重塑 AI 创造力工具',
    deck: '对话流是为线性问答设计的容器；当工作流进入探索、并置对比与多轮推敲，我们需要把 AI 从一条竖直滚动的聊天记录里解放出来。',
    sections: [
      {
        id: 'sec-4-1',
        num: '01',
        heading: '为什么聊天窗口会扼杀视觉与结构创作',
        paragraphs: [
          '在传统 Chat UI 里，第 3 轮的灵感和第 18 轮的结论被强制塞进同一条时间轴。用户想要同时对比三个方案、把 A 方案的排版结构嫁接到 B 方案的配色上时，不得不反复向上翻找并复制大段文本。',
          '创作本质上是非线性的：人的工作记忆依赖于空间位置记忆（「左上角那张草图」、「右边那列数据」）。把创造性 AI 锁死在单列气泡里，等于强迫建筑师在窄纸条上画总平图。'
        ]
      },
      {
        id: 'sec-4-2',
        num: '02',
        heading: '空间画布上的三个设计支点',
        paragraphs: [
          '在设计 Spatial AI 工作台原型时，我们将交互收敛为三个基础原语：第一是「可框选的局部上下文」——圈选画布上的任意几张卡片即可生成临时上下文切片，而不是把整个历史塞进 Prompt；第二是「分支即平行邻接」——每次变体生成直接在原节点右侧展开，形成可一眼扫视的矩阵。',
          '第三则是将 Agent 的多步状态（检索、推理、渲染）从黑盒加载转圈变成画布上的局部进度节点，让人类随时可以暂停、微调约束并从任意节点重新分叉。'
        ],
        code: {
          label: 'canvas-engine · Spatial Context Gathering (TS)',
          raw: `function gatherSpatialContext(selectedIds: string[], graph: CanvasGraph) {
  const anchors = selectedIds.map(id => graph.nodes.get(id)).filter(Boolean);
  const upstream = graph.collectImmediateParents(anchors, { maxDepth: 1 });
  return {
    spatialOrder: anchors.sort((a, b) => a.x - b.x || a.y - b.y),
    constraints: upstream.filter(n => n.kind === 'rule'),
    tokenBudget: 4096
  };
}`,
          body: `<span class="c-kw">function</span> gatherSpatialContext(selectedIds: <span class="c-kw">string</span>[], graph: CanvasGraph) {
  <span class="c-kw">const</span> anchors = selectedIds.map(id =&gt; graph.nodes.get(id)).filter(Boolean);
  <span class="c-kw">const</span> upstream = graph.collectImmediateParents(anchors, { maxDepth: <span class="c-num">1</span> });

  <span class="c-kw">return</span> {
    spatialOrder: anchors.sort((a, b) =&gt; a.x - b.x || a.y - b.y),
    constraints: upstream.filter(n =&gt; n.kind === <span class="c-num">'rule'</span>),
    tokenBudget: <span class="c-num">4096</span>
  };
}`
        }
      },
      {
        id: 'sec-4-3',
        num: '03',
        heading: '留白与语义缩放（Semantic Zoom）',
        paragraphs: [
          '无限画布最容易掉进的陷阱是信息过载。通过语义缩放，在 25% 缩略视角下只渲染节点标题与状态色点，放大到 100% 时才挂载可交互编辑器与代码预览，既保证了全局掌控感，也让画布在数百个节点下依旧保持 60fps。'
        ],
        quote: {
          text: '下一代 AI 工具的竞争力不在模型参数本身，而在它能否为人类思维提供一张足够安静、可随时并置比较的桌面。',
          cite: 'Beyond the Chatbox · 2026'
        }
      }
    ]
  },
  {
    id: 'note-5',
    index: '05',
    year: '2026',
    month: '06月',
    date: '2026.06',
    topic: '视觉工程',
    readTime: '4 分钟阅读',
    shortRead: '4 min',
    visualKey: 'reflow',
    coverImage: REFLOW_COVER_SVG,
    coverAlt: '单壳体导航从全宽向悬浮胶囊收缩的瑞士几何标尺示意图',
    figureTitle: '图 05 · 单壳体 clip-path 变形几何与 16.6ms 帧预算对比',
    figureCaption: '拖动归一化标量 p ∈ [0, 1] 观察单壳体裁切参数如何锁步收缩，右侧对比重排模式与纯合成层耗时。',
    metricLabel: 'Frame Cost',
    metricValue: '1.8ms / 16.6ms',
    sparkPath: 'M2,22 L28,22 L42,6 L70,6 L84,22 L108,22',
    title: '零布局重排（Zero-Reflow）：单壳体锁步导航变形的性能实践',
    deck: '如果全宽顶栏与悬浮胶囊之间用两个元素切换，总有一帧会露馅。用单一壳体的 GPU 裁切与位移锁步，可以把复杂变形压进纯粹的合成层。',
    sections: [
      {
        id: 'sec-5-1',
        num: '01',
        heading: '双节点交替的视觉破绽',
        paragraphs: [
          '很多站点在实现「滚动后顶栏收拢为悬浮药丸」时，会准备两个独立 DOM 节点并在阈值处做交叉淡入淡出。结果在快速滚动时，用户会清晰看到两个半透明背景叠在一起，或者边框圆角突然跳变。',
          '更隐蔽的问题是，如果直接动画化 `width`、`left` 和 `top`，浏览器每一帧都会触发 Layout 与 Paint，直接拖垮页面的滚动跟手度。'
        ]
      },
      {
        id: 'sec-5-2',
        num: '02',
        heading: '一个标量 p 驱动全壳体几何',
        paragraphs: [
          '在 `fo9c-core.js` 里，整个导航栏只有一个全宽容器 `.h-shell`。所有的视觉变形都由同一个归一化标量 `p ∈ [0, 1]` 同步计算：壳体边界通过 `clip-path: inset(...)` 收缩，品牌图标、中间链接与右侧按钮组则通过 `translate3d` 精确对齐内缩后的胶囊内边距。',
          '由于 `clip-path` 与 `transform` 均不改变元素在文档流中的几何占位，整个过程零 Layout Reflow。'
        ],
        code: {
          label: 'fo9c-core.js · Lockstep Header Morph (JS)',
          raw: `const c = Math.max(0, Math.min(1, p));
const topI = 16 * c;
const sideI = hdrGeom.insetX * c;
const botI = 26 * (1 - c);
const rad = Math.max(0.01, 23 * c);
hShellEl.style.clipPath = \`inset(\${topI.toFixed(2)}px \${sideI.toFixed(2)}px \${botI.toFixed(2)}px \${sideI.toFixed(2)}px round \${rad.toFixed(2)}px)\`;`,
          body: `<span class="c-kw">const</span> c = Math.max(<span class="c-num">0</span>, Math.min(<span class="c-num">1</span>, p));
<span class="c-kw">const</span> topI = <span class="c-num">16</span> * c;
<span class="c-kw">const</span> sideI = hdrGeom.insetX * c;
<span class="c-kw">const</span> botI = <span class="c-num">26</span> * (<span class="c-num">1</span> - c);
<span class="c-kw">const</span> rad = Math.max(<span class="c-num">0.01</span>, <span class="c-num">23</span> * c);

hShellEl.style.clipPath = <span class="c-num">\`inset(\${topI.toFixed(2)}px \${sideI.toFixed(2)}px \${botI.toFixed(2)}px \${sideI.toFixed(2)}px round \${rad.toFixed(2)}px)\`</span>;`
        }
      },
      {
        id: 'sec-5-3',
        num: '03',
        heading: 'round 0.01px 的 Blink 渲染细节',
        paragraphs: [
          '一个容易踩坑的细节是：当圆角半径从 `0px` 过渡到 `23px` 时，部分 Chromium 版本在 `round 0px` 与非零值切换瞬间会出现像素抖动。将最小圆角锚定为 `0.01px`，就能彻底消除首帧的矩形闪烁。'
        ],
        quote: {
          text: '质感往往藏在浏览器渲染管线最不起眼的角落——比如把 round 0px 改成 0.01px，换来毫无察觉的丝滑一帧。',
          cite: 'Zero-Reflow Craft · 2026'
        }
      }
    ]
  },
  {
    id: 'note-6',
    index: '06',
    year: '2025',
    month: '12月',
    date: '2025.12',
    topic: '产品与审美',
    readTime: '5 分钟阅读',
    shortRead: '5 min',
    visualKey: 'palette',
    coverImage: PALETTE_COVER_SVG,
    coverAlt: '暖纸、暗房与翡翠信号三色比例校样版面构成',
    figureTitle: '图 06 · 60-30-10 三色宪法与对比度矩阵',
    figureCaption: '暖纸、暗房与信号绿的视觉面积分配与 WCAG 光学对比度实测，克制色彩让层级完全由字号与留白建立。',
    metricLabel: 'Color Ratio',
    metricValue: '60 · 30 · 10',
    sparkPath: 'M2,8 L64,8 L64,16 L96,16 L96,24 L108,24',
    title: '三色宪法：为什么整个网站只允许暖纸、暗房与一抹信号绿',
    deck: '颜色越少，排版的漏洞就越藏不住。记录在构建个人网站设计语言时，如何通过主动放弃彩色渐变来换取长期耐看的结构秩序。',
    sections: [
      {
        id: 'sec-6-1',
        num: '01',
        heading: '从印刷校样台借来的色彩克制',
        paragraphs: [
          '多数开发者做个人站点时，第一反应是给深色背景叠一层蓝紫发光渐变，再把每个标签包进彩色圆角胶囊。这样的页面在截图里显得「热闹」，却往往在上线两周后让自己审美疲劳。',
          '暖纸 `#F3F1EC` 与暗房 `#16171A` 本身就构成极强的材质对偶：前者像日光下的纸质出版物，后者像关灯后的示波器暗室。当 95% 的画面回归中性灰白与炭黑，剩下 5% 的信号绿 `#22C55E` 才真正具备指示意义。'
        ]
      },
      {
        id: 'sec-6-2',
        num: '02',
        heading: '去掉装饰胶囊，把呼吸感还给文字',
        paragraphs: [
          '当我们把所有元信息（日期、分类、阅读时长）从圆角边框里解放出来，只用一枚极轻的中点 `·` 连接时，页面的视觉噪音会瞬间下降一半。读者不再被十几个孤立的小框分散视线，注意力自然回到标题与句子本身。'
        ],
        quote: {
          text: '高级感不是往界面里再加一层毛玻璃，而是敢于拿掉所有没有功能支撑的边框与徽章。',
          cite: 'Three-Color Constitution · 2025'
        }
      }
    ]
  },
  {
    id: 'note-7',
    index: '07',
    year: '2025',
    month: '10月',
    date: '2025.10',
    topic: '三维空间',
    readTime: '6 分钟阅读',
    shortRead: '6 min',
    visualKey: 'brdf',
    coverImage: '/src/assets/images/note_cover_brdf_1796400943686.jpg',
    coverAlt: 'CNC 喷砂暗色金属微倒角边缘在暗房柔光箱下捕获丝滑高光的微距摄影',
    figureTitle: '图 07 · 微倒角高光捕光与 GGX 粗糙度散射波瓣',
    figureCaption: '拖动表面粗糙度与微倒角半径，观察光线在 CNC 金属边缘如何从尖锐塑料刺眼高光变为柔和漫反射带。',
    metricLabel: 'Micro-Bevel',
    metricValue: 'R1.4mm · Ra0.32',
    sparkPath: 'M2,24 Q34,24 54,4 Q74,24 108,24',
    title: '让网页 3D 脱离「塑料感」：微倒角、柔光箱 IBL 与程序化表面微纹',
    deck: '为什么纯代码拼出来的 Three.js 几何体总是显得廉价？因为真实世界里没有绝对锋利的 90° 棱角，也没有完全均匀的纯色平面。',
    sections: [
      {
        id: 'sec-7-1',
        num: '01',
        heading: '高光只认倒角，不认直角',
        paragraphs: [
          '在 `BoxGeometry` 上无论怎么调高 `metalness`，边缘永远是一条生硬的锯齿线。真实 CNC 铝壳之所以迷人，是因为 1–2mm 的圆弧倒角会在柔光箱下捕获一条细长流动的高光边线。把所有主体结构换成 `RoundedBoxGeometry` 并配合精准的微倒角半径，画面质感会立刻跃升一个台阶。'
        ]
      },
      {
        id: 'sec-7-2',
        num: '02',
        heading: '粗糙度贴图比漫反射贴图更重要',
        paragraphs: [
          '给材质加一套用 Canvas 程序化生成的微颗粒凹凸贴图（经由 Sobel 算子转成法线贴图）与细微变化的 `roughnessMap`，就能让哑光喷砂金属、橡胶按键与丝印面板在旋转时产生微妙的漫反射层次——即使总体积只有几 KB，也能拥有接近离线渲染的静物摄影感。'
        ],
        quote: {
          text: '决定材质像不像真东西的，不是它的颜色，而是光线在它表面 0.05 毫米粗糙度上的散射方式。',
          cite: 'Procedural PBR Notes · 2025'
        }
      }
    ]
  }
];
