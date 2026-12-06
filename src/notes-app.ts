import { NOTES_ARTICLES, NOTES_TOPICS, type NoteArticle, type NotesTopic } from './notes-data';
import {
  mountNoteFigure,
  mountNotesBackdrop,
  type BackdropMode,
  type NotesBackdropController
} from './notes-visuals';
import { HOVER_STYLES, wireNotesHoverEffects, type HoverStyleId } from './notes-hover';

type LayoutSchemeId = 'poster' | 'split-poster' | 'spine-poster' | 'stamp-poster';

const LAYOUT_SCHEMES: Array<{
  id: LayoutSchemeId;
  num: string;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'poster',
    num: '01',
    label: '巨幅',
    subtitle: '瑞士全幅大字报刊首 · 03 编年吸顶年份轨 + 7/5 错落画报'
  },
  {
    id: 'split-poster',
    num: '02',
    label: '嵌图',
    subtitle: '巨幅报头直嵌头条画幅 · 03 编年轨 + 8/4 宽竖画幅错落'
  },
  {
    id: 'spine-poster',
    num: '03',
    label: '错层',
    subtitle: 'NO / TES 错层巨标 + 右侧目录索引 · 03 经典编年画报'
  },
  {
    id: 'stamp-poster',
    num: '04',
    label: '墨印',
    subtitle: '超巨幅字标撞色黑墨印章块 · 03 编年三栏/双栏交替错落'
  }
];

const BACKDROP_MODES: Array<{ id: BackdropMode; label: string }> = [
  { id: 'laminar', label: '丝流' },
  { id: 'cascade', label: '落矩' },
  { id: 'ripple', label: '潮汐' }
];

function formatInlineCode(text: string): string {
  return text.replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function initNotesApp(): void {
  const stageEl = document.getElementById('notes-stage');
  const readerEl = document.getElementById('notes-reader');
  const articleEl = document.getElementById('article-content');
  const tocListEl = document.getElementById('reader-toc-list');
  const readHairEl = document.getElementById('read-hair');
  const readerPctEl = document.getElementById('reader-pct');
  const dockEl = document.getElementById('scheme-dock');
  const bgCanvas = document.getElementById('notes-bg-canvas') as HTMLCanvasElement | null;

  if (!stageEl || !readerEl || !articleEl || !tocListEl || !readHairEl || !dockEl) return;

  let activeScheme: LayoutSchemeId = 'poster';
  let activeHover: HoverStyleId = 'fluid-wave';
  let activeBg: BackdropMode = 'laminar';
  let activeTopic: NotesTopic = 'all';
  let searchQuery = '';
  let searchOpen = false;
  let activeArticle: NoteArticle | null = null;
  let readerDarkMode = false;

  let readerFigureCleanup: (() => void) | null = null;
  let hoverEffectsCleanup: (() => void) | null = null;
  let tocLinks: HTMLAnchorElement[] = [];
  let sectionEls: HTMLElement[] = [];

  const backdropCtrl: NotesBackdropController | null = bgCanvas
    ? mountNotesBackdrop(bgCanvas, activeBg)
    : null;

  function clearReaderFigure() {
    if (readerFigureCleanup) {
      readerFigureCleanup();
      readerFigureCleanup = null;
    }
  }

  function clearHoverEffects() {
    if (hoverEffectsCleanup) {
      hoverEffectsCleanup();
      hoverEffectsCleanup = null;
    }
  }

  function applyHoverEffects() {
    clearHoverEffects();
    hoverEffectsCleanup = wireNotesHoverEffects(stageEl!, activeHover);
  }

  function getFiltered(): NoteArticle[] {
    const q = searchQuery.trim().toLowerCase();
    return NOTES_ARTICLES.filter((a) => {
      const topicOk = activeTopic === 'all' || a.topic === activeTopic;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.deck.toLowerCase().includes(q) ||
        a.topic.toLowerCase().includes(q);
      return topicOk && qOk;
    });
  }

  // Feed scroll phase strictly to the micro-square wave motion — NO black/white page fade!
  function syncScrollPhase() {
    if (!readerEl!.hidden) return;
    const maxScroll = Math.max(420, document.documentElement.scrollHeight - window.innerHeight);
    const scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    backdropCtrl?.setScrollRatio(scrollRatio);
  }

  function syncAppearance() {
    const isReaderOpen = !readerEl!.hidden;
    backdropCtrl?.setMode(activeBg);

    if (isReaderOpen) {
      document.body.classList.toggle('is-dark-reading', readerDarkMode);
      backdropCtrl?.setDarkness(readerDarkMode ? 1 : 0);
      backdropCtrl?.setScrollRatio(0.25);
    } else {
      // Notes index stays pure, steady Warm Paper (#F3F1EC) top to bottom
      document.body.classList.remove('is-dark-reading');
      backdropCtrl?.setDarkness(0);
      syncScrollPhase();
    }
  }

  function renderTopicButtons(vertical = false): string {
    return NOTES_TOPICS.map((topic) => {
      const label = topic === 'all' ? '全部' : topic;
      const count =
        topic === 'all'
          ? NOTES_ARTICLES.length
          : NOTES_ARTICLES.filter((a) => a.topic === topic).length;
      if (vertical) {
        return `
          <button type="button" class="v-filter${activeTopic === topic ? ' is-active' : ''}" data-topic="${topic}">
            <span>${label}</span>
            <span class="v-filter-n tabular">${String(count).padStart(2, '0')}</span>
          </button>
        `;
      }
      return `<button type="button" class="q-filter${activeTopic === topic ? ' is-active' : ''}" data-topic="${topic}">${label}</button>`;
    }).join('');
  }

  function renderSearchControl(listCount: number): string {
    return `
      <div class="quiet-search-zone${searchOpen ? ' is-open' : ''}" data-search-zone>
        <input type="search" class="q-search-input" data-search-input value="${searchQuery.replace(/"/g, '&quot;')}" placeholder="输入关键词..." aria-label="Search notes" />
        <button type="button" class="q-search-trigger" data-search-trigger title="按 / 检索">检索 /</button>
        <span class="q-count tabular">${String(listCount).padStart(2, '0')} 篇</span>
      </div>
    `;
  }

  function renderSpreadCard(item: NoteArticle, spanCls: string, idx: number, aspectClass = ''): string {
    return `
      <article class="mz-card ${spanCls}" data-open-note="${item.id}" role="button" tabindex="0">
        <div class="mz-media ${aspectClass}">
          <img src="${item.coverImage}" alt="${item.coverAlt}" loading="${idx < 2 ? 'eager' : 'lazy'}" />
          <div class="mz-media-overlay tabular">
            <span>${item.index}</span>
            <span>${item.metricValue}</span>
          </div>
        </div>
        <div class="mz-copy">
          <div class="mz-meta tabular">
            <span>${item.date}</span>
            <span aria-hidden="true">·</span>
            <span class="mz-topic">${item.topic}</span>
            <span aria-hidden="true">·</span>
            <span>${item.readTime}</span>
          </div>
          <h2 class="mz-title">${item.title}</h2>
          <p class="mz-deck">${item.deck}</p>
        </div>
      </article>
    `;
  }

  // Shared 03 Chronological Sticky Year-Rail + Staggered Architectural Magazine Spread
  function renderChronicleBody(
    list: NoteArticle[],
    pattern: Array<{ span: string; aspect?: string }>,
    railVariant: 'classic' | 'gallery' | 'tri' = 'classic'
  ): string {
    if (list.length === 0) {
      return '<div class="notes-empty is-visible">当前筛选条件下暂无对应手记。</div>';
    }

    const byYear = new Map<string, NoteArticle[]>();
    list.forEach((item) => {
      if (!byYear.has(item.year)) byYear.set(item.year, []);
      byYear.get(item.year)!.push(item);
    });

    return `
      <div class="ch-chapters is-variant-${railVariant}">
        ${Array.from(byYear.entries())
          .map(
            ([year, items]) => `
          <section class="ch-section" aria-label="${year} Archive">
            <aside class="ch-year-rail">
              <div class="ch-year-sticky">
                <span class="ch-year-num tabular">${year}</span>
                <span class="ch-year-count tabular">${String(items.length).padStart(2, '0')} Essays</span>
                <span class="ch-year-sub">Chronicle</span>
              </div>
            </aside>
            <div class="ch-spread mz-focus-grid">
              ${items
                .map((item, i) => {
                  const slot = pattern[i % pattern.length];
                  return renderSpreadCard(item, slot.span, i, slot.aspect || '');
                })
                .join('')}
            </div>
          </section>
        `
          )
          .join('')}
      </div>
    `;
  }

  function wireStageInteractions(root: HTMLElement) {
    root.querySelectorAll<HTMLButtonElement>('[data-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTopic = (btn.dataset.topic as NotesTopic) || 'all';
        backdropCtrl?.setTopic(activeTopic);
        renderCurrentScheme();
      });
    });

    const zone = root.querySelector<HTMLElement>('[data-search-zone]');
    const trigger = root.querySelector<HTMLButtonElement>('[data-search-trigger]');
    const input = root.querySelector<HTMLInputElement>('[data-search-input]');

    trigger?.addEventListener('click', () => {
      searchOpen = !searchOpen;
      zone?.classList.toggle('is-open', searchOpen);
      if (searchOpen) {
        input?.focus();
      } else if (searchQuery) {
        searchQuery = '';
        renderCurrentScheme();
      }
    });

    input?.addEventListener('input', () => {
      searchQuery = input.value;
      renderCurrentScheme();
      const nextInput = stageEl!.querySelector<HTMLInputElement>('[data-search-input]');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
      }
    });

    root.querySelectorAll<HTMLElement>('[data-open-note]').forEach((el) => {
      el.addEventListener('click', () => openNote(el.dataset.openNote!, true));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openNote(el.dataset.openNote!, true);
        }
      });
    });

    applyHoverEffects();
  }

  // =========================================================================
  // VARIANT 01: MONUMENTAL SWISS BROADSHEET POSTER ("大字报") × 03 CHRONICLE
  // =========================================================================
  function renderPosterBroadsheet(list: NoteArticle[]) {
    const pattern = [
      { span: 'mz-span-12-split' },
      { span: 'mz-span-7' },
      { span: 'mz-span-5 mz-offset' },
      { span: 'mz-span-5' },
      { span: 'mz-span-7 mz-offset' }
    ];

    stageEl!.innerHTML = `
      <section class="notes-wide">
        <header class="mh-poster">
          <div class="mh-p-dateline tabular">
            <span>FO9C MONOGRAPH PRESS · VOL. IV</span>
            <span>CODE &amp; REALITY FIELD LOGS</span>
            <span>2025 — 2026 · ${String(NOTES_ARTICLES.length).padStart(2, '0')} ESSAYS</span>
          </div>

          <div class="mh-p-hero">
            <h1 class="mh-p-giant">NOTES<span class="mh-p-dot">.</span></h1>
            <div class="mh-p-aside">
              <span class="mh-p-kicker tabular">工程与设计手记</span>
              <p class="mh-p-thesis">
                记录实时图形着色、物理弹簧阻尼、三维空间轻量化与交互系统架构的第一手实验笔记。
              </p>
            </div>
          </div>

          <div class="mh-p-pressrule" aria-hidden="true"></div>

          <div class="mh-p-bar">
            <div class="quiet-topics" role="tablist" aria-label="Filter notes by topic">
              ${renderTopicButtons(false)}
            </div>
            ${renderSearchControl(list.length)}
          </div>
        </header>

        ${renderChronicleBody(list, pattern, 'classic')}
      </section>
    `;

    wireStageInteractions(stageEl!);
  }

  // =========================================================================
  // VARIANT 02: INSET-PLATE SPLIT POSTER ("嵌图大字报") × 03 8/4 GALLERY SPREAD
  // =========================================================================
  function renderSplitPoster(list: NoteArticle[]) {
    const leadItem = list[0] || NOTES_ARTICLES[0];
    const galleryPattern = [
      { span: 'mz-span-8', aspect: 'is-wide' },
      { span: 'mz-span-4 mz-offset-lg', aspect: 'is-tall' },
      { span: 'mz-span-4', aspect: 'is-tall' },
      { span: 'mz-span-8 mz-offset', aspect: 'is-wide' },
      { span: 'mz-span-6' },
      { span: 'mz-span-6 mz-offset' }
    ];

    stageEl!.innerHTML = `
      <section class="notes-wide">
        <header class="mh-cut">
          <div class="mh-cut-top">
            <h1 class="mh-cut-word">NOTE<span class="mh-cut-s">S</span></h1>
            <article class="mh-cut-inset" data-open-note="${leadItem.id}" role="button" tabindex="0" title="打开头条手记">
              <div class="mh-cut-plate">
                <img src="${leadItem.coverImage}" alt="${leadItem.coverAlt}" loading="eager" />
              </div>
              <div class="mh-cut-inset-meta tabular">
                <span class="mh-cut-tag">Lead · ${leadItem.index}</span>
                <span class="mh-cut-title">${leadItem.title}</span>
              </div>
            </article>
          </div>

          <div class="mh-cut-subrow">
            <p class="mh-cut-italic">
              <em>Field Monographs</em>
              <span>&amp; Interactive Visual Essays</span>
            </p>
            <div class="mh-cut-index tabular">
              <span class="mh-cut-big-num">${String(list.length).padStart(2, '0')}</span>
              <span class="mh-cut-big-cap">PUBLISHED<br/>MONOGRAPHS</span>
            </div>
          </div>

          <div class="quiet-filter-bar mh-cut-bar">
            <div class="quiet-topics" role="tablist" aria-label="Filter notes by topic">
              ${renderTopicButtons(false)}
            </div>
            ${renderSearchControl(list.length)}
          </div>
        </header>

        ${renderChronicleBody(list, galleryPattern, 'gallery')}
      </section>
    `;

    wireStageInteractions(stageEl!);
  }

  // =========================================================================
  // VARIANT 03: STAGGERED ARCHITECTURAL POSTER ("错层海报 NO / TES") × 03 CHRONICLE
  // =========================================================================
  function renderSpinePoster(list: NoteArticle[]) {
    const pattern = [
      { span: 'mz-span-12-split' },
      { span: 'mz-span-7' },
      { span: 'mz-span-5 mz-offset' },
      { span: 'mz-span-5' },
      { span: 'mz-span-7 mz-offset' }
    ];

    stageEl!.innerHTML = `
      <section class="notes-wide">
        <header class="mh-spine">
          <div class="mh-sp-sculpture">
            <div class="mh-sp-row">
              <span class="mh-sp-glyph">NO</span>
              <span class="mh-sp-rule" aria-hidden="true"></span>
              <span class="mh-sp-note tabular">VOL. 04<br/>2025 — 2026</span>
            </div>
            <div class="mh-sp-row is-second">
              <span class="mh-sp-cn">手记与<br/>实验档案</span>
              <h1 class="mh-sp-glyph">TES<span class="mh-p-dot">.</span></h1>
            </div>
          </div>

          <div class="mh-sp-ledger">
            <div class="mh-sp-ledger-head tabular">
              <span>ARCHIVE INDEX</span>
              <span>${String(NOTES_ARTICLES.length).padStart(2, '0')} LIVE FIGURES</span>
            </div>
            <nav class="mh-cin-topics" role="tablist" aria-label="Filter notes by topic">
              ${renderTopicButtons(true)}
            </nav>
            <div class="mh-sp-search">
              ${renderSearchControl(list.length)}
            </div>
          </div>
        </header>

        ${renderChronicleBody(list, pattern, 'classic')}
      </section>
    `;

    wireStageInteractions(stageEl!);
  }

  // =========================================================================
  // VARIANT 04: INK-STAMP MANIFESTO POSTER ("墨印刊首") × 03 TRI-CADENCE CHRONICLE
  // =========================================================================
  function renderStampPoster(list: NoteArticle[]) {
    const triPattern = [
      { span: 'mz-span-4', aspect: 'is-square-ish' },
      { span: 'mz-span-4 mz-offset', aspect: 'is-tall' },
      { span: 'mz-span-4', aspect: 'is-square-ish' },
      { span: 'mz-span-7', aspect: 'is-wide' },
      { span: 'mz-span-5 mz-offset', aspect: 'is-square-ish' }
    ];

    stageEl!.innerHTML = `
      <section class="notes-wide">
        <header class="mh-stamp">
          <div class="mh-st-top">
            <div class="mh-st-left">
              <h1 class="mh-st-giant">Notes</h1>
              <p class="mh-st-subline">
                <em>Code &amp; Reality</em> — 关于着色器、物理动效、空间交互与系统克制的设计论集
              </p>
            </div>

            <aside class="mh-st-block tabular" aria-label="Archive Edition">
              <div class="mh-st-block-row">
                <span>EDITION</span>
                <span class="mh-st-green">NO. 04</span>
              </div>
              <div class="mh-st-block-num">${String(NOTES_ARTICLES.length).padStart(2, '0')}</div>
              <div class="mh-st-block-foot">
                <span>ESSAYS &amp; LIVE DEMOS</span>
                <span>2025 — 2026</span>
              </div>
            </aside>
          </div>

          <div class="quiet-filter-bar mh-st-bar">
            <div class="quiet-topics" role="tablist" aria-label="Filter notes by topic">
              ${renderTopicButtons(false)}
            </div>
            ${renderSearchControl(list.length)}
          </div>
        </header>

        ${renderChronicleBody(list, triPattern, 'tri')}
      </section>
    `;

    wireStageInteractions(stageEl!);
  }

  function renderCurrentScheme() {
    const list = getFiltered();
    if (activeScheme === 'poster') renderPosterBroadsheet(list);
    else if (activeScheme === 'split-poster') renderSplitPoster(list);
    else if (activeScheme === 'spine-poster') renderSpinePoster(list);
    else renderStampPoster(list);
    syncAppearance();
  }

  // =========================================================================
  // DISTRACTION-FREE ESSAY READER (Full-Width Cover Banner + Interactive Diagram)
  // =========================================================================
  function openNote(noteId: string, updateHash: boolean) {
    const article = NOTES_ARTICLES.find((a) => a.id === noteId);
    if (!article) return showDirectory(updateHash);

    clearHoverEffects();
    clearReaderFigure();
    activeArticle = article;

    const idx = NOTES_ARTICLES.findIndex((a) => a.id === article.id);
    const prevArt = idx > 0 ? NOTES_ARTICLES[idx - 1] : null;
    const nextArt = idx < NOTES_ARTICLES.length - 1 ? NOTES_ARTICLES[idx + 1] : null;

    tocListEl!.innerHTML = article.sections
      .map(
        (sec, i) => `
      <a href="#${sec.id}" class="margin-toc-link${i === 0 ? ' is-active' : ''}" data-toc-target="${sec.id}">
        <span class="m-num tabular">${sec.num}</span>
        <span>${sec.heading}</span>
      </a>
    `
      )
      .join('');

    const sectionsHtml = article.sections
      .map((sec, sIdx) => {
        const paras = sec.paragraphs.map((p) => `<p>${formatInlineCode(p)}</p>`).join('');
        const figureHtml =
          sIdx === 0
            ? `
              <figure class="art-figure">
                <div class="art-figure-head tabular">
                  <span>${article.figureTitle}</span>
                  <span class="art-figure-metric">${article.metricLabel} · ${article.metricValue}</span>
                </div>
                <div class="art-figure-mount" data-interactive-figure="${article.visualKey}"></div>
                <figcaption class="art-figure-cap">${article.figureCaption}</figcaption>
              </figure>
            `
            : '';
        const codeHtml = sec.code
          ? `
            <div class="art-code">
              <div class="art-code-head">
                <span>${sec.code.label}</span>
                <button type="button" class="art-code-copy" data-copy-idx="${sIdx}">复制代码</button>
              </div>
              <pre><code>${sec.code.body}</code></pre>
            </div>
          `
          : '';
        const quoteHtml = sec.quote
          ? `
            <blockquote class="art-quote">
              <p>${sec.quote.text}</p>
              <cite>${sec.quote.cite}</cite>
            </blockquote>
          `
          : '';
        return `
          <section class="art-sec" id="${sec.id}">
            <h2><span class="s-num tabular">${sec.num}</span><span>${sec.heading}</span></h2>
            ${paras}
            ${figureHtml}
            ${codeHtml}
            ${quoteHtml}
          </section>
        `;
      })
      .join('');

    articleEl!.innerHTML = `
      <header class="art-header">
        <div class="art-meta tabular">
          <span>${article.date}</span>
          <span aria-hidden="true">·</span>
          <span class="art-meta-topic">${article.topic}</span>
          <span aria-hidden="true">·</span>
          <span>${article.readTime}</span>
          <span aria-hidden="true">·</span>
          <span>${article.metricValue}</span>
        </div>
        <h1 class="art-title">${article.title}</h1>
        <p class="art-deck">${article.deck}</p>
        <figure class="art-cover-banner">
          <img src="${article.coverImage}" alt="${article.coverAlt}" />
          <figcaption class="tabular">
            <span>Cover Plate ${article.index}</span>
            <span>${article.coverAlt}</span>
          </figcaption>
        </figure>
      </header>
      <div class="art-body">
        ${sectionsHtml}
      </div>
      <nav class="art-pager" aria-label="Adjacent Notes">
        <button type="button" class="art-pager-btn${prevArt ? '' : ' is-disabled'}" ${
          prevArt ? `data-open-note="${prevArt.id}"` : 'disabled'
        }>
          <span class="art-pager-dir">← 上一篇</span>
          <span class="art-pager-title">${prevArt ? prevArt.title : '已是最新一篇'}</span>
        </button>
        <button type="button" class="art-pager-btn is-next${nextArt ? '' : ' is-disabled'}" ${
          nextArt ? `data-open-note="${nextArt.id}"` : 'disabled'
        }>
          <span class="art-pager-dir">下一篇 →</span>
          <span class="art-pager-title">${nextArt ? nextArt.title : '已到归档末尾'}</span>
        </button>
      </nav>
    `;

    const figMount = articleEl!.querySelector<HTMLElement>('[data-interactive-figure]');
    if (figMount) {
      readerFigureCleanup = mountNoteFigure(figMount, article.visualKey, { mode: 'interactive' });
    }

    tocLinks = Array.from(tocListEl!.querySelectorAll<HTMLAnchorElement>('.margin-toc-link'));
    sectionEls = article.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));

    tocLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.tocTarget || '');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    articleEl!.querySelectorAll<HTMLButtonElement>('[data-copy-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = article.sections[Number(btn.dataset.copyIdx)];
        if (!s?.code) return;
        navigator.clipboard?.writeText(s.code.raw).catch(() => {});
        btn.textContent = '已复制';
        setTimeout(() => {
          btn.textContent = '复制代码';
        }, 1600);
      });
    });

    articleEl!.querySelectorAll<HTMLButtonElement>('[data-open-note]').forEach((btn) => {
      btn.addEventListener('click', () => openNote(btn.dataset.openNote!, true));
    });

    stageEl!.hidden = true;
    readerEl!.hidden = false;
    dockEl!.classList.add('is-hidden');
    readHairEl!.classList.add('is-visible');
    document.title = `${article.title} — Notes — fo9c`;

    if (updateHash && window.location.hash !== `#${article.id}`) {
      history.pushState({ noteId: article.id }, '', `#${article.id}`);
    }

    syncAppearance();
    window.scrollTo({ top: 0, behavior: 'auto' });
    requestAnimationFrame(updateReadProgress);
  }

  function showDirectory(updateHash: boolean) {
    activeArticle = null;
    clearReaderFigure();
    readerEl!.hidden = true;
    stageEl!.hidden = false;
    dockEl!.classList.remove('is-hidden');
    readHairEl!.classList.remove('is-visible');
    readHairEl!.style.width = '0%';
    document.title = 'Notes — fo9c';

    if (updateHash && window.location.hash) {
      history.pushState({}, '', window.location.pathname + window.location.search);
    }
    renderCurrentScheme();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function updateReadProgress() {
    if (!activeArticle || readerEl!.hidden) return;
    const rect = articleEl!.getBoundingClientRect();
    const total = Math.max(1, articleEl!.offsetHeight - window.innerHeight * 0.55);
    const scrolled = Math.max(0, 120 - rect.top);
    const pct = Math.max(0, Math.min(100, Math.round((scrolled / total) * 100)));

    readHairEl!.style.width = `${pct}%`;
    if (readerPctEl) readerPctEl.textContent = `${pct}%`;

    let currentId = sectionEls[0]?.id || '';
    for (let i = 0; i < sectionEls.length; i++) {
      if (sectionEls[i].getBoundingClientRect().top <= 180) {
        currentId = sectionEls[i].id;
      }
    }
    tocLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.tocTarget === currentId);
    });
  }

  // Floating Studio Dock: 4 Poster Layouts + 4 Card Hover Effects + 3 Micro-Square Rhythms
  function renderDock() {
    dockEl!.innerHTML = `
      <div class="scheme-dock-inner">
        <div class="dock-group" role="tablist" aria-label="Notes Poster & Chronicle Variants">
          ${LAYOUT_SCHEMES.map(
            (s) => `
            <button type="button" class="scheme-tab${activeScheme === s.id ? ' is-active' : ''}" data-scheme-pick="${s.id}" title="${s.subtitle}">
              <span class="scheme-num tabular">${s.num}</span>
              <span class="scheme-name">${s.label}</span>
            </button>
          `
          ).join('')}
        </div>
        <span class="dock-sep" aria-hidden="true"></span>
        <div class="dock-hover-group" role="tablist" aria-label="Card Hover Effect Style">
          <span class="dock-bg-label">悬停</span>
          ${HOVER_STYLES.map(
            (h) => `
            <button type="button" class="hover-tab${activeHover === h.id ? ' is-active' : ''}" data-hover-pick="${h.id}" title="${h.desc}">${h.label}</button>
          `
          ).join('')}
        </div>
        <span class="dock-sep" aria-hidden="true"></span>
        <div class="dock-bg-group" role="tablist" aria-label="Micro-Square Luminance Field">
          <span class="dock-bg-label">微格</span>
          ${BACKDROP_MODES.map(
            (b) => `
            <button type="button" class="bg-tab${activeBg === b.id ? ' is-active' : ''}" data-bg-pick="${b.id}">${b.label}</button>
          `
          ).join('')}
        </div>
      </div>
    `;

    dockEl!.querySelectorAll<HTMLButtonElement>('[data-scheme-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.schemePick as LayoutSchemeId;
        if (!next || next === activeScheme) return;
        activeScheme = next;
        renderDock();
        window.scrollTo({ top: 0, behavior: 'auto' });
        renderCurrentScheme();
      });
    });

    dockEl!.querySelectorAll<HTMLButtonElement>('[data-hover-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextHover = btn.dataset.hoverPick as HoverStyleId;
        if (!nextHover || nextHover === activeHover) return;
        activeHover = nextHover;
        renderDock();
        applyHoverEffects();
      });
    });

    dockEl!.querySelectorAll<HTMLButtonElement>('[data-bg-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextBg = btn.dataset.bgPick as BackdropMode;
        if (!nextBg || nextBg === activeBg) return;
        activeBg = nextBg;
        renderDock();
        syncAppearance();
      });
    });
  }

  // Reader navigation & reading theme buttons
  document.getElementById('back-to-notes')?.addEventListener('click', () => showDirectory(true));
  document.getElementById('mobile-back-to-notes')?.addEventListener('click', () => showDirectory(true));

  const readerThemeBtns = [
    document.getElementById('reader-theme-toggle'),
    document.getElementById('mobile-theme-toggle')
  ].filter((el): el is HTMLElement => Boolean(el));

  function syncReaderThemeBtns() {
    const isWarm = document.documentElement.dataset.paper === 'warm';
    readerThemeBtns.forEach((b) => {
      b.textContent = readerDarkMode ? (isWarm ? '暖纸阅读' : '本白阅读') : '暗房阅读';
    });
  }
  readerThemeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      readerDarkMode = !readerDarkMode;
      syncReaderThemeBtns();
      syncAppearance();
    });
  });
  window.addEventListener('fo9c:paperchange', syncReaderThemeBtns);
  syncReaderThemeBtns();

  window.addEventListener(
    'scroll',
    () => {
      if (!readerEl!.hidden) updateReadProgress();
      else syncScrollPhase();
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    if (!readerEl!.hidden) updateReadProgress();
    else syncScrollPhase();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!readerEl!.hidden) {
        showDirectory(true);
      } else if (searchOpen) {
        searchOpen = false;
        searchQuery = '';
        renderCurrentScheme();
      }
    } else if (e.key === '/' && readerEl!.hidden && document.activeElement?.tagName !== 'INPUT') {
      e.preventDefault();
      searchOpen = true;
      renderCurrentScheme();
      const inp = stageEl!.querySelector<HTMLInputElement>('[data-search-input]');
      inp?.focus();
    }
  });

  function syncFromHash() {
    const hashId = (window.location.hash || '').replace(/^#/, '');
    if (hashId && NOTES_ARTICLES.some((a) => a.id === hashId)) {
      openNote(hashId, false);
    } else {
      showDirectory(false);
    }
  }

  renderDock();
  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
}

initNotesApp();
