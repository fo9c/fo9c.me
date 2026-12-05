import { mountAboutPortrait3D, type Portrait3DHandle, type PortraitVisualMode } from './about-portrait-3d';
import { playDetentClick, playKeyThock, playPaperTear, playStampThud } from './lab-audio';

type SchemeId = 'portrait3d' | 'minimal' | 'lanyard' | 'darkroom' | 'terminal' | 'original';

interface SchemeMeta {
  id: SchemeId;
  num: string;
  label: string;
  ref: string;
  pitch: string;
}

const SCHEMES: SchemeMeta[] = [
  {
    id: 'portrait3d',
    num: '01',
    label: '3D 雕塑人像',
    ref: 'Awwwards · Lusion / Active Theory',
    pitch: '实时 WebGL 三维雕塑半身像跟随目光凝视，可 360° 拖拽并切换石膏 / LiDAR 点云 / 线框 / 液态镀铬四种材质。'
  },
  {
    id: 'minimal',
    num: '02',
    label: '极简纸本自白',
    ref: 'Paco Coursey · Rauno Freiberg',
    pitch: '零特效堆砌的瑞士纸本排版，支持「10秒 / 1分钟 / 凌晨两点」三档自述长度切换与可展开页边注脚。'
  },
  {
    id: 'lanyard',
    num: '03',
    label: '物理吊牌与桌面',
    ref: 'Vercel Ship · Basement Studio',
    pitch: '可抓取甩动的 Verlet 物理工牌吊绳 + 翻转背面信息，下方搭配可撕联络票根与桌面磁带机。'
  },
  {
    id: 'darkroom',
    num: '04',
    label: '暗房胶片编辑志',
    ref: 'Aristide Benoist · Keita Yamada',
    pitch: '黑灰暗房画报 + 实时光学折射 / 银盐网点 / 狭缝扫描人像画布，随左侧章节索引切换帧号与叙事。'
  },
  {
    id: 'terminal',
    num: '05',
    label: '极客交互档案台',
    ref: 'Developer OS · Derek Sivers',
    pitch: '可真实输入命令的个人档案终端 + 五维工程与审美倾向校准台，直观呈现工作哲学与合作契合度。'
  },
  {
    id: 'original',
    num: '00',
    label: '原版 Split Lens',
    ref: 'Current About · Preserved',
    pitch: '完整保留你原有的 Reality / Code 分屏透镜与仪器校准工作台页面。'
  }
];

function formatChinaTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());
  } catch {
    return new Date().toTimeString().slice(0, 8);
  }
}

function openResumeModal(): void {
  playDetentClick(1.08);
  const btn = document.getElementById('open-resume-btn');
  if (btn) {
    btn.click();
    return;
  }
  const modal = document.getElementById('resume-modal');
  if (modal) {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }
}

function copyEmailWithFeedback(trigger: HTMLElement, defaultText: string): void {
  playDetentClick(1.22);
  const done = () => {
    trigger.textContent = '已复制 me@fo9c.cn';
    trigger.classList.add('is-copied');
    window.setTimeout(() => {
      trigger.textContent = defaultText;
      trigger.classList.remove('is-copied');
    }, 1800);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText('me@fo9c.cn').then(done).catch(done);
  } else {
    done();
  }
}

// =========================================================================
// SCHEME 01: 3D SCULPTED PORTRAIT GAZE (Awwwards SOTD / Lusion)
// =========================================================================
function mountPortrait3DScheme(stage: HTMLElement): () => void {
  stage.innerHTML = `
    <div class="ab-s1">
      <section class="ab-s1-hero">
        <div class="ab-wrap ab-s1-grid">
          <div class="ab-s1-viewport-col">
            <div class="ab-s1-canvas-frame">
              <div class="ab-s1-3d-host" id="ab-s1-3d-host" aria-label="Interactive 3D portrait bust"></div>
              <div class="ab-s1-hud-top">
                <span class="ab-mono">SUBJECT · FO9C-BUST</span>
                <span class="ab-mono ab-muted-d">DRAG 360° · POINTER GAZE</span>
              </div>
              <div class="ab-s1-hud-bottom">
                <div class="ab-mode-row" role="tablist" aria-label="3D Portrait Shader Modes">
                  <button type="button" class="ab-mode-btn is-active" data-p3d-mode="plaster">01 石膏雕塑</button>
                  <button type="button" class="ab-mode-btn" data-p3d-mode="lidar">02 激光点云</button>
                  <button type="button" class="ab-mode-btn" data-p3d-mode="wireframe">03 建筑线框</button>
                  <button type="button" class="ab-mode-btn" data-p3d-mode="chrome">04 液态镀铬</button>
                </div>
                <button type="button" class="ab-ghost-mini" id="ab-s1-reset">重置视角</button>
              </div>
            </div>
          </div>

          <div class="ab-s1-copy-col">
            <div class="ab-eyebrow-dark">ABOUT · CREATIVE TECHNOLOGIST</div>
            <h1 class="ab-s1-title">用代码雕刻<br />有重量的数字物件。</h1>
            <p class="ab-s1-lead">
              我是 <strong>fo9c</strong>，一名游走在图形渲染、工业产品直觉与前端架构之间的独立创造者。我相信最好的数字界面不是扁平的信息看板，而是像精密仪器与纸本画册一样，带着阻尼、材质与沉默秩序的立体物件。
            </p>
            <div class="ab-s1-meta-grid">
              <div>
                <div class="ab-k">BASE / CLOCK</div>
                <div class="ab-v ab-mono" data-live-clock>China · ${formatChinaTime()}</div>
              </div>
              <div>
                <div class="ab-k">FOCUS</div>
                <div class="ab-v">WebGL2 · Spatial AI · Tactile UI</div>
              </div>
              <div>
                <div class="ab-k">AVAILABILITY</div>
                <div class="ab-v ab-green-txt">Open for Selected Collaborations</div>
              </div>
              <div>
                <div class="ab-k">DELIVERY BUDGET</div>
                <div class="ab-v ab-mono">60fps · &lt; 2.7MB Scene Target</div>
              </div>
            </div>
            <div class="ab-btn-row">
              <button type="button" class="ab-btn-primary" data-copy-email>复制邮箱 me@fo9c.cn</button>
              <button type="button" class="ab-btn-outline-dark" data-open-resume>打开 A4 打印简历</button>
            </div>
          </div>
        </div>
      </section>

      <section class="ab-paper-band">
        <div class="ab-wrap">
          <div class="ab-section-head">
            <span class="ab-mono ab-muted">01 · PRINCIPLES</span>
            <h2>三项不妥协的制作准则</h2>
          </div>
          <div class="ab-s1-principles">
            <article class="ab-s1-pcard">
              <div class="ab-mono ab-pnum">01</div>
              <h3>先造物理，再谈动画</h3>
              <p>拒绝廉价的线性过渡。所有面板、阻尼与视线追随都基于真实的弹簧方程、惯性衰减与视角景深来校准。</p>
            </article>
            <article class="ab-s1-pcard">
              <div class="ab-mono ab-pnum">02</div>
              <h3>把复杂藏在表面之下</h3>
              <p>哪怕底层运行着自定义着色器与多阶段管线，呈现在访客眼前的依然是极其克制的排布、留白与明确焦点。</p>
            </article>
            <article class="ab-s1-pcard">
              <div class="ab-mono ab-pnum">03</div>
              <h3>设计与工程不分家</h3>
              <p>从空间草图、材质打光到 TypeScript 状态机与最终部署，在同一双手里完成闭环，才能留住最微妙的体感。</p>
            </article>
          </div>

          <div class="ab-s1-ledger-split">
            <div>
              <div class="ab-section-head-sm">
                <span class="ab-mono ab-muted">02 · SELECTED TIMELINE</span>
              </div>
              <div class="ab-ledger-list">
                <div class="ab-ledger-row">
                  <span class="ab-mono ab-muted">2024 — NOW</span>
                  <strong>Independent Creative Technologist</strong>
                  <span class="ab-muted">空间 AI 工作流、WebGL 交互系统与独立产品实验</span>
                </div>
                <div class="ab-ledger-row">
                  <span class="ab-mono ab-muted">2022 — 2024</span>
                  <strong>Senior Interactive &amp; Product Engineer</strong>
                  <span class="ab-muted">主导高帧率设计工具画布、实时 3D 预览与设计系统架构</span>
                </div>
                <div class="ab-ledger-row">
                  <span class="ab-mono ab-muted">2019 — 2022</span>
                  <strong>Frontend &amp; Creative Developer</strong>
                  <span class="ab-muted">跨端交互原型、数据可视化引擎与品牌数字体验落地</span>
                </div>
              </div>
            </div>
            <div>
              <div class="ab-section-head-sm">
                <span class="ab-mono ab-muted">03 · NOW / CURRENTLY</span>
              </div>
              <div class="ab-now-box">
                <p><strong>正在打磨：</strong>OASIS 轻量化实时三维空间与纯字符光学着色器，在 2.7MB 体积预算内保留空间景深。</p>
                <p><strong>正在研究：</strong>超越聊天框的「空间画布 × AI 协同」范式——让分支推演、上下文引用与 Agent 状态变得可见可拖拽。</p>
                <p><strong>深夜循环：</strong><em>Hamilton</em>、野兽派建筑画册、以及凌晨 02:17 的 JetBrains Mono。</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  const host = stage.querySelector<HTMLElement>('#ab-s1-3d-host');
  let handle: Portrait3DHandle | null = null;
  if (host) {
    handle = mountAboutPortrait3D(host, 'plaster');
  }

  const modeButtons = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-p3d-mode]'));
  const onModeClick = (btn: HTMLButtonElement) => () => {
    const mode = btn.dataset.p3dMode as PortraitVisualMode;
    if (!mode || !handle) return;
    playDetentClick(1.05);
    modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    handle.setMode(mode);
  };
  const cleanups: Array<() => void> = [];
  modeButtons.forEach((btn) => {
    const fn = onModeClick(btn);
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  const resetBtn = stage.querySelector<HTMLButtonElement>('#ab-s1-reset');
  if (resetBtn) {
    const onReset = () => {
      playDetentClick(0.92);
      handle?.resetCamera();
    };
    resetBtn.addEventListener('click', onReset);
    cleanups.push(() => resetBtn.removeEventListener('click', onReset));
  }

  const clockTimer = window.setInterval(() => {
    const el = stage.querySelector('[data-live-clock]');
    if (el) el.textContent = `China · ${formatChinaTime()}`;
  }, 1000);

  return () => {
    window.clearInterval(clockTimer);
    cleanups.forEach((fn) => fn());
    handle?.dispose();
  };
}

// =========================================================================
// SCHEME 02: ULTRA-MINIMAL EDITORIAL MONOGRAPH (Paco Coursey / Rauno)
// =========================================================================
function mountMinimalScheme(stage: HTMLElement): () => void {
  const bios: Record<'10s' | '1m' | '2am', { headline: string; body: string }> = {
    '10s': {
      headline: 'fo9c — 写代码，也雕琢界面的触感。',
      body: `
        <p>独立创意技术者与产品工程师，现居中国（UTC+8）。专注 WebGL 实时图形、物理微交互与空间型 AI 工具<button type="button" class="ab-fn-ref" data-fn="1">[1]</button>。喜欢把复杂工程压进安静、锋利、没有废话的界面里。</p>
      `
    },
    '1m': {
      headline: '在理性代码与感性现实之间，建造有温度的精密工具。',
      body: `
        <p>你好，我是 <strong>fo9c</strong>。过去六年里，我一直在软件工程与视觉工艺的交叉地带工作——既负责从零搭建稳定的 TypeScript 状态机与渲染引擎，也痴迷于微调一个按钮 180ms 的阻尼曲线<button type="button" class="ab-fn-ref" data-fn="1">[1]</button>。</p>
        <p>我偏爱实体世界里的秩序感：瑞士排版、精密相机机身、翻页时刻表、以及温暖的纸张肌理<button type="button" class="ab-fn-ref" data-fn="2">[2]</button>。比起追逐喧嚣的特效潮流，我更在意一件事：当一个人打开我做的产品时，是否会在第一秒感觉到「这里被人认真对待过」。</p>
        <p>目前我以独立创作者身份工作，持续打磨空间 AI 画布、Web 3D 材质实验，也接受少数气质契合的产品与互动项目合作<button type="button" class="ab-fn-ref" data-fn="3">[3]</button>。</p>
      `
    },
    '2am': {
      headline: '凌晨两点，所有多余的装饰都会退场，只剩下结构与诚实。',
      body: `
        <p>很多设计师害怕写代码，很多工程师觉得视觉细节只是「锦上添花」。但我一直觉得，数字产品里真正打动人的时刻，恰恰发生在<strong>代码能力与审美判断同时在线</strong>的瞬间<button type="button" class="ab-fn-ref" data-fn="1">[1]</button>。</p>
        <p>在物理世界里，一台徕卡相机的拨盘之所以让人上瘾，是因为公差、重量、阻尼和清脆的刻度声被一起设计了出来。而屏幕里的软件常常失重——点击没有反馈，切换生硬割裂，信息堆叠成一片视觉噪音。我的工作，就是借用 WebGL、物理引擎、声学合成与排版克制，把丢失的「触觉记忆」悄悄还给屏幕<button type="button" class="ab-fn-ref" data-fn="2">[2]</button>。</p>
        <p>我并不热衷于做「只为了炫技的 Demo」。哪怕是在 Lab 里拆解一台掌机或编写着色器，最终指向的依然是真实可用的交互产品。如果你也在做一件值得被长久使用、而非昙花一现的东西，欢迎随时写信给我<button type="button" class="ab-fn-ref" data-fn="3">[3]</button>。</p>
      `
    }
  };

  const footnotes: Record<string, { title: string; text: string }> = {
    '1': {
      title: '注 [1] · 关于「微交互的克制」',
      text: '所有动效遵循临界阻尼（ζ ≈ 0.85–1.0）与 60fps 零重排约束，只使用 transform 与 opacity，绝不用动画掩盖信息层级混乱。'
    },
    '2': {
      title: '注 [2] · 为什么选择「暖纸 + 暗房 + 信号绿」',
      text: '灵感来自印刷校样台与精密示波器：90% 留给中性的暖纸与炭黑，只在需要确认状态的时刻亮起一抹 #22C55E 信号绿。'
    },
    '3': {
      title: '注 [3] · 合作方式与节奏',
      text: '偏好 2–8 周高密度原型冲刺、品牌旗舰交互页、或 0→1 创意工具产品研发，直接与创始人或核心设计团队对齐。'
    }
  };

  stage.innerHTML = `
    <div class="ab-s2">
      <div class="ab-s2-sheet">
        <div class="ab-s2-topmeta">
          <span class="ab-mono">MONOGRAPH · ABOUT FO9C</span>
          <span class="ab-mono" data-live-clock>UTC+8 · ${formatChinaTime()}</span>
        </div>

        <div class="ab-s2-length-bar" role="tablist" aria-label="Bio Reading Length">
          <span class="ab-mono ab-muted">选择阅读长度</span>
          <div class="ab-s2-seg">
            <button type="button" class="ab-seg-btn" data-bio-len="10s">10 秒速览</button>
            <button type="button" class="ab-seg-btn is-active" data-bio-len="1m">1 分钟标准</button>
            <button type="button" class="ab-seg-btn" data-bio-len="2am">凌晨两点完整独白</button>
          </div>
        </div>

        <article class="ab-s2-essay">
          <h1 id="ab-s2-headline">${bios['1m'].headline}</h1>
          <div class="ab-s2-body" id="ab-s2-body">${bios['1m'].body}</div>
          <aside class="ab-s2-footnote-drawer" id="ab-s2-fn-drawer" aria-live="polite">
            <div class="ab-mono ab-fn-label" id="ab-s2-fn-title">${footnotes['1'].title}</div>
            <p id="ab-s2-fn-text">${footnotes['1'].text}</p>
          </aside>
        </article>

        <hr class="ab-s2-rule" />

        <section class="ab-s2-table-sec">
          <div class="ab-s2-col-label ab-mono">EXPERIENCE</div>
          <div class="ab-s2-rows">
            <div class="ab-s2-row">
              <span class="ab-mono ab-muted">2024 — 今</span>
              <span class="ab-s2-role">Independent Creative Technologist</span>
              <span class="ab-muted">空间 AI 画布 · WebGL 交互 · 独立研发</span>
            </div>
            <div class="ab-s2-row">
              <span class="ab-mono ab-muted">2022 — 2024</span>
              <span class="ab-s2-role">Staff Frontend &amp; Interaction Engineer</span>
              <span class="ab-muted">实时渲染画布架构 · 设计系统 · 性能预算</span>
            </div>
            <div class="ab-s2-row">
              <span class="ab-mono ab-muted">2019 — 2022</span>
              <span class="ab-s2-role">Creative Developer</span>
              <span class="ab-muted">品牌交互体验 · Web 图形实验 · 产品原型</span>
            </div>
          </div>
        </section>

        <hr class="ab-s2-rule" />

        <section class="ab-s2-table-sec">
          <div class="ab-s2-col-label ab-mono">COLOPHON</div>
          <div class="ab-s2-colophon-grid">
            <div>
              <div class="ab-mono ab-muted">TYPOGRAPHY</div>
              <p>Space Grotesk · Inter · JetBrains Mono</p>
            </div>
            <div>
              <div class="ab-mono ab-muted">CRAFT STACK</div>
              <p>TypeScript · Three.js · GLSL · Web Audio · Vite</p>
            </div>
            <div>
              <div class="ab-mono ab-muted">COLOR SYSTEM</div>
              <p>#F3F1EC Warm Paper · #16171A Dark Room · #22C55E Signal</p>
            </div>
            <div>
              <div class="ab-mono ab-muted">CONTACT</div>
              <div class="ab-s2-links">
                <button type="button" class="ab-text-link" data-copy-email>复制 me@fo9c.cn</button>
                <span class="ab-muted">·</span>
                <button type="button" class="ab-text-link" data-open-resume>A4 打印简历</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;

  const headlineEl = stage.querySelector<HTMLElement>('#ab-s2-headline');
  const bodyEl = stage.querySelector<HTMLElement>('#ab-s2-body');
  const fnTitleEl = stage.querySelector<HTMLElement>('#ab-s2-fn-title');
  const fnTextEl = stage.querySelector<HTMLElement>('#ab-s2-fn-text');
  const drawerEl = stage.querySelector<HTMLElement>('#ab-s2-fn-drawer');

  const bindFootnotes = () => {
    const refs = Array.from(stage.querySelectorAll<HTMLButtonElement>('.ab-fn-ref'));
    refs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.fn || '1';
        const data = footnotes[key];
        if (!data || !fnTitleEl || !fnTextEl || !drawerEl) return;
        playDetentClick(1.15);
        fnTitleEl.textContent = data.title;
        fnTextEl.textContent = data.text;
        drawerEl.classList.remove('is-flash');
        void drawerEl.offsetWidth;
        drawerEl.classList.add('is-flash');
      });
    });
  };
  bindFootnotes();

  const segBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-bio-len]'));
  const cleanups: Array<() => void> = [];
  segBtns.forEach((btn) => {
    const fn = () => {
      const len = btn.dataset.bioLen as '10s' | '1m' | '2am';
      if (!len || !headlineEl || !bodyEl) return;
      playDetentClick(1.0);
      segBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      headlineEl.textContent = bios[len].headline;
      bodyEl.innerHTML = bios[len].body;
      bindFootnotes();
    };
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  const clockTimer = window.setInterval(() => {
    const el = stage.querySelector('[data-live-clock]');
    if (el) el.textContent = `UTC+8 · ${formatChinaTime()}`;
  }, 1000);

  return () => {
    window.clearInterval(clockTimer);
    cleanups.forEach((fn) => fn());
  };
}

// =========================================================================
// SCHEME 03: PHYSICAL LANYARD BADGE & INTERACTIVE DESK (Vercel / Basement)
// =========================================================================
function mountLanyardScheme(stage: HTMLElement): () => void {
  stage.innerHTML = `
    <div class="ab-s3">
      <section class="ab-s3-hero">
        <div class="ab-wrap ab-s3-hero-grid">
          <div class="ab-s3-lanyard-stage">
            <canvas id="ab-lanyard-canvas" aria-label="Interactive physics ID lanyard pass"></canvas>
            <div class="ab-s3-lanyard-hud">
              <span class="ab-mono ab-muted">抓住工牌拖拽甩动 · 物理绳索模拟</span>
              <button type="button" class="ab-s3-flip-btn" id="ab-lanyard-flip">翻转背面 ↻</button>
            </div>
          </div>

          <div class="ab-s3-intro">
            <div class="ab-mono ab-s3-kicker">STUDIO PASS #004 · HUMAN + ENGINE</div>
            <h1>你好，我是 fo9c。<br />喜欢做能「摸得到」的软件。</h1>
            <p class="ab-s3-lead">
              相比一页严肃的履历表，我更想把工作台上的真实物件摊开给你看：一张可以随手晃动的工牌、撕下来就能带走的联络票根、还有凌晨写代码时一直在转的磁带。
            </p>
            <p class="ab-s3-sub">
              我专注在 WebGL 渲染、物理动效与空间型 AI 工具开发，擅长把抽象概念在极短时间内做成拥有实体阻尼感的高完成度交互产品。
            </p>
            <div class="ab-btn-row">
              <button type="button" class="ab-btn-dark" data-copy-email>复制邮箱 me@fo9c.cn</button>
              <button type="button" class="ab-btn-outline-light" data-open-resume>查看完整 A4 简历</button>
            </div>
          </div>
        </div>
      </section>

      <section class="ab-s3-desk-section">
        <div class="ab-wrap">
          <div class="ab-section-head">
            <span class="ab-mono ab-muted">MY DESK · TACTILE ARTIFACTS</span>
            <h2>桌面上的三件随身档案</h2>
          </div>

          <div class="ab-s3-desk-grid">
            <!-- Artifact 1: Tearable Contact Ticket -->
            <article class="ab-desk-card">
              <div class="ab-mono ab-muted">01 · TEARABLE PASS</div>
              <h3>可撕联络票根</h3>
              <div class="ab-ticket" id="ab-ticket">
                <div class="ab-ticket-top">
                  <div class="ab-mono ab-ticket-id">FO9C · DIRECT LINE</div>
                  <div class="ab-ticket-mail">me@fo9c.cn</div>
                  <div class="ab-mono ab-muted">CHINA · UTC+8 · REPLY &lt; 24H</div>
                </div>
                <button type="button" class="ab-ticket-stub" id="ab-ticket-tear">
                  <span class="ab-ticket-perf"></span>
                  <span class="ab-mono" id="ab-ticket-label">点击沿虚线撕下并复制邮箱 ✂</span>
                </button>
              </div>
            </article>

            <!-- Artifact 2: Midnight Cassette Deck -->
            <article class="ab-desk-card ab-desk-dark">
              <div class="ab-mono ab-muted-d">02 · MIDNIGHT DECK</div>
              <h3>写代码时的声景磁带</h3>
              <div class="ab-cassette">
                <div class="ab-cassette-window">
                  <div class="ab-reel" id="ab-reel-l"></div>
                  <div class="ab-tape-counter ab-mono" id="ab-tape-counter">02:17</div>
                  <div class="ab-reel" id="ab-reel-r"></div>
                </div>
                <div class="ab-cassette-label">
                  <span class="ab-mono" id="ab-tape-track">SIDE A · HAMILTON / NON-STOP</span>
                </div>
                <div class="ab-cassette-controls">
                  <button type="button" class="ab-tape-btn" id="ab-tape-play">▶ 转动磁带</button>
                  <button type="button" class="ab-tape-btn" id="ab-tape-next">切换曲目 ⏭</button>
                </div>
              </div>
            </article>

            <!-- Artifact 3: Hardware & Craft Spec -->
            <article class="ab-desk-card">
              <div class="ab-mono ab-muted">03 · WORKBENCH SPEC</div>
              <h3>日常武器库</h3>
              <dl class="ab-spec-dl">
                <div><dt>ENGINE</dt><dd>TypeScript · Three.js · GLSL</dd></div>
                <div><dt>DESIGN</dt><dd>Figma · Blender · Print Grid</dd></div>
                <div><dt>AUDIO</dt><dd>Web Audio Procedural Foley</dd></div>
                <div><dt>CLOCK</dt><dd class="ab-mono" data-live-clock>${formatChinaTime()} UTC+8</dd></div>
                <div><dt>STATUS</dt><dd class="ab-green-txt">开放 Q2/Q3 精选项目</dd></div>
              </dl>
            </article>
          </div>
        </div>
      </section>
    </div>
  `;

  // --- Verlet Lanyard Physics Simulation ---
  const canvas = stage.querySelector<HTMLCanvasElement>('#ab-lanyard-canvas');
  let rafId = 0;
  let flipped = false;
  let flipAnim = 0;
  let flipTarget = 0;
  const cleanups: Array<() => void> = [];

  if (canvas) {
    const ctx = canvas.getContext('2d');
    const N = 11;
    interface Node { x: number; y: number; ox: number; oy: number; }
    const nodes: Node[] = [];
    let w = 480;
    let h = 520;
    let segLen = 22;
    let dragging = false;
    let dragX = 0;
    let dragY = 0;
    let cardAngle = 0;
    let cardAngVel = 0;

    const initRope = () => {
      nodes.length = 0;
      const ax = w * 0.5;
      const ay = 18;
      for (let i = 0; i < N; i++) {
        const x = ax + Math.sin(i * 0.25) * 18;
        const y = ay + i * segLen;
        nodes.push({ x, y, ox: x - (i === N - 1 ? 10 : 0), oy: y });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(300, rect.width);
      h = Math.max(420, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      segLen = Math.min(24, Math.max(16, (h * 0.42) / N));
      if (nodes.length === 0) {
        initRope();
      } else {
        nodes[0].x = w * 0.5;
        nodes[0].y = 18;
      }
    };
    resize();
    window.addEventListener('resize', resize);
    cleanups.push(() => window.removeEventListener('resize', resize));

    const getLocalPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onDown = (e: PointerEvent) => {
      const p = getLocalPos(e);
      const end = nodes[N - 1];
      const dist = Math.hypot(p.x - end.x, p.y - (end.y + 88));
      if (dist < 130) {
        dragging = true;
        dragX = p.x;
        dragY = p.y - 72;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
        playDetentClick(0.95);
      }
    };
    const onMove = (e: PointerEvent) => {
      const p = getLocalPos(e);
      if (dragging) {
        dragX = p.x;
        dragY = Math.max(40, Math.min(h - 140, p.y - 72));
      } else {
        const end = nodes[N - 1];
        const dist = Math.hypot(p.x - end.x, p.y - (end.y + 88));
        canvas.style.cursor = dist < 120 ? 'grab' : 'default';
      }
    };
    const onUp = (e: PointerEvent) => {
      if (dragging) {
        dragging = false;
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
        canvas.style.cursor = 'grab';
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    cleanups.push(() => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    });

    const draw = () => {
      rafId = requestAnimationFrame(draw);
      if (!ctx) return;

      // Verlet integrate
      const ax = w * 0.5;
      const ay = 14;
      for (let i = 1; i < N; i++) {
        const n = nodes[i];
        const vx = (n.x - n.ox) * 0.985;
        const vy = (n.y - n.oy) * 0.985;
        n.ox = n.x;
        n.oy = n.y;
        n.x += vx;
        n.y += vy + (i === N - 1 ? 0.62 : 0.34);
      }

      if (dragging) {
        const last = nodes[N - 1];
        last.x += (dragX - last.x) * 0.45;
        last.y += (dragY - last.y) * 0.45;
      }

      // Distance constraints
      for (let iter = 0; iter < 14; iter++) {
        nodes[0].x = ax;
        nodes[0].y = ay;
        nodes[0].ox = ax;
        nodes[0].oy = ay;
        for (let i = 0; i < N - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - segLen) / d;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      // Card pendulum angle follows end rope velocity + gravity torque
      const prev = nodes[N - 2];
      const end = nodes[N - 1];
      const ropeAngle = Math.atan2(end.x - prev.x, Math.max(8, end.y - prev.y));
      const targetAngle = Math.max(-0.55, Math.min(0.55, -ropeAngle * 0.85));
      cardAngVel = (cardAngVel + (targetAngle - cardAngle) * 0.12) * 0.84;
      cardAngle += cardAngVel;

      flipAnim += (flipTarget - flipAnim) * 0.14;

      // Clear & subtle engineering dot matrix background
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(17,18,20,0.06)';
      for (let gx = 20; gx < w; gx += 26) {
        for (let gy = 20; gy < h; gy += 26) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      // Top anchor grommet
      ctx.fillStyle = '#16171A';
      ctx.beginPath();
      ctx.arc(ax, ay, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(17,18,20,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, ay, 13, 0, Math.PI * 2);
      ctx.stroke();

      // Woven lanyard strap (double ribbon + stitched edges)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Strap shadow
      ctx.strokeStyle = 'rgba(17,18,20,0.12)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(nodes[0].x + 5, nodes[0].y + 6);
      for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x + 5, nodes[i].y + 6);
      ctx.stroke();

      // Main charcoal fabric strap
      ctx.strokeStyle = '#1B1D22';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
      ctx.stroke();

      // Center emerald woven thread
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(nodes[0].x, nodes[0].y);
      for (let i = 1; i < N; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Draw ID Card hanging from `end`
      const cardW = 198;
      const cardH = 266;
      const scaleX = Math.cos(flipAnim * Math.PI);
      const showBack = scaleX < 0;

      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(cardAngle);

      // Metallic clasp
      ctx.fillStyle = '#383B44';
      ctx.fillRect(-13, -4, 26, 18);
      ctx.fillStyle = '#8B909C';
      ctx.fillRect(-7, 2, 14, 14);

      ctx.translate(0, 16);
      ctx.scale(Math.max(0.06, Math.abs(scaleX)), 1);

      // Card soft shadow
      ctx.shadowColor = 'rgba(17,18,20,0.22)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetX = 10 + cardAngle * 14;
      ctx.shadowOffsetY = 18;

      // Card body
      const r = 14;
      ctx.beginPath();
      ctx.moveTo(-cardW / 2 + r, 0);
      ctx.lineTo(cardW / 2 - r, 0);
      ctx.quadraticCurveTo(cardW / 2, 0, cardW / 2, r);
      ctx.lineTo(cardW / 2, cardH - r);
      ctx.quadraticCurveTo(cardW / 2, cardH, cardW / 2 - r, cardH);
      ctx.lineTo(-cardW / 2 + r, cardH);
      ctx.quadraticCurveTo(-cardW / 2, cardH, -cardW / 2, cardH - r);
      ctx.lineTo(-cardW / 2, r);
      ctx.quadraticCurveTo(-cardW / 2, 0, -cardW / 2 + r, 0);
      ctx.closePath();

      ctx.fillStyle = showBack ? '#FAF9F6' : '#16171A';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = showBack ? 'rgba(17,18,20,0.18)' : 'rgba(255,255,255,0.14)';
      ctx.stroke();

      // Slot punch hole
      ctx.fillStyle = showBack ? '#E6E3DC' : '#0B0C0E';
      ctx.beginPath();
      ctx.roundRect(-22, 10, 44, 7, 3.5);
      ctx.fill();

      if (!showBack) {
        // FRONT FACE: Dark studio pass
        // Subtle specular sheen shifting with swing angle
        const grad = ctx.createLinearGradient(-cardW / 2 + cardAngle * 120, 0, cardW / 2, cardH);
        grad.addColorStop(0, 'rgba(255,255,255,0.08)');
        grad.addColorStop(0.45, 'rgba(255,255,255,0.01)');
        grad.addColorStop(1, 'rgba(255,255,255,0.05)');
        ctx.fillStyle = grad;
        ctx.fill();

        // Top stripe & emerald LED
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.arc(-cardW / 2 + 22, 36, 3.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(244,242,238,0.6)';
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillText('PASS · #004', -cardW / 2 + 34, 39.5);
        ctx.fillText('UTC+8', cardW / 2 - 50, 39.5);

        // Stylized monochrome geometric avatar emblem
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-cardW / 2 + 18, 54, cardW - 36, 92);

        // Minimalist wireframe silhouette inside avatar box
        ctx.save();
        ctx.translate(0, 100);
        ctx.strokeStyle = '#F3F1EC';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, -10, 19, 24, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 34, 34, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(34,197,94,0.65)';
        ctx.beginPath();
        ctx.moveTo(-42, -8);
        ctx.lineTo(42, -8);
        ctx.stroke();
        ctx.restore();

        // Name & role
        ctx.fillStyle = '#F4F2EE';
        ctx.font = '700 26px "Space Grotesk", sans-serif';
        ctx.fillText('fo9c', -cardW / 2 + 18, 180);

        ctx.fillStyle = 'rgba(244,242,238,0.68)';
        ctx.font = '400 11px "Inter", sans-serif';
        ctx.fillText('Creative Technologist', -cardW / 2 + 18, 198);
        ctx.fillText('Code & Reality Studio', -cardW / 2 + 18, 213);

        // Barcode at bottom
        ctx.fillStyle = 'rgba(244,242,238,0.75)';
        let bx = -cardW / 2 + 18;
        const bars = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 2, 1, 2];
        for (let i = 0; i < bars.length && bx < cardW / 2 - 22; i++) {
          ctx.fillRect(bx, 232, bars[i] * 1.4, 18);
          bx += bars[i] * 1.4 + 2.8;
        }
      } else {
        // BACK FACE: Warm paper credentials
        ctx.fillStyle = '#111214';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('CREDENTIALS · BACK', -cardW / 2 + 18, 42);

        ctx.strokeStyle = 'rgba(17,18,20,0.14)';
        ctx.beginPath();
        ctx.moveTo(-cardW / 2 + 18, 52);
        ctx.lineTo(cardW / 2 - 18, 52);
        ctx.stroke();

        const rows = [
          ['CORE', 'WebGL2 / Three.js'],
          ['LANG', 'TypeScript / GLSL'],
          ['FOCUS', 'Spatial AI Canvas'],
          ['MAIL', 'me@fo9c.cn'],
          ['BASE', 'China · UTC+8']
        ];
        rows.forEach(([k, v], idx) => {
          const ry = 76 + idx * 30;
          ctx.fillStyle = '#62605A';
          ctx.font = '500 9px "JetBrains Mono", monospace';
          ctx.fillText(k, -cardW / 2 + 18, ry);
          ctx.fillStyle = '#111214';
          ctx.font = '500 11.5px "Inter", sans-serif';
          ctx.fillText(v, -cardW / 2 + 18, ry + 13);
        });

        ctx.fillStyle = '#16A34A';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('● AVAILABLE FOR SELECT WORK', -cardW / 2 + 18, 246);
      }
      ctx.restore();
    };
    draw();
  }

  const flipBtn = stage.querySelector<HTMLButtonElement>('#ab-lanyard-flip');
  if (flipBtn) {
    const onFlip = () => {
      playDetentClick(1.15);
      flipped = !flipped;
      flipTarget = flipped ? 1 : 0;
      flipBtn.textContent = flipped ? '翻回正面 ↻' : '翻转背面 ↻';
    };
    flipBtn.addEventListener('click', onFlip);
    cleanups.push(() => flipBtn.removeEventListener('click', onFlip));
  }

  // Tearable ticket
  const ticket = stage.querySelector<HTMLElement>('#ab-ticket');
  const tearBtn = stage.querySelector<HTMLButtonElement>('#ab-ticket-tear');
  const tearLabel = stage.querySelector<HTMLElement>('#ab-ticket-label');
  if (ticket && tearBtn && tearLabel) {
    const onTear = () => {
      if (ticket.classList.contains('is-torn')) {
        ticket.classList.remove('is-torn');
        tearLabel.textContent = '点击沿虚线撕下并复制邮箱 ✂';
        playDetentClick(0.9);
        return;
      }
      playPaperTear();
      ticket.classList.add('is-torn');
      tearLabel.textContent = '已撕下票根 · 已复制 me@fo9c.cn（点击复原）';
      navigator.clipboard?.writeText('me@fo9c.cn').catch(() => {});
    };
    tearBtn.addEventListener('click', onTear);
    cleanups.push(() => tearBtn.removeEventListener('click', onTear));
  }

  // Cassette deck
  const tracks = [
    'SIDE A · HAMILTON / NON-STOP',
    'SIDE A · BLADE RUNNER / RAIN SYNTH',
    'SIDE B · 02:17 AM / MECHANICAL KEYS'
  ];
  let trackIdx = 0;
  let playing = false;
  let tapeSecs = 137;
  const playBtn = stage.querySelector<HTMLButtonElement>('#ab-tape-play');
  const nextBtn = stage.querySelector<HTMLButtonElement>('#ab-tape-next');
  const trackEl = stage.querySelector<HTMLElement>('#ab-tape-track');
  const counterEl = stage.querySelector<HTMLElement>('#ab-tape-counter');
  const reelL = stage.querySelector<HTMLElement>('#ab-reel-l');
  const reelR = stage.querySelector<HTMLElement>('#ab-reel-r');

  if (playBtn && nextBtn && trackEl && counterEl && reelL && reelR) {
    const onPlay = () => {
      playKeyThock(2);
      playing = !playing;
      playBtn.textContent = playing ? '❚❚ 暂停磁带' : '▶ 转动磁带';
      reelL.classList.toggle('is-spinning', playing);
      reelR.classList.toggle('is-spinning', playing);
    };
    const onNext = () => {
      playKeyThock(5);
      trackIdx = (trackIdx + 1) % tracks.length;
      trackEl.textContent = tracks[trackIdx];
    };
    playBtn.addEventListener('click', onPlay);
    nextBtn.addEventListener('click', onNext);
    cleanups.push(() => {
      playBtn.removeEventListener('click', onPlay);
      nextBtn.removeEventListener('click', onNext);
    });
  }

  const timer = window.setInterval(() => {
    const clk = stage.querySelector('[data-live-clock]');
    if (clk) clk.textContent = `${formatChinaTime()} UTC+8`;
    if (playing && counterEl) {
      tapeSecs += 1;
      const m = String(Math.floor(tapeSecs / 60)).padStart(2, '0');
      const s = String(tapeSecs % 60).padStart(2, '0');
      counterEl.textContent = `${m}:${s}`;
    }
  }, 1000);

  return () => {
    cancelAnimationFrame(rafId);
    window.clearInterval(timer);
    cleanups.forEach((fn) => fn());
  };
}

// =========================================================================
// SCHEME 04: DARKROOM EDITORIAL FILM + OPTICAL HALFTONE PORTRAIT (Aristide / Keita)
// =========================================================================
function mountDarkroomScheme(stage: HTMLElement): () => void {
  const chapters = [
    {
      frame: '01 / 05',
      title: '为什么执着于手感',
      body: '屏幕是平的，但人的感知是立体的。我用着色器、物理惯性和微弱的声学反馈，让网页拥有类似实体书与光学仪器的「存在重量」。',
      meta: 'EXPOSURE · TACTILE CRAFT'
    },
    {
      frame: '02 / 05',
      title: '克制是一种更难的技术',
      body: '在 WebGL 里堆满粒子很容易；真正困难的是在全屏只留一种黑、一种暖纸与一点信号绿时，依然让人一眼记住你的节奏。',
      meta: 'EXPOSURE · RESTRAINT'
    },
    {
      frame: '03 / 05',
      title: '超越对话框的 AI 界面',
      body: '我认为下一代 AI 工具不该被困在垂直聊天流里。我正在探索无限画布、节点态上下文与可视化分支推演，让创造力回归空间思考。',
      meta: 'EXPOSURE · SPATIAL AI'
    },
    {
      frame: '04 / 05',
      title: '复古硬件的沉默秩序',
      body: '从索尼随身听、CRT 显像管到工业仪器旋钮，那些为功能而生的倒角、螺丝和丝印，持续滋养着我今天的 UI 与 3D 造型语言。',
      meta: 'EXPOSURE · INDUSTRIAL DNA'
    },
    {
      frame: '05 / 05',
      title: '开放对话与合作',
      body: '无论是打造一支令人屏息的互动官网、高难度 Web 图形工具，还是从 0 到 1 验证空间 AI 产品原型，我都乐意深入其中。',
      meta: 'EXPOSURE · COLLABORATION'
    }
  ];

  stage.innerHTML = `
    <div class="ab-s4">
      <div class="ab-wrap ab-s4-layout">
        <div class="ab-s4-left">
          <div class="ab-s4-topmeta">
            <span class="ab-mono">DARKROOM MONOGRAPH · FO9C</span>
            <span class="ab-mono ab-green-txt" id="ab-s4-frame">FRAME 01 / 05</span>
          </div>

          <h1 class="ab-s4-title">光影、代码，<br />与沉默的秩序。</h1>

          <div class="ab-s4-index" role="list">
            ${chapters
              .map(
                (c, i) => `
              <button type="button" class="ab-s4-item ${i === 0 ? 'is-active' : ''}" data-dr-idx="${i}">
                <span class="ab-mono ab-s4-num">0${i + 1}</span>
                <span class="ab-s4-item-title">${c.title}</span>
                <span class="ab-mono ab-s4-arrow">→</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="ab-s4-excerpt" id="ab-s4-excerpt">
            <div class="ab-mono ab-muted-d" id="ab-s4-ex-meta">${chapters[0].meta}</div>
            <p id="ab-s4-ex-body">${chapters[0].body}</p>
          </div>

          <div class="ab-btn-row">
            <button type="button" class="ab-btn-primary" data-copy-email>复制邮箱 me@fo9c.cn</button>
            <button type="button" class="ab-btn-outline-dark" data-open-resume>A4 打印简历</button>
          </div>
        </div>

        <div class="ab-s4-right">
          <div class="ab-s4-plate">
            <canvas id="ab-s4-canvas" aria-label="Optical darkroom halftone canvas"></canvas>
            <div class="ab-s4-plate-hud">
              <div class="ab-mode-row">
                <button type="button" class="ab-mode-btn is-active" data-dr-lens="optical">光学折射</button>
                <button type="button" class="ab-mode-btn" data-dr-lens="halftone">银盐网点</button>
                <button type="button" class="ab-mode-btn" data-dr-lens="slit">狭缝扫描</button>
              </div>
              <span class="ab-mono ab-muted-d">MOVE POINTER OVER FILM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  type LensMode = 'optical' | 'halftone' | 'slit';
  let lensMode: LensMode = 'optical';
  let activeChapter = 0;
  let rafId = 0;
  const cleanups: Array<() => void> = [];

  const frameEl = stage.querySelector<HTMLElement>('#ab-s4-frame');
  const metaEl = stage.querySelector<HTMLElement>('#ab-s4-ex-meta');
  const bodyEl = stage.querySelector<HTMLElement>('#ab-s4-ex-body');
  const itemBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-dr-idx]'));

  const selectChapter = (idx: number) => {
    if (idx === activeChapter) return;
    activeChapter = idx;
    playDetentClick(0.95 + idx * 0.05);
    itemBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    const ch = chapters[idx];
    if (frameEl) frameEl.textContent = `FRAME ${ch.frame}`;
    if (metaEl) metaEl.textContent = ch.meta;
    if (bodyEl) bodyEl.textContent = ch.body;
  };

  itemBtns.forEach((btn) => {
    const idx = Number(btn.dataset.drIdx || '0');
    const onEnter = () => selectChapter(idx);
    btn.addEventListener('mouseenter', onEnter);
    btn.addEventListener('click', onEnter);
    cleanups.push(() => {
      btn.removeEventListener('mouseenter', onEnter);
      btn.removeEventListener('click', onEnter);
    });
  });

  const lensBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-dr-lens]'));
  lensBtns.forEach((btn) => {
    const fn = () => {
      const m = btn.dataset.drLens as LensMode;
      if (!m) return;
      playDetentClick(1.1);
      lensMode = m;
      lensBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    };
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  // --- Optical Darkroom Canvas ---
  const canvas = stage.querySelector<HTMLCanvasElement>('#ab-s4-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const sampleCanvas = document.createElement('canvas');
    const sW = 96;
    const sH = 120;
    sampleCanvas.width = sW;
    sampleCanvas.height = sH;
    const sCtx = sampleCanvas.getContext('2d');

    let lumGrid = new Float32Array(sW * sH);
    let sourceImg: HTMLImageElement | null = null;
    let imgReady = false;

    // Immediate procedural chiaroscuro studio portrait fallback
    const fillProceduralLuma = () => {
      for (let y = 0; y < sH; y++) {
        for (let x = 0; x < sW; x++) {
          const u = (x / sW) * 2 - 1;
          const v = (y / sH) * 2 - 1;
          // Sculpted head + shoulder chiaroscuro lighting from upper-left
          const head = Math.exp(-((u * 2.15) ** 2 + ((v + 0.14) * 1.85) ** 2));
          const neck = Math.exp(-((u * 4.5) ** 2 + ((v - 0.34) * 4.5) ** 2)) * 0.72;
          const shoulders = Math.exp(-((u * 1.15) ** 2 + ((v - 0.85) * 2.2) ** 2)) * 0.85;
          const keyLight = Math.max(0, 0.65 - u * 0.65 - v * 0.3);
          const rimDist = (Math.abs(u) - 0.44) * 10;
          const rim = Math.exp(-(rimDist * rimDist)) * head * 0.85;
          const val = Math.min(1, (head + neck + shoulders) * keyLight + rim * 0.45);
          lumGrid[y * sW + x] = val;
        }
      }
    };
    fillProceduralLuma();

    // Load real studio photo if available and sample luminance
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!sCtx) return;
      const ratio = Math.max(sW / img.width, sH / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      sCtx.drawImage(img, (sW - dw) / 2, (sH - dh) / 2, dw, dh);
      const data = sCtx.getImageData(0, 0, sW, sH).data;
      for (let i = 0; i < sW * sH; i++) {
        const r = data[i * 4];
        const g = data[i * 4 + 1];
        const b = data[i * 4 + 2];
        lumGrid[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      }
      sourceImg = img;
      imgReady = true;
    };
    img.src = '/assets/creation-hands.jpg';

    let w = 480;
    let h = 580;
    const pointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(300, rect.width);
      h = Math.max(420, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    cleanups.push(() => window.removeEventListener('resize', resize));

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.ty = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };
    canvas.addEventListener('pointermove', onMove);
    cleanups.push(() => canvas.removeEventListener('pointermove', onMove));

    const startTime = performance.now();
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!ctx) return;
      const t = (now - startTime) * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.09;
      pointer.y += (pointer.ty - pointer.y) * 0.09;

      ctx.fillStyle = '#0B0C0E';
      ctx.fillRect(0, 0, w, h);

      const px = pointer.x * w;
      const py = pointer.y * h;

      if (lensMode === 'optical') {
        // Draw base dark monochrome photograph or sculptural contours
        if (imgReady && sourceImg) {
          ctx.save();
          ctx.filter = 'grayscale(100%) contrast(1.18) brightness(0.76)';
          const ratio = Math.max(w / sourceImg.width, h / sourceImg.height);
          const dw = sourceImg.width * ratio;
          const dh = sourceImg.height * ratio;
          ctx.drawImage(sourceImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
          ctx.restore();
        } else {
          // Draw soft chiaroscuro luminance field
          const cell = 10;
          for (let y = 0; y < h; y += cell) {
            for (let x = 0; x < w; x += cell) {
              const sx = Math.min(sW - 1, Math.floor((x / w) * sW));
              const sy = Math.min(sH - 1, Math.floor((y / h) * sH));
              const l = lumGrid[sy * sW + sx];
              const g = Math.floor(14 + l * 210);
              ctx.fillStyle = `rgb(${g},${g},${g - 3})`;
              ctx.fillRect(x, y, cell, cell);
            }
          }
        }

        // Optical loupe lens around pointer
        const radius = Math.min(w, h) * 0.24;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.clip();
        if (imgReady && sourceImg) {
          ctx.filter = 'grayscale(100%) contrast(1.38) brightness(1.04)';
          const ratio = Math.max(w / sourceImg.width, h / sourceImg.height) * 1.18;
          const dw = sourceImg.width * ratio;
          const dh = sourceImg.height * ratio;
          ctx.drawImage(
            sourceImg,
            (w - dw) / 2 - (pointer.x - 0.5) * 48,
            (h - dh) / 2 - (pointer.y - 0.5) * 48,
            dw,
            dh
          );
        }
        // Subtle green optical calibration cross inside loupe
        ctx.strokeStyle = 'rgba(34,197,94,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px - 18, py);
        ctx.lineTo(px + 18, py);
        ctx.moveTo(px, py - 18);
        ctx.lineTo(px, py + 18);
        ctx.stroke();
        ctx.restore();

        // Loupe outer ring
        ctx.strokeStyle = 'rgba(243,241,236,0.42)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (lensMode === 'halftone') {
        // Silver gelatin halftone dots reacting to cursor light + chapter phase
        const step = 11;
        for (let y = step * 0.5; y < h; y += step) {
          for (let x = step * 0.5; x < w; x += step) {
            const sx = Math.min(sW - 1, Math.floor((x / w) * sW));
            const sy = Math.min(sH - 1, Math.floor((y / h) * sH));
            let l = lumGrid[sy * sW + sx];
            const dist = Math.hypot(x - px, y - py);
            const boost = Math.exp(-(dist * dist) / (2 * 135 * 135));
            l = Math.min(1, l * 0.88 + boost * 0.42);
            const r = Math.max(0.6, l * (step * 0.48));
            ctx.fillStyle = boost > 0.55 ? '#22C55E' : '#EAE6DD';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        // Slit-scan horizontal silver strips
        const strips = 54;
        const sh = h / strips;
        for (let i = 0; i < strips; i++) {
          const y = i * sh;
          const ny = i / strips;
          const wave = Math.sin(ny * 8 + t * 1.9 + activeChapter * 1.1) * 14;
          const pull = Math.exp(-((ny - pointer.y) ** 2) / 0.03) * (pointer.x - 0.5) * 85;
          if (imgReady && sourceImg) {
            ctx.save();
            ctx.filter = 'grayscale(100%) contrast(1.25)';
            const sy = (i / strips) * sourceImg.height;
            const sSlice = sourceImg.height / strips;
            ctx.drawImage(sourceImg, 0, sy, sourceImg.width, sSlice, wave + pull, y, w, sh + 0.6);
            ctx.restore();
          } else {
            const sy = Math.min(sH - 1, Math.floor(ny * sH));
            let avg = 0;
            for (let k = 0; k < sW; k += 4) avg += lumGrid[sy * sW + k];
            avg /= sW / 4;
            const g = Math.floor(25 + avg * 195);
            ctx.fillStyle = `rgb(${g},${g},${g})`;
            ctx.fillRect(wave + pull, y, w, sh - 1.2);
          }
          if (Math.abs(ny - pointer.y) < 0.025) {
            ctx.fillStyle = 'rgba(34,197,94,0.6)';
            ctx.fillRect(0, y, w, 1.5);
          }
        }
      }

      // Film registration frame corner marks
      ctx.strokeStyle = 'rgba(244,242,238,0.28)';
      ctx.lineWidth = 1;
      const m = 16;
      const l = 14;
      ctx.beginPath();
      ctx.moveTo(m, m + l); ctx.lineTo(m, m); ctx.lineTo(m + l, m);
      ctx.moveTo(w - m - l, m); ctx.lineTo(w - m, m); ctx.lineTo(w - m, m + l);
      ctx.moveTo(m, h - m - l); ctx.lineTo(m, h - m); ctx.lineTo(m + l, h - m);
      ctx.moveTo(w - m - l, h - m); ctx.lineTo(w - m, h - m); ctx.lineTo(w - m, h - m - l);
      ctx.stroke();
    };
    rafId = requestAnimationFrame(render);
  }

  return () => {
    cancelAnimationFrame(rafId);
    cleanups.forEach((fn) => fn());
  };
}

// =========================================================================
// SCHEME 05: INTERACTIVE COMMAND DOSSIER + 5-AXIS STANCE EQUALIZER
// =========================================================================
function mountTerminalScheme(stage: HTMLElement): () => void {
  const axes = [
    { id: 'tactile', left: '极简零装饰', right: '实体物理质感', fo9c: 78 },
    { id: 'perf', left: '视觉张力优先', right: '极致性能预算', fo9c: 72 },
    { id: 'scope', left: '底层架构系统', right: '微交互与光影', fo9c: 64 },
    { id: 'ai', left: '确定性手写代码', right: '空间 AI 协同', fo9c: 68 },
    { id: 'pace', left: '长期雕塑打磨', right: '高频原型冲刺', fo9c: 58 }
  ];

  stage.innerHTML = `
    <div class="ab-s5">
      <div class="ab-wrap ab-s5-grid">
        <!-- Left Pane: Playable Dossier Terminal -->
        <section class="ab-s5-term-pane">
          <div class="ab-s5-term-bar">
            <span class="ab-mono">FO9C · INTERACTIVE DOSSIER SHELL</span>
            <span class="ab-mono ab-green-txt" data-live-clock>${formatChinaTime()} UTC+8</span>
          </div>

          <div class="ab-s5-output" id="ab-s5-output" aria-live="polite">
            <div class="ab-term-line ab-muted-d">FO9C PERSONAL ARCHIVE v2.6 — TYPE A COMMAND OR CLICK BELOW</div>
            <div class="ab-term-line"><span class="ab-green-txt">$</span> whoami</div>
            <div class="ab-term-block">fo9c — Creative Technologist &amp; Product Engineer (China, UTC+8).
Building tactile WebGL interfaces, spatial AI canvases &amp; quiet software tools.</div>
          </div>

          <div class="ab-s5-chips">
            <button type="button" class="ab-cmd-btn" data-cmd="whoami">whoami</button>
            <button type="button" class="ab-cmd-btn" data-cmd="philosophy">philosophy</button>
            <button type="button" class="ab-cmd-btn" data-cmd="stack">stack</button>
            <button type="button" class="ab-cmd-btn" data-cmd="experience">experience</button>
            <button type="button" class="ab-cmd-btn" data-cmd="now">now</button>
            <button type="button" class="ab-cmd-btn" data-cmd="contact">contact</button>
            <button type="button" class="ab-cmd-btn" data-cmd="resume">resume</button>
            <button type="button" class="ab-cmd-btn" data-cmd="clear">clear</button>
          </div>

          <form class="ab-s5-input-row" id="ab-s5-form">
            <span class="ab-mono ab-green-txt">fo9c@about:~$</span>
            <input type="text" id="ab-s5-input" autocomplete="off" spellcheck="false" placeholder="输入命令，例如 philosophy / stack / resume ..." />
            <button type="submit" class="ab-mono ab-s5-enter">ENTER</button>
          </form>
        </section>

        <!-- Right Pane: 5-Axis Engineering & Aesthetic Equalizer -->
        <section class="ab-s5-eq-pane">
          <div class="ab-s5-eq-head">
            <div>
              <div class="ab-mono ab-muted-d">CALIBRATION · WORKING STANCE</div>
              <h2>五维工程与审美倾向</h2>
            </div>
            <button type="button" class="ab-ghost-mini" id="ab-eq-reset">恢复 fo9c 基准</button>
          </div>

          <p class="ab-s5-eq-desc">
            白点是 <strong>fo9c 的真实偏好坐标</strong>。拖动滑块输入你理想中合作者的风格倾向，实时测算我们的共鸣度。
          </p>

          <div class="ab-s5-sliders">
            ${axes
              .map(
                (a) => `
              <div class="ab-eq-row">
                <div class="ab-eq-labels">
                  <span>${a.left}</span>
                  <span>${a.right}</span>
                </div>
                <div class="ab-eq-track-wrap">
                  <span class="ab-eq-benchmark" style="left:${a.fo9c}%" title="fo9c benchmark: ${a.fo9c}%"></span>
                  <input type="range" min="0" max="100" value="${a.fo9c}" class="ab-eq-slider" data-eq-id="${a.id}" />
                </div>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="ab-s5-fit-box">
            <div>
              <div class="ab-mono ab-muted-d">COLLABORATION RESONANCE</div>
              <div class="ab-s5-fit-note" id="ab-eq-note">完全吻合 fo9c 基准：克制表面 + 硬核图形工程。</div>
            </div>
            <div class="ab-s5-fit-score ab-mono" id="ab-eq-score">100%</div>
          </div>

          <div class="ab-btn-row">
            <button type="button" class="ab-btn-primary" data-copy-email>复制邮箱 me@fo9c.cn</button>
            <button type="button" class="ab-btn-outline-dark" data-open-resume>打开 A4 打印简历</button>
          </div>
        </section>
      </div>
    </div>
  `;

  const output = stage.querySelector<HTMLElement>('#ab-s5-output');
  const form = stage.querySelector<HTMLFormElement>('#ab-s5-form');
  const input = stage.querySelector<HTMLInputElement>('#ab-s5-input');
  const cleanups: Array<() => void> = [];

  const responses: Record<string, string> = {
    help: 'Available commands: whoami, philosophy, stack, experience, now, contact, resume, clear',
    whoami: 'fo9c — Independent Creative Technologist & Product Engineer.\nBased in China (UTC+8). Obsessed with physical tactile craft on the web.',
    philosophy: '01. Physics before animation — spring damping beats linear ease.\n02. Restraint is a senior skill — 3 colors, zero visual noise.\n03. One hand owns both shader math and typographic hierarchy.',
    stack: 'Graphics : WebGL2 · Three.js · GLSL · Canvas 2D\nProduct  : TypeScript · React · State Machines · Vite\nCraft    : Web Audio Foley · Print Grids · Spatial AI Canvas',
    experience: '2024–NOW  Independent Creative Technologist (Spatial AI & WebGL)\n2022–2024 Staff Interactive & Product Engineer\n2019–2022 Creative Developer & Prototyping Lead',
    now: 'Building  : OASIS lightweight volumetric web scenes (<2.7MB)\nExploring : Spatial canvas interfaces for human-AI co-creation\nListening : Hamilton (Non-Stop) @ 02:17 AM',
    contact: 'Email : me@fo9c.cn (copied to clipboard)\nZone  : Asia/Shanghai (UTC+8)\nReply : Usually within 24 hours.'
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd || !output) return;
    playKeyThock(cmd.length % 7);

    if (cmd === 'clear') {
      output.innerHTML = '<div class="ab-term-line ab-muted-d">SCREEN CLEARED · TYPE `help` FOR COMMANDS</div>';
      return;
    }

    const line = document.createElement('div');
    line.className = 'ab-term-line';
    line.innerHTML = `<span class="ab-green-txt">$</span> ${cmd.replace(/</g, '&lt;')}`;
    output.appendChild(line);

    const block = document.createElement('div');
    block.className = 'ab-term-block';

    if (cmd === 'resume') {
      block.textContent = 'Opening A4 print-ready Resume Sheet...';
      output.appendChild(block);
      openResumeModal();
    } else if (cmd === 'contact') {
      block.textContent = responses.contact;
      output.appendChild(block);
      navigator.clipboard?.writeText('me@fo9c.cn').catch(() => {});
    } else if (responses[cmd]) {
      block.textContent = responses[cmd];
      output.appendChild(block);
    } else {
      block.textContent = `Command not found: "${cmd}". Try: whoami, philosophy, stack, experience, now, contact, resume`;
      output.appendChild(block);
    }
    output.scrollTop = output.scrollHeight;
  };

  if (form && input) {
    const onSubmit = (e: Event) => {
      e.preventDefault();
      runCommand(input.value);
      input.value = '';
    };
    form.addEventListener('submit', onSubmit);
    cleanups.push(() => form.removeEventListener('submit', onSubmit));
  }

  const cmdBtns = Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-cmd]'));
  cmdBtns.forEach((btn) => {
    const fn = () => runCommand(btn.dataset.cmd || '');
    btn.addEventListener('click', fn);
    cleanups.push(() => btn.removeEventListener('click', fn));
  });

  // Equalizer calculation
  const sliders = Array.from(stage.querySelectorAll<HTMLInputElement>('.ab-eq-slider'));
  const scoreEl = stage.querySelector<HTMLElement>('#ab-eq-score');
  const noteEl = stage.querySelector<HTMLElement>('#ab-eq-note');

  const updateFit = () => {
    let totalDiff = 0;
    sliders.forEach((s, idx) => {
      totalDiff += Math.abs(Number(s.value) - axes[idx].fo9c);
    });
    const avgDiff = totalDiff / axes.length;
    const score = Math.max(12, Math.round(100 - avgDiff * 1.15));
    if (scoreEl) scoreEl.textContent = `${score}%`;
    if (noteEl) {
      if (score >= 88) {
        noteEl.textContent = '高度同频：我们会在材质细节、克制排版与 60fps 工程标准上聊到停不下来。';
      } else if (score >= 68) {
        noteEl.textContent = '互补型搭档：核心审美一致，但在节奏或取舍上能彼此带来新视角。';
      } else {
        noteEl.textContent = '张力碰撞区：你的偏好与我差异较大，适合做一次打破常规的实验性碰撞。';
      }
    }
  };

  sliders.forEach((s) => {
    const fn = () => {
      playDetentClick(0.9 + (Number(s.value) / 100) * 0.3);
      updateFit();
    };
    s.addEventListener('input', fn);
    cleanups.push(() => s.removeEventListener('input', fn));
  });

  const resetBtn = stage.querySelector<HTMLButtonElement>('#ab-eq-reset');
  if (resetBtn) {
    const fn = () => {
      playStampThud();
      sliders.forEach((s, idx) => {
        s.value = String(axes[idx].fo9c);
      });
      updateFit();
    };
    resetBtn.addEventListener('click', fn);
    cleanups.push(() => resetBtn.removeEventListener('click', fn));
  }

  const clockTimer = window.setInterval(() => {
    const clk = stage.querySelector('[data-live-clock]');
    if (clk) clk.textContent = `${formatChinaTime()} UTC+8`;
  }, 1000);

  return () => {
    window.clearInterval(clockTimer);
    cleanups.forEach((fn) => fn());
  };
}

// =========================================================================
// MAIN SCHEME SWITCHER CONTROLLER
// =========================================================================
function initAboutProposals(): void {
  const bar = document.getElementById('about-scheme-bar');
  const stage = document.getElementById('about-proposal-stage');
  const legacy = document.getElementById('about-legacy-original');
  if (!bar || !stage || !legacy) return;

  bar.innerHTML = `
    <div class="ab-bar-inner">
      <div class="ab-bar-top">
        <div class="ab-bar-meta">
          <span class="ab-mono ab-bar-kicker">ABOUT ME · 5 AWARD-WINNING DIRECTIONS</span>
          <span class="ab-bar-pitch" id="ab-bar-pitch"></span>
        </div>
        <span class="ab-mono ab-bar-ref" id="ab-bar-ref"></span>
      </div>
      <nav class="ab-bar-tabs" role="tablist" aria-label="About Me Design Schemes">
        ${SCHEMES.map(
          (s) => `
          <button type="button" role="tab" class="ab-tab" data-scheme-id="${s.id}" aria-selected="false">
            <span class="ab-mono ab-tab-num">${s.num}</span>
            <span>${s.label}</span>
          </button>
        `
        ).join('')}
      </nav>
    </div>
  `;

  const pitchEl = document.getElementById('ab-bar-pitch');
  const refEl = document.getElementById('ab-bar-ref');
  const tabs = Array.from(bar.querySelectorAll<HTMLButtonElement>('[data-scheme-id]'));

  let activeDispose: (() => void) | null = null;
  let activeId: SchemeId | null = null;

  const wireCommonActions = () => {
    stage.querySelectorAll<HTMLElement>('[data-open-resume]').forEach((el) => {
      el.addEventListener('click', () => openResumeModal());
    });
    stage.querySelectorAll<HTMLElement>('[data-copy-email]').forEach((el) => {
      const defText = el.textContent || '复制邮箱 me@fo9c.cn';
      el.addEventListener('click', () => copyEmailWithFeedback(el, defText));
    });
  };

  const activate = (id: SchemeId, fromUser = false) => {
    if (activeId === id) return;
    if (fromUser) playDetentClick(1.06);

    if (activeDispose) {
      activeDispose();
      activeDispose = null;
    }

    activeId = id;
    const meta = SCHEMES.find((s) => s.id === id) || SCHEMES[0];
    if (pitchEl) pitchEl.textContent = meta.pitch;
    if (refEl) refEl.textContent = `REF · ${meta.ref}`;

    tabs.forEach((t) => {
      const isCur = t.dataset.schemeId === id;
      t.classList.toggle('is-active', isCur);
      t.setAttribute('aria-selected', isCur ? 'true' : 'false');
    });

    if (id === 'original') {
      stage.innerHTML = '';
      stage.style.display = 'none';
      legacy.style.display = '';
      window.dispatchEvent(new Event('resize'));
    } else {
      legacy.style.display = 'none';
      stage.style.display = '';
      if (id === 'portrait3d') activeDispose = mountPortrait3DScheme(stage);
      else if (id === 'minimal') activeDispose = mountMinimalScheme(stage);
      else if (id === 'lanyard') activeDispose = mountLanyardScheme(stage);
      else if (id === 'darkroom') activeDispose = mountDarkroomScheme(stage);
      else if (id === 'terminal') activeDispose = mountTerminalScheme(stage);
      wireCommonActions();
    }

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('scheme', id);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history restrictions in sandboxed iframes
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.dataset.schemeId as SchemeId;
      if (id) activate(id, true);
    });
  });

  // Read initial scheme from URL query or default to 01 (3D Sculpted Portrait)
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('scheme') as SchemeId | null;
  const initial: SchemeId =
    requested && SCHEMES.some((s) => s.id === requested) ? requested : 'portrait3d';
  activate(initial, false);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAboutProposals);
} else {
  initAboutProposals();
}
