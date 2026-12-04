import { isLabSoundEnabled, playDetentClick, setLabSoundEnabled } from './lab-audio';
import { EXHIBITS_THEMES_1_AND_2, type CuratedExhibit } from './lab-exhibits-a';
import { EXHIBITS_THEMES_3_TO_5 } from './lab-exhibits-b';

interface ThemeMeta {
  id: string;
  indexLabel: string;
  shortLabel: string;
  title: string;
  titleEn: string;
  summary: string;
}

const CURATED_THEMES: ThemeMeta[] = [
  {
    id: 'objects',
    indexLabel: '01',
    shortLabel: '01 · 物理拟物与吊牌',
    title: '物理拟物与交互吊牌',
    titleEn: 'Physical Artifacts & Badges',
    summary:
      '参考顶级创意工作室独立站标志性手法：将工牌吊绳、全息金属卡、热敏小票机、抽拉黑胶与模切贴纸做成真实可拖拽、可撕断、带物理重量的桌面物件。',
  },
  {
    id: 'spatial',
    indexLabel: '02',
    shortLabel: '02 · 3D 空间与光学',
    title: '3D 空间与光学材质',
    titleEn: 'Spatial Optics & Depth',
    summary:
      '超越常规 Shader 滤镜：模拟非球面光学放大镜、磁偶极罗盘矩阵、建筑长虹玻璃光栅变图、等轴测体块高程波与 CSS 3D 空间索引卡堆。',
  },
  {
    id: 'hardware',
    indexLabel: '03',
    shortLabel: '03 · 工业硬件与仪表',
    title: '工业硬件与触觉仪表',
    titleEn: 'Tactile Hardware & Instruments',
    summary:
      '致敬 Teenage Engineering 与广播级模拟仪器：24 档阻尼旋钮、Solari 机场翻页牌、客制化宏键盘、暖琥珀双表头 VU 电平表与绿屏李萨如示波器。',
  },
  {
    id: 'darkroom',
    indexLabel: '04',
    shortLabel: '04 · 印刷暗房与材料',
    title: '印刷暗房与物理材料',
    titleEn: 'Print Darkroom & Paper Craft',
    summary:
      '将实体暗房与独立印刷工艺转译到交互画布：荧光孔版三色套印、红光显影液显像盘、木柄档案印章、可刮银箔涂层卡与 35mm 胶片观片接触表。',
  },
  {
    id: 'kinetic',
    indexLabel: '05',
    shortLabel: '05 · 动态字体与微交互',
    title: '动态字体与独立站微交互',
    titleEn: 'Kinetic Type & Indie Micro-Craft',
    summary:
      '独立设计工程师代表作谱系：可抛玩重力字母积木、28 层狭缝扫描时间扭曲字、高斯核磁吸停靠栏、四态弹簧灵动岛与五声音阶可拨文字弦。',
  },
];

const ALL_EXHIBITS: CuratedExhibit[] = [
  ...EXHIBITS_THEMES_1_AND_2,
  ...EXHIBITS_THEMES_3_TO_5,
];

function initVisualArchive(): void {
  const archiveSec = document.getElementById('lab-visual-archive');
  const toggleBtn = document.getElementById('js-archive-toggle');
  const lightbox = document.getElementById('js-archive-lightbox');
  const lbImg = document.getElementById('js-archive-lb-img') as HTMLImageElement | null;
  const lbCaption = document.getElementById('js-archive-lb-caption');
  const lbClose = document.getElementById('js-archive-lb-close');

  if (archiveSec && toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const collapsed = archiveSec.classList.toggle('is-collapsed');
      toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      toggleBtn.textContent = collapsed ? '展开参考图与三视图 ▾' : '收起视觉档案 ▴';
    });
  }

  if (lightbox && lbImg && lbCaption) {
    const closeLb = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll<HTMLElement>('[data-archive-src]').forEach((card) => {
      card.addEventListener('click', () => {
        const src = card.dataset.archiveSrc;
        const caption = card.dataset.archiveCaption || '';
        if (!src) return;
        lbImg.src = src;
        lbImg.alt = caption;
        lbCaption.textContent = caption;
        lightbox.classList.add('is-open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      });
    });

    lbClose?.addEventListener('click', closeLb);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLb();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLb();
      }
    });
  }
}

function initCuratedHub(): void {
  const root = document.getElementById('lab-curated-25');
  if (!root) return;

  const tabsEl = root.querySelector<HTMLElement>('#js-c25-tabs');
  const soundBtn = root.querySelector<HTMLButtonElement>('#js-c25-sound');
  const dirToggleBtn = root.querySelector<HTMLButtonElement>('#js-c25-dir-toggle');
  const dirDrawer = root.querySelector<HTMLElement>('#js-c25-directory');
  const themeHeaderEl = root.querySelector<HTMLElement>('#js-c25-theme-head');
  const gridEl = root.querySelector<HTMLElement>('#js-c25-grid');

  const modalBackdrop = document.getElementById('js-c25-modal');
  const modalStage = document.getElementById('js-c25-modal-stage');
  const modalMeta = document.getElementById('js-c25-modal-meta');
  const modalTitle = document.getElementById('js-c25-modal-title');
  const modalHint = document.getElementById('js-c25-modal-hint');
  const modalPrev = document.getElementById('js-c25-modal-prev');
  const modalNext = document.getElementById('js-c25-modal-next');
  const modalReset = document.getElementById('js-c25-modal-reset');
  const modalClose = document.getElementById('js-c25-modal-close');

  if (!tabsEl || !themeHeaderEl || !gridEl) return;

  let activeThemeId = CURATED_THEMES[0].id;
  let activeDisposers: Array<() => void> = [];
  let modalExhibitId: string | null = null;
  let modalDisposer: (() => void) | null = null;

  const disposeGrid = () => {
    for (const fn of activeDisposers) {
      try {
        fn();
      } catch {
        // Ignore cleanup errors on detached nodes
      }
    }
    activeDisposers = [];
  };

  const syncSoundButton = () => {
    if (!soundBtn) return;
    const enabled = isLabSoundEnabled();
    soundBtn.classList.toggle('is-active', enabled);
    soundBtn.textContent = enabled ? '触觉音效 · 开' : '触觉音效 · 静音';
    soundBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  };

  const buildDirectory = () => {
    if (!dirDrawer) return;
    dirDrawer.innerHTML = '';

    CURATED_THEMES.forEach((theme) => {
      const col = document.createElement('div');
      col.className = 'c25-dir-col';

      const heading = document.createElement('div');
      heading.className = 'c25-dir-heading';
      heading.textContent = `${theme.indexLabel} · ${theme.title}`;
      col.appendChild(heading);

      const list = document.createElement('div');
      list.className = 'c25-dir-list';

      const items = ALL_EXHIBITS.filter((item) => item.themeId === theme.id);
      items.forEach((exhibit) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'c25-dir-item';
        btn.dataset.dirExhibit = exhibit.id;
        btn.innerHTML = `<span class="c25-dir-code">${exhibit.code}</span><span class="c25-dir-name">${exhibit.title}</span>`;
        btn.addEventListener('click', () => {
          playDetentClick(1.1);
          if (activeThemeId !== theme.id) {
            renderTheme(theme.id);
          }
          dirDrawer.classList.remove('is-open');
          if (dirToggleBtn) {
            dirToggleBtn.classList.remove('is-active');
            dirToggleBtn.setAttribute('aria-expanded', 'false');
          }
          const card = gridEl.querySelector<HTMLElement>(`[data-exhibit-card="${exhibit.id}"]`);
          if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('is-highlighted');
            window.setTimeout(() => card.classList.remove('is-highlighted'), 1400);
          }
        });
        list.appendChild(btn);
      });

      col.appendChild(list);
      dirDrawer.appendChild(col);
    });
  };

  const closeModal = () => {
    if (modalDisposer) {
      try {
        modalDisposer();
      } catch {
        // Ignore cleanup errors
      }
      modalDisposer = null;
    }
    if (modalStage) modalStage.innerHTML = '';
    modalExhibitId = null;
    if (modalBackdrop) {
      modalBackdrop.classList.remove('is-open');
      modalBackdrop.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
  };

  const openModal = (exhibitId: string) => {
    if (!modalBackdrop || !modalStage) return;
    const exhibit = ALL_EXHIBITS.find((e) => e.id === exhibitId);
    if (!exhibit) return;

    if (modalDisposer) {
      try {
        modalDisposer();
      } catch {
        // Ignore cleanup errors
      }
      modalDisposer = null;
    }

    modalExhibitId = exhibit.id;
    const theme = CURATED_THEMES.find((t) => t.id === exhibit.themeId);
    if (modalMeta) {
      modalMeta.textContent = `${exhibit.code} · ${theme?.title ?? ''} · 参考谱系：${exhibit.inspiration}`;
    }
    if (modalTitle) {
      modalTitle.textContent = `${exhibit.title} — ${exhibit.titleEn}`;
    }
    if (modalHint) {
      modalHint.textContent = `操作提示：${exhibit.hint}`;
    }

    modalBackdrop.classList.add('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Wait a frame so ResizeObserver measures the opened modal dimensions
    requestAnimationFrame(() => {
      if (modalExhibitId !== exhibit.id) return;
      modalStage.innerHTML = '';
      modalDisposer = exhibit.mount(modalStage);
    });
  };

  const stepModal = (delta: number) => {
    if (!modalExhibitId) return;
    const idx = ALL_EXHIBITS.findIndex((e) => e.id === modalExhibitId);
    if (idx < 0) return;
    const nextIdx = (idx + delta + ALL_EXHIBITS.length) % ALL_EXHIBITS.length;
    playDetentClick(delta > 0 ? 1.15 : 0.9);
    openModal(ALL_EXHIBITS[nextIdx].id);
  };

  const renderTabs = () => {
    tabsEl.innerHTML = '';
    CURATED_THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `c25-tab${theme.id === activeThemeId ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', theme.id === activeThemeId ? 'true' : 'false');
      btn.dataset.themeId = theme.id;
      btn.innerHTML = `<span class="c25-tab-num">${theme.indexLabel}</span><span class="c25-tab-label">${theme.title}</span><span class="c25-tab-count">5</span>`;
      btn.addEventListener('click', () => {
        if (activeThemeId === theme.id) return;
        playDetentClick(1.05);
        renderTheme(theme.id);
      });
      tabsEl.appendChild(btn);
    });
  };

  const renderTheme = (themeId: string) => {
    const theme = CURATED_THEMES.find((t) => t.id === themeId) ?? CURATED_THEMES[0];
    activeThemeId = theme.id;

    // Update active tab state
    tabsEl.querySelectorAll<HTMLButtonElement>('.c25-tab').forEach((btn) => {
      const isCurrent = btn.dataset.themeId === activeThemeId;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });

    // Update theme editorial header
    themeHeaderEl.innerHTML = `
      <div class="c25-theme-meta">
        <span class="c25-theme-index">THEME ${theme.indexLabel} / 05</span>
        <span class="c25-theme-en">${theme.titleEn}</span>
      </div>
      <div class="c25-theme-title-row">
        <h3>${theme.title}</h3>
        <span class="c25-theme-qty">5 件独立可交互展品 · 可放大全屏体验</span>
      </div>
      <p class="c25-theme-summary">${theme.summary}</p>
    `;

    // Cleanly dispose previous theme's 5 interactive canvases/listeners
    disposeGrid();
    gridEl.innerHTML = '';

    const exhibits = ALL_EXHIBITS.filter((item) => item.themeId === activeThemeId);

    exhibits.forEach((exhibit) => {
      const card = document.createElement('article');
      card.className = `c25-card${exhibit.span === 'wide' ? ' c25-card--wide' : ''}`;
      card.dataset.exhibitCard = exhibit.id;

      const topBar = document.createElement('div');
      topBar.className = 'c25-card-top';
      topBar.innerHTML = `
        <div class="c25-card-lineage">
          <span class="c25-card-code">${exhibit.code}</span>
          <span class="c25-card-sep">·</span>
          <span class="c25-card-insp">${exhibit.inspiration}</span>
        </div>
        <div class="c25-card-actions">
          <button type="button" class="c25-card-btn" data-action="reset">重置</button>
          <button type="button" class="c25-card-btn c25-card-btn--primary" data-action="inspect">放大体验 ↗</button>
        </div>
      `;

      const stage = document.createElement('div');
      stage.className = 'c25-stage';
      stage.setAttribute('aria-label', `${exhibit.title} 交互画布`);

      const bottom = document.createElement('div');
      bottom.className = 'c25-card-bottom';
      bottom.innerHTML = `
        <div class="c25-card-titles">
          <h4>${exhibit.title}</h4>
          <span class="c25-card-en">${exhibit.titleEn}</span>
        </div>
        <p class="c25-card-desc">${exhibit.desc}</p>
        <div class="c25-card-hint">交互方式 · ${exhibit.hint}</div>
      `;

      card.appendChild(topBar);
      card.appendChild(stage);
      card.appendChild(bottom);
      gridEl.appendChild(card);

      let cardDisposer: () => void = () => {};
      const mountNow = () => {
        try {
          cardDisposer();
        } catch {
          // Ignore
        }
        stage.innerHTML = '';
        cardDisposer = exhibit.mount(stage);
      };

      mountNow();
      activeDisposers.push(() => cardDisposer());

      const resetBtn = topBar.querySelector<HTMLButtonElement>('[data-action="reset"]');
      const inspectBtn = topBar.querySelector<HTMLButtonElement>('[data-action="inspect"]');

      resetBtn?.addEventListener('click', () => {
        playDetentClick(0.92);
        mountNow();
      });

      inspectBtn?.addEventListener('click', () => {
        playDetentClick(1.18);
        openModal(exhibit.id);
      });
    });
  };

  soundBtn?.addEventListener('click', () => {
    const next = !isLabSoundEnabled();
    setLabSoundEnabled(next);
    syncSoundButton();
    if (next) playDetentClick(1.2);
  });

  dirToggleBtn?.addEventListener('click', () => {
    if (!dirDrawer) return;
    playDetentClick(1.0);
    const open = dirDrawer.classList.toggle('is-open');
    dirToggleBtn.classList.toggle('is-active', open);
    dirToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  modalPrev?.addEventListener('click', () => stepModal(-1));
  modalNext?.addEventListener('click', () => stepModal(1));
  modalReset?.addEventListener('click', () => {
    if (modalExhibitId) {
      playDetentClick(0.95);
      openModal(modalExhibitId);
    }
  });
  modalClose?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (!modalExhibitId) return;
    if (e.key === 'Escape') closeModal();
    else if (e.key === 'ArrowLeft') stepModal(-1);
    else if (e.key === 'ArrowRight') stepModal(1);
  });

  window.addEventListener('beforeunload', () => {
    disposeGrid();
    if (modalDisposer) modalDisposer();
  });

  syncSoundButton();
  renderTabs();
  buildDirectory();
  renderTheme(activeThemeId);
}

initVisualArchive();
initCuratedHub();
