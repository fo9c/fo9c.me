import { EXHIBITS_THEMES_1_AND_2, type CuratedExhibit } from './lab-exhibits-a';
import { EXHIBITS_THEMES_3_TO_5 } from './lab-exhibits-b';

interface ReelCuratedMeta {
  id: string;
  catEn: string;
  catZh: string;
  specEn: string;
  specZh: string;
  hintEn: string;
  hintZh: string;
  year: string;
}

interface ReelEntry {
  exhibit: CuratedExhibit;
  meta: ReelCuratedMeta;
  index: number;
  numLabel: string;
}

const REEL_CURATION: ReelCuratedMeta[] = [
  {
    id: 't1-lanyard',
    catEn: 'Physics · Verlet',
    catZh: '物理 · 绳索约束',
    specEn: '12-Node Verlet Rope + Specular Pass',
    specZh: '12 节点 Verlet 绳索 + 动态扫光',
    hintEn: 'Drag & flick the lanyard badge to feel pendulum inertia.',
    hintZh: '按住工牌拖拽甩动，感受真实摆锤重量与金属镭射扫光。',
    year: '2025',
  },
  {
    id: 't3-rotary',
    catEn: 'Hardware · Tactile',
    catZh: '硬件 · 阻尼触感',
    specEn: '24-Detent Encoder + WebAudio Click',
    specZh: '24 档阻尼编码器 + 机械微动声',
    hintEn: 'Rotate the knurled aluminum dial to step through detents.',
    hintZh: '转动滚花铝制旋钮，体验逐格机械阻尼与精密刻度反馈。',
    year: '2025',
  },
  {
    id: 't2-lenticular',
    catEn: 'Optics · Material',
    catZh: '光学 · 柱面玻璃',
    specEn: 'Fluted Glass Phase-Sliced Dual Poster',
    specZh: '长虹玻璃逐条相位切片双海报',
    hintEn: 'Sweep horizontally across the ribbed glass to shift imagery.',
    hintZh: '左右划过竖向条纹玻璃，在两幅画面间实现光学无缝变图。',
    year: '2025',
  },
  {
    id: 't1-receipt',
    catEn: 'Object · Mechanical',
    catZh: '器物 · 步进机械',
    specEn: 'Stepper Thermal Printer + Tear Threshold',
    specZh: '步进热敏出纸 + 锯齿撕断阈值',
    hintEn: 'Print a live timestamped receipt, then pull downward to tear.',
    hintZh: '点击步进打印实时热敏小票，按住纸条向下拉超过阈值撕断。',
    year: '2025',
  },
  {
    id: 't3-splitflap',
    catEn: 'Hardware · Kinetic',
    catZh: '硬件 · 机械翻页',
    specEn: 'Solari Split-Flap Cascade Board',
    specZh: '索拉里级联机械翻页时刻牌',
    hintEn: 'Pick a preset or type your own word to trigger the flap cascade.',
    hintZh: '点击预设或输入字母，触发机场时刻牌般的机械级联翻动。',
    year: '2025',
  },
  {
    id: 't2-compass',
    catEn: 'Spatial · Field',
    catZh: '空间 · 磁偶极场',
    specEn: '54-Needle Spring-Damped Dipole Array',
    specZh: '54 枚弹簧阻尼磁针阵列',
    hintEn: 'Guide the magnetic field with your cursor; click to invert polarity.',
    hintZh: '移动指针牵引 54 枚磁针偏转，点击瞬间翻转南北磁极波。',
    year: '2025',
  },
  {
    id: 't5-island',
    catEn: 'Interface · Spring',
    catZh: '界面 · 弹性态变',
    specEn: 'Fluid Dynamic Capsule State Machine',
    specZh: '流态灵动胶囊多态切换器',
    hintEn: 'Switch between live states to inspect spring overshoot & morphing.',
    hintZh: '点击下方不同工作态，体验果冻般顺滑的灵动岛形态跃迁。',
    year: '2025',
  },
  {
    id: 't5-pluck',
    catEn: 'Typography · Acoustic',
    catZh: '字体 · 声学弦振',
    specEn: 'Interactive Elastic Baseline Strings',
    specZh: '可拨动弹性文字基准弦',
    hintEn: 'Strum across the typographic strings to pluck harmonic ripples.',
    hintZh: '用光标拨过弹性文字基线，触发真实的弦振波纹与阻尼回弹。',
    year: '2025',
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getLang(): 'en' | 'zh' {
  return document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en';
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function initAristideReel(): void {
  const runwayEl = document.getElementById('lab-aristide-reel');
  if (!runwayEl) return;

  const stickyEl = runwayEl.querySelector<HTMLElement>('.ar-sticky');
  const viewportEl = runwayEl.querySelector<HTMLElement>('.ar-viewport');
  const trackEl = runwayEl.querySelector<HTMLElement>('.ar-track');
  const progressFillEl = runwayEl.querySelector<HTMLElement>('#js-ar-progress-fill');
  const indexSpanEl = runwayEl.querySelector<HTMLElement>('#js-ar-index');
  const titleInnerEl = runwayEl.querySelector<HTMLElement>('#js-ar-title-inner');
  const metaRowEl = runwayEl.querySelector<HTMLElement>('#js-ar-meta-row');
  const hintInnerEl = runwayEl.querySelector<HTMLElement>('#js-ar-hint-inner');
  const scrubberEl = runwayEl.querySelector<HTMLElement>('#js-ar-scrubber');
  const scrubHoverEl = runwayEl.querySelector<HTMLElement>('#js-ar-scrub-hover');
  const prevButtonEl = runwayEl.querySelector<HTMLButtonElement>('#js-ar-prev');
  const nextButtonEl = runwayEl.querySelector<HTMLButtonElement>('#js-ar-next');

  if (
    !stickyEl ||
    !viewportEl ||
    !trackEl ||
    !progressFillEl ||
    !indexSpanEl ||
    !titleInnerEl ||
    !metaRowEl ||
    !hintInnerEl ||
    !scrubberEl ||
    !scrubHoverEl ||
    !prevButtonEl ||
    !nextButtonEl
  ) {
    return;
  }

  const runway: HTMLElement = runwayEl;
  const sticky: HTMLElement = stickyEl;
  const viewport: HTMLElement = viewportEl;
  const track: HTMLElement = trackEl;
  const progressFill: HTMLElement = progressFillEl;
  const indexEl: HTMLElement = indexSpanEl;
  const titleInner: HTMLElement = titleInnerEl;
  const metaRow: HTMLElement = metaRowEl;
  const hintInner: HTMLElement = hintInnerEl;
  const scrubber: HTMLElement = scrubberEl;
  const scrubHover: HTMLElement = scrubHoverEl;
  const prevBtn: HTMLButtonElement = prevButtonEl;
  const nextBtn: HTMLButtonElement = nextButtonEl;

  const allExhibits = [...EXHIBITS_THEMES_1_AND_2, ...EXHIBITS_THEMES_3_TO_5];
  const byId = new Map<string, CuratedExhibit>(allExhibits.map((e) => [e.id, e]));

  const entries: ReelEntry[] = [];
  for (const meta of REEL_CURATION) {
    const exhibit = byId.get(meta.id);
    if (exhibit) {
      const idx = entries.length;
      entries.push({
        exhibit,
        meta,
        index: idx,
        numLabel: pad2(idx + 1),
      });
    }
  }

  if (entries.length === 0) return;

  const total = entries.length;
  const maxIndex = total - 1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic runway height: smooth Aristide scroll pacing (~54vh per transition)
  const setRunwayHeight = () => {
    const isCompact = window.innerWidth <= 768;
    const stepVh = isCompact ? 46 : 54;
    runway.style.height = `calc(100svh + ${maxIndex * stepVh}vh)`;
  };
  setRunwayHeight();

  // Build card DOM & active-window mount registry
  interface CardRuntime {
    el: HTMLElement;
    shell: HTMLElement;
    stage: HTMLElement;
    placeholder: HTMLElement;
    catEl: HTMLElement;
    resetBtn: HTMLButtonElement;
    cleanup: (() => void) | null;
    mounted: boolean;
  }

  const cards: CardRuntime[] = [];
  const ticks: HTMLButtonElement[] = [];

  track.innerHTML = '';
  scrubber.innerHTML = '';

  entries.forEach((entry, i) => {
    const card = document.createElement('article');
    card.className = 'ar-card';
    card.dataset.index = String(i);
    card.setAttribute('aria-label', `${entry.numLabel} ${entry.exhibit.titleEn}`);

    const shell = document.createElement('div');
    shell.className = 'ar-card-shell';

    // Top razor hairline chrome inside card
    const bar = document.createElement('div');
    bar.className = 'ar-card-bar';

    const barLeft = document.createElement('div');
    barLeft.className = 'ar-card-bar-left';
    const numSpan = document.createElement('span');
    numSpan.className = 'ar-card-num';
    numSpan.textContent = entry.numLabel;
    const catSpan = document.createElement('span');
    catSpan.className = 'ar-card-cat';
    barLeft.append(numSpan, catSpan);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ar-card-reset';
    resetBtn.setAttribute('aria-label', 'Reset component');
    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      remountCard(i);
    });

    bar.append(barLeft, resetBtn);

    // Interactive stage host
    const stageWrap = document.createElement('div');
    stageWrap.className = 'ar-card-stage-wrap';

    const stage = document.createElement('div');
    stage.className = 'ar-card-stage';

    const placeholder = document.createElement('div');
    placeholder.className = 'ar-card-placeholder';
    placeholder.innerHTML = `
      <span class="ar-ph-num">${entry.numLabel}</span>
      <span class="ar-ph-title">${entry.exhibit.titleEn}</span>
      <span class="ar-ph-sub">${entry.meta.specEn}</span>
    `;

    // Clicking a non-active flanking card glides straight to it
    card.addEventListener('click', (e) => {
      if (i !== activeIndex) {
        e.preventDefault();
        e.stopPropagation();
        scrollToIndex(i);
      }
    });

    stageWrap.append(placeholder, stage);
    shell.append(bar, stageWrap);
    card.appendChild(shell);
    track.appendChild(card);

    cards.push({
      el: card,
      shell,
      stage,
      placeholder,
      catEl: catSpan,
      resetBtn,
      cleanup: null,
      mounted: false,
    });

    // Precision Aristide scrubber tick
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.className = 'ar-tick';
    tick.setAttribute('aria-label', `${entry.numLabel} ${entry.exhibit.titleEn}`);
    tick.innerHTML = `<span class="ar-tick-bar"></span><span class="ar-tick-num">${entry.numLabel}</span>`;
    tick.addEventListener('click', () => scrollToIndex(i));
    tick.addEventListener('mouseenter', () => {
      const lang = getLang();
      scrubHover.textContent = `${entry.numLabel} · ${lang === 'zh' ? entry.exhibit.title : entry.exhibit.titleEn}`;
      scrubHover.classList.add('is-visible');
    });
    tick.addEventListener('mouseleave', () => {
      scrubHover.classList.remove('is-visible');
    });
    scrubber.appendChild(tick);
    ticks.push(tick);
  });

  function mountCard(idx: number): void {
    const rt = cards[idx];
    if (!rt || rt.mounted) return;
    rt.mounted = true;
    rt.stage.innerHTML = '';
    rt.el.classList.add('is-mounted');
    try {
      const cleanup = entries[idx].exhibit.mount(rt.stage);
      rt.cleanup = typeof cleanup === 'function' ? cleanup : null;
    } catch {
      rt.cleanup = null;
    }
  }

  function unmountCard(idx: number): void {
    const rt = cards[idx];
    if (!rt || !rt.mounted) return;
    if (rt.cleanup) {
      try {
        rt.cleanup();
      } catch {
        // Ignore teardown errors
      }
    }
    rt.cleanup = null;
    rt.mounted = false;
    rt.stage.innerHTML = '';
    rt.el.classList.remove('is-mounted');
  }

  function remountCard(idx: number): void {
    unmountCard(idx);
    mountCard(idx);
  }

  // Keep active ± 1 cards live so incoming slides are already rendered & interactive
  function syncMountedWindow(centerIdx: number): void {
    for (let i = 0; i < total; i++) {
      const dist = Math.abs(i - centerIdx);
      if (dist <= 1) {
        mountCard(i);
      } else if (dist >= 2) {
        unmountCard(i);
      }
    }
  }

  // Geometry metrics (recalculated cleanly on resize)
  let cardW = 580;
  let cardGap = 56;
  let stride = cardW + cardGap;

  function measureMetrics(): void {
    const vw = window.innerWidth;
    if (vw <= 640) {
      cardW = Math.round(clamp(vw * 0.86, 290, 440));
      cardGap = 22;
    } else if (vw <= 1024) {
      cardW = Math.round(clamp(vw * 0.64, 420, 560));
      cardGap = 38;
    } else {
      cardW = Math.round(clamp(vw * 0.48, 520, 680));
      cardGap = Math.round(clamp(vw * 0.045, 44, 76));
    }
    stride = cardW + cardGap;
    runway.style.setProperty('--ar-card-w', `${cardW}px`);
    setRunwayHeight();
  }

  // Scroll mapping helpers
  function getRunwayRange(): { startY: number; scrollable: number } {
    const rect = runway.getBoundingClientRect();
    const startY = window.scrollY + rect.top;
    const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
    return { startY, scrollable };
  }

  function getTargetFromScroll(): number {
    const rect = runway.getBoundingClientRect();
    const scrollable = Math.max(1, runway.offsetHeight - window.innerHeight);
    const p = clamp(-rect.top / scrollable, 0, 1);
    return p * maxIndex;
  }

  function scrollToIndex(idx: number): void {
    const clamped = clamp(Math.round(idx), 0, maxIndex);
    const { startY, scrollable } = getRunwayRange();
    const targetY = startY + (clamped / maxIndex) * scrollable;
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  // Localized static & active text sync
  let activeIndex = 0;
  let displayedIndex = -1;

  function syncCardStaticLabels(): void {
    const lang = getLang();
    const resetLabel = lang === 'zh' ? '重置' : 'RESET';
    cards.forEach((rt, i) => {
      const entry = entries[i];
      rt.catEl.textContent = lang === 'zh' ? entry.meta.catZh : entry.meta.catEn;
      rt.resetBtn.textContent = resetLabel;
      const phTitle = rt.placeholder.querySelector('.ar-ph-title');
      const phSub = rt.placeholder.querySelector('.ar-ph-sub');
      if (phTitle) phTitle.textContent = lang === 'zh' ? entry.exhibit.title : entry.exhibit.titleEn;
      if (phSub) phSub.textContent = lang === 'zh' ? entry.meta.specZh : entry.meta.specEn;
    });

    // Update section bilingual labels
    const kicker = runway.querySelector<HTMLElement>('#js-ar-kicker');
    const cue = runway.querySelector<HTMLElement>('#js-ar-cue');
    if (kicker) {
      kicker.textContent =
        lang === 'zh' ? '交互小组件展廊 · 独立微实验' : 'MICRO-COMPONENTS REEL · SELECTED STUDIES';
    }
    if (cue) {
      cue.textContent = lang === 'zh' ? '滚动或横滑切换' : 'SCROLL OR SWIPE';
    }
  }

  function updateEditorialReadout(idx: number, force = false): void {
    if (idx === displayedIndex && !force) return;
    const prevIdx = displayedIndex;
    displayedIndex = idx;
    const entry = entries[idx];
    const lang = getLang();
    const dir = prevIdx === -1 ? 0 : idx > prevIdx ? 1 : -1;

    indexEl.textContent = `${entry.numLabel} / ${pad2(total)}`;
    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx === maxIndex;

    const nextTitle = lang === 'zh' ? entry.exhibit.title : entry.exhibit.titleEn;
    const nextCat = lang === 'zh' ? entry.meta.catZh : entry.meta.catEn;
    const nextSpec = lang === 'zh' ? entry.meta.specZh : entry.meta.specEn;
    const nextHint = lang === 'zh' ? entry.meta.hintZh : entry.meta.hintEn;

    metaRow.innerHTML = `
      <span class="ar-meta-cat">${nextCat}</span>
      <span class="ar-meta-sep" aria-hidden="true">·</span>
      <span class="ar-meta-spec">${nextSpec}</span>
      <span class="ar-meta-sep" aria-hidden="true">·</span>
      <span class="ar-meta-year">${entry.meta.year}</span>
    `;

    // Aristide masked vertical glide when title swaps
    if (!reducedMotion && dir !== 0 && !force) {
      titleInner.style.transition = 'none';
      titleInner.style.transform = `translate3d(0, ${dir * 34}%, 0)`;
      titleInner.style.opacity = '0';
      titleInner.textContent = nextTitle;

      hintInner.style.transition = 'none';
      hintInner.style.transform = `translate3d(0, ${dir * 26}%, 0)`;
      hintInner.style.opacity = '0';
      hintInner.textContent = nextHint;

      // Force style flush cleanly before gliding in
      void titleInner.offsetHeight;

      titleInner.style.transition =
        'transform 0.52s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.42s ease';
      titleInner.style.transform = 'translate3d(0, 0, 0)';
      titleInner.style.opacity = '1';

      hintInner.style.transition =
        'transform 0.56s cubic-bezier(0.16, 1, 0.3, 1) 0.04s, opacity 0.44s ease 0.04s';
      hintInner.style.transform = 'translate3d(0, 0, 0)';
      hintInner.style.opacity = '1';
    } else {
      titleInner.textContent = nextTitle;
      titleInner.style.transform = 'translate3d(0, 0, 0)';
      titleInner.style.opacity = '1';
      hintInner.textContent = nextHint;
      hintInner.style.transform = 'translate3d(0, 0, 0)';
      hintInner.style.opacity = '1';
    }

    cards.forEach((rt, i) => {
      rt.el.classList.toggle('is-active', i === idx);
    });
    ticks.forEach((tick, i) => {
      tick.classList.toggle('is-active', i === idx);
      tick.setAttribute('aria-current', i === idx ? 'true' : 'false');
    });

    syncMountedWindow(idx);
  }

  // Horizontal trackpad swipe support inside the sticky viewport
  sticky.addEventListener(
    'wheel',
    (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15 && Math.abs(e.deltaX) > 2) {
        const rect = runway.getBoundingClientRect();
        const inStickyZone = rect.top <= 4 && rect.bottom >= window.innerHeight - 4;
        if (!inStickyZone) return;
        const p = getTargetFromScroll();
        const atStart = p <= 0.002 && e.deltaX < 0;
        const atEnd = p >= maxIndex - 0.002 && e.deltaX > 0;
        if (atStart || atEnd) return;
        e.preventDefault();
        window.scrollBy({ top: e.deltaX * 1.25, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    { passive: false }
  );

  // Outer-canvas drag-to-scrub (never intercepts pointer inside active component stage!)
  let dragActive = false;
  let dragStartX = 0;
  let dragStartScrollY = 0;

  viewport.addEventListener('pointerdown', (e: PointerEvent) => {
    if (e.button !== 0) return;
    const targetEl = e.target as HTMLElement | null;
    if (!targetEl) return;
    // Allow live interactive components & buttons to own their own pointer interactions
    if (targetEl.closest('.ar-card.is-active .ar-card-stage')) return;
    if (targetEl.closest('button, a, input, textarea, select')) return;

    dragActive = true;
    dragStartX = e.clientX;
    dragStartScrollY = window.scrollY;
    viewport.classList.add('is-dragging');
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e: PointerEvent) => {
    if (!dragActive) return;
    const dx = dragStartX - e.clientX;
    const { scrollable } = getRunwayRange();
    const pxPerCard = Math.max(240, stride * 0.72);
    const scrollDelta = (dx / pxPerCard) * (scrollable / maxIndex);
    window.scrollTo({ top: dragStartScrollY + scrollDelta, behavior: 'instant' as ScrollBehavior });
  });

  const endDrag = (e: PointerEvent) => {
    if (!dragActive) return;
    dragActive = false;
    viewport.classList.remove('is-dragging');
    if (viewport.hasPointerCapture(e.pointerId)) {
      viewport.releasePointerCapture(e.pointerId);
    }
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // Prev / Next buttons + keyboard navigation when section is visible
  prevBtn.addEventListener('click', () => scrollToIndex(activeIndex - 1));
  nextBtn.addEventListener('click', () => scrollToIndex(activeIndex + 1));

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    // Do not hijack keys if the curated 25 fullscreen modal is open
    const modal = document.getElementById('js-c25-modal');
    if (modal && modal.classList.contains('is-open')) return;

    const rect = runway.getBoundingClientRect();
    const visible = rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.5;
    if (!visible) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToIndex(activeIndex - 1);
    }
  });

  // Inertial Aristide animation loop
  let currentPos = getTargetFromScroll();
  let targetPos = currentPos;
  let smoothVel = 0;
  let lastTime = performance.now();
  let rafId = 0;
  let isVisibleInDoc = true;

  function renderFrame(now: number): void {
    const dt = clamp((now - lastTime) / 1000, 0.004, 0.05);
    lastTime = now;

    targetPos = getTargetFromScroll();
    const prevPos = currentPos;

    if (reducedMotion) {
      currentPos = targetPos;
      smoothVel = 0;
    } else {
      // Critically damped Aristide inertial glide
      const alpha = 1 - Math.exp(-8.8 * dt);
      currentPos += (targetPos - currentPos) * alpha;
      if (Math.abs(targetPos - currentPos) < 0.0004) {
        currentPos = targetPos;
      }
      const instVel = (currentPos - prevPos) / dt;
      smoothVel += (instVel - smoothVel) * (1 - Math.exp(-11.5 * dt));
      if (Math.abs(smoothVel) < 0.002) smoothVel = 0;
    }

    const progress = maxIndex > 0 ? clamp(currentPos / maxIndex, 0, 1) : 0;
    progressFill.style.transform = `scaleX(${Math.max(0.02, progress)})`;

    // Velocity-coupled micro-shear (Aristide elastic inertia)
    const skewDeg = reducedMotion ? 0 : clamp(-smoothVel * 1.15, -3.4, 3.4);

    // Update each card's optical transform
    for (let i = 0; i < total; i++) {
      const rt = cards[i];
      const d = i - currentPos;
      const absD = Math.abs(d);
      const tx = d * stride;
      const ty = Math.min(absD, 1.5) * 14;
      const scale = 1 - Math.min(absD, 1.35) * 0.115;
      const opacity = clamp(1 - Math.min(absD, 1.45) * 0.56, 0.16, 1);

      rt.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      rt.el.style.opacity = opacity.toFixed(3);
      rt.el.style.zIndex = String(20 - Math.round(Math.min(absD, 10) * 2));

      // Subtle elastic velocity shear & inner optical depth
      rt.shell.style.transform =
        Math.abs(skewDeg) > 0.02 ? `skewX(${skewDeg.toFixed(2)}deg)` : 'none';

      // Organic Gaussian height wave across bottom Aristide index ticks
      const tickBar = ticks[i].querySelector<HTMLElement>('.ar-tick-bar');
      if (tickBar) {
        const proximity = Math.exp(-(d * d) * 2.2);
        const h = 10 + proximity * 16;
        tickBar.style.height = `${h.toFixed(1)}px`;
        tickBar.style.opacity = (0.34 + proximity * 0.66).toFixed(2);
      }
    }

    const nearest = clamp(Math.round(currentPos), 0, maxIndex);
    if (nearest !== activeIndex) {
      activeIndex = nearest;
      updateEditorialReadout(activeIndex);
    }

    if (isVisibleInDoc) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
    }
  }

  function ensureRunning(): void {
    if (!rafId && isVisibleInDoc) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  // Pause rAF loop only when section is completely far outside viewport (saves battery)
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (list) => {
        const entry = list[0];
        isVisibleInDoc = Boolean(entry && entry.isIntersecting);
        if (isVisibleInDoc) {
          ensureRunning();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '250px 0px 250px 0px' }
    );
    io.observe(runway);
  }

  // React to site-wide EN/CN language toggle
  window.addEventListener('fo9c:langchange', () => {
    syncCardStaticLabels();
    updateEditorialReadout(activeIndex, true);
  });

  window.addEventListener('resize', () => {
    measureMetrics();
  });

  // Boot cleanly
  measureMetrics();
  syncCardStaticLabels();
  activeIndex = clamp(Math.round(currentPos), 0, maxIndex);
  updateEditorialReadout(activeIndex, true);
  ensureRunning();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAristideReel, { once: true });
} else {
  initAristideReel();
}
