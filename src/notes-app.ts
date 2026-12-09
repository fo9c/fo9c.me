import { NOTES_ARTICLES, NOTES_TOPICS, type NoteArticle, type NotesTopic } from './notes-data';
import {
  mountNoteFigure,
  mountNotesBackdrop,
  type BackdropMode,
  type NotesBackdropController
} from './notes-visuals';
import { wireNotesHoverEffects, type HoverStyleId } from './notes-hover';
import { NOTES_ART_SCHEMES, mountNotesArtWordmark, type NotesArtId } from './notes-wordmark';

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

  type NotesLayoutId = 'yr-swiss' | 'yr-spread' | 'yr-atelier' | 'yr-wall' | 'yr-ledger';

  const NOTES_LAYOUTS: Array<{ id: NotesLayoutId; code: string; label: string; desc: string }> = [
    {
      id: 'yr-swiss',
      code: 'A',
      label: '瑞士网格',
      desc: '左对齐年份轨 + 右侧 1px 细线瑞士报版：首篇对开特写，后续严格等高双列细线矩阵'
    },
    {
      id: 'yr-spread',
      code: 'B',
      label: '对开书页',
      desc: '左对齐年份轨 + 右侧贯通书脊中线的对开画册：左页正文编目、右页无圆角版画与图注'
    },
    {
      id: 'yr-atelier',
      code: 'C',
      label: '策展画板',
      desc: '左对齐年份轨 + 右侧馆藏目录账本与固定画框，悬停篇目实时切换高精版画与参数标牌'
    },
    {
      id: 'yr-wall',
      code: 'D',
      label: '展墙双轨',
      desc: '左对齐年份轨 + 右侧 21:9 首篇序幕与严格齐平双列展墙，零参差错位'
    },
    {
      id: 'yr-ledger',
      code: 'E',
      label: '极简编目',
      desc: '左对齐年份轨 + 右侧出版级横向编目条：编号、标题导语、技术指标与右端内嵌版画一目了然'
    }
  ];

  let activeArt: NotesArtId = 'ruled-bars';
  let activeLayout: NotesLayoutId = 'yr-swiss';
  const activeHover: HoverStyleId = 'fluid-wave';
  const activeBg: BackdropMode = 'laminar';
  let activeTopic: NotesTopic = 'all';
  let searchQuery = '';
  let searchOpen = false;
  let activeArticle: NoteArticle | null = null;
  let readerDarkMode = false;

  let readerFigureCleanup: (() => void) | null = null;
  let hoverEffectsCleanup: (() => void) | null = null;
  let wordmarkCleanup: (() => void) | null = null;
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

  function clearWordmark() {
    if (wordmarkCleanup) {
      wordmarkCleanup();
      wordmarkCleanup = null;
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

  // Group articles chronologically by year for the flush-left sticky Year Rail
  function groupByYear(list: NoteArticle[]): Array<[string, NoteArticle[]]> {
    const map = new Map<string, NoteArticle[]>();
    list.forEach((item) => {
      if (!map.has(item.year)) map.set(item.year, []);
      map.get(item.year)!.push(item);
    });
    return Array.from(map.entries());
  }

  function wrapYearChapter(year: string, count: number, rightContentHtml: string): string {
    return `
      <section class="yr-section" aria-label="${year} Archive">
        <aside class="yr-rail">
          <div class="yr-sticky">
            <span class="yr-num tabular">${year}</span>
            <span class="yr-count tabular">${String(count).padStart(2, '0')} 篇</span>
          </div>
        </aside>
        <div class="yr-stage">
          ${rightContentHtml}
        </div>
      </section>
    `;
  }

  // -------------------------------------------------------------------------
  // RIGHT LAYOUT A · 瑞士网格 (Lead Diptych + Precision 2-Col 1px Hairline Matrix)
  // -------------------------------------------------------------------------
  function renderRightSwiss(items: NoteArticle[]): string {
    const [lead, ...rest] = items;
    const leadHtml = `
      <article class="mz-card sm-lead" data-open-note="${lead.id}" role="button" tabindex="0">
        <div class="sm-lead-copy">
          <div class="sm-lead-top">
            <span class="sm-big-idx tabular">${lead.index}</span>
            <div class="sm-lead-meta tabular">
              <span>${lead.date}</span>
              <span>${lead.topic}</span>
            </div>
          </div>
          <div class="sm-lead-mid">
            <h2 class="sm-lead-title">${lead.title}</h2>
            <p class="sm-lead-deck">${lead.deck}</p>
          </div>
          <div class="sm-lead-foot tabular">
            <span class="sm-spec"><em>${lead.metricLabel}</em> ${lead.metricValue}</span>
            <span class="sm-arrow">阅读手记 <span>→</span></span>
          </div>
        </div>
        <div class="sm-lead-plate">
          <div class="mz-media sm-plate-box">
            <img src="${lead.coverImage}" alt="${lead.coverAlt}" loading="eager" />
          </div>
        </div>
      </article>
    `;

    const gridHtml = rest.length
      ? `
      <div class="sm-grid is-two-col">
        ${rest
          .map(
            (item, idx) => `
          <article class="mz-card sm-cell" data-open-note="${item.id}" role="button" tabindex="0">
            <div class="sm-cell-head tabular">
              <span class="sm-cell-idx">${item.index}</span>
              <span class="sm-cell-date">${item.date}</span>
              <span class="sm-cell-topic">${item.topic}</span>
            </div>
            <div class="mz-media sm-plate-box sm-cell-plate">
              <img src="${item.coverImage}" alt="${item.coverAlt}" loading="${idx < 2 ? 'eager' : 'lazy'}" />
            </div>
            <h2 class="sm-cell-title">${item.title}</h2>
            <p class="sm-cell-deck">${item.deck}</p>
            <div class="sm-cell-foot tabular">
              <span>${item.metricLabel} · ${item.metricValue}</span>
              <span class="sm-cell-go">↗</span>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `
      : '';

    return `<div class="sm-wrap is-in-rail">${leadHtml}${gridHtml}</div>`;
  }

  // -------------------------------------------------------------------------
  // RIGHT LAYOUT B · 对开书页 (Continuous Center Book-Fold Spine Spreads)
  // -------------------------------------------------------------------------
  function renderRightSpread(items: NoteArticle[]): string {
    return `
      <div class="ms-wrap is-in-rail">
        ${items
          .map(
            (item, idx) => `
          <article class="mz-card ms-spread" data-open-note="${item.id}" role="button" tabindex="0">
            <div class="ms-left-page">
              <div class="ms-folio-head tabular">
                <span class="ms-num">${item.index}</span>
                <div class="ms-folio-meta">
                  <span>${item.date}</span>
                  <span>${item.topic} · ${item.readTime}</span>
                </div>
              </div>
              <div class="ms-folio-body">
                <h2 class="ms-title">${item.title}</h2>
                <p class="ms-deck">${item.deck}</p>
              </div>
              <div class="ms-folio-foot tabular">
                <span class="ms-metric"><em>${item.metricLabel}</em> ${item.metricValue}</span>
                <span class="sm-arrow">翻阅全文 <span>→</span></span>
              </div>
            </div>
            <div class="ms-right-page">
              <div class="mz-media sm-plate-box ms-plate">
                <img src="${item.coverImage}" alt="${item.coverAlt}" loading="${idx < 2 ? 'eager' : 'lazy'}" />
              </div>
              <div class="ms-plate-cap tabular">
                <span>FIG. ${item.index}</span>
                <span>${item.figureTitle}</span>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // RIGHT LAYOUT C · 策展画板 (Typography Ledger + Sticky Live Gallery Plate per Year)
  // -------------------------------------------------------------------------
  function renderRightAtelier(items: NoteArticle[]): string {
    const first = items[0];
    return `
      <div class="at-wrap is-in-rail" data-atelier-root>
        <div class="at-ledger">
          <div class="at-ledger-head tabular">
            <span>NO.</span>
            <span>篇目 / ESSAY</span>
            <span>领域</span>
            <span class="at-align-r">日期</span>
          </div>
          <div class="at-rows">
            ${items
              .map(
                (item, idx) => `
              <article
                class="at-row${idx === 0 ? ' is-preview' : ''}"
                data-open-note="${item.id}"
                data-atelier-row="${item.id}"
                role="button"
                tabindex="0"
              >
                <span class="at-idx tabular">${item.index}</span>
                <div class="at-main">
                  <h2 class="at-title">${item.title}</h2>
                  <p class="at-deck">${item.deck}</p>
                </div>
                <span class="at-topic">${item.topic}</span>
                <div class="at-date-col tabular">
                  <span>${item.date}</span>
                  <span class="at-read">${item.shortRead}</span>
                </div>
              </article>
            `
              )
              .join('')}
          </div>
        </div>

        <aside class="at-stage" aria-label="Selected essay preview">
          <div class="mz-card at-frame" data-atelier-frame data-open-note="${first.id}" role="button" tabindex="0">
            <div class="at-frame-top tabular">
              <span data-at-fig>FIG. ${first.index}</span>
              <span data-at-meta>${first.year} · ${first.topic}</span>
            </div>
            <div class="mz-media at-frame-media">
              <img data-at-img src="${first.coverImage}" alt="${first.coverAlt}" />
            </div>
            <div class="at-frame-cap">
              <div class="at-frame-figtitle" data-at-title>${first.figureTitle}</div>
              <div class="at-frame-foot tabular">
                <span data-at-metric>${first.metricLabel} · ${first.metricValue}</span>
                <span class="sm-arrow">阅读 <span>↗</span></span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // RIGHT LAYOUT D · 展墙双轨 (21:9 Hero + Strict Equal-Baseline 2-Col Exhibition Wall)
  // -------------------------------------------------------------------------
  function renderRightWall(items: NoteArticle[]): string {
    const [hero, ...rest] = items;
    const heroHtml = `
      <article class="mz-card ew-hero is-in-rail" data-open-note="${hero.id}" role="button" tabindex="0">
        <div class="mz-media sm-plate-box ew-hero-plate">
          <img src="${hero.coverImage}" alt="${hero.coverAlt}" loading="eager" />
        </div>
        <div class="ew-hero-ledger">
          <div class="ew-hero-numcol tabular">
            <span class="ew-big-idx">${hero.index}</span>
            <span class="ew-year">${hero.date}</span>
          </div>
          <div class="ew-hero-main">
            <h2 class="ew-hero-title">${hero.title}</h2>
            <p class="ew-hero-deck">${hero.deck}</p>
          </div>
          <div class="ew-hero-specs tabular">
            <div class="ew-spec-row"><span>领域</span><span>${hero.topic}</span></div>
            <div class="ew-spec-row"><span>${hero.metricLabel}</span><span>${hero.metricValue}</span></div>
            <div class="ew-spec-cta">阅读全文 <span>→</span></div>
          </div>
        </div>
      </article>
    `;

    const pairsHtml = rest.length
      ? `
      <div class="ew-grid">
        ${rest
          .map(
            (item, idx) => `
          <article class="mz-card ew-item" data-open-note="${item.id}" role="button" tabindex="0">
            <div class="mz-media sm-plate-box ew-plate">
              <img src="${item.coverImage}" alt="${item.coverAlt}" loading="${idx < 2 ? 'eager' : 'lazy'}" />
            </div>
            <div class="ew-item-body">
              <span class="ew-item-idx tabular">${item.index}</span>
              <div class="ew-item-copy">
                <h2 class="ew-item-title">${item.title}</h2>
                <p class="ew-item-deck">${item.deck}</p>
                <div class="ew-item-foot tabular">
                  <span>${item.date} · ${item.topic} · ${item.shortRead}</span>
                  <span class="sm-cell-go">↗</span>
                </div>
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `
      : '';

    return `<div class="ew-wrap">${heroHtml}${pairsHtml}</div>`;
  }

  // -------------------------------------------------------------------------
  // RIGHT LAYOUT E · 极简编目 (Ultra-Clean Swiss Contact Rows with Inline Right Plate)
  // -------------------------------------------------------------------------
  function renderRightLedger(items: NoteArticle[]): string {
    return `
      <div class="el-wrap">
        ${items
          .map(
            (item, idx) => `
          <article class="mz-card el-row" data-open-note="${item.id}" role="button" tabindex="0">
            <span class="el-idx tabular">${item.index}</span>
            <div class="el-copy">
              <div class="el-meta tabular">
                <span>${item.date}</span>
                <span aria-hidden="true">/</span>
                <span class="el-topic">${item.topic}</span>
                <span aria-hidden="true">/</span>
                <span>${item.metricLabel} ${item.metricValue}</span>
              </div>
              <h2 class="el-title">${item.title}</h2>
              <p class="el-deck">${item.deck}</p>
            </div>
            <div class="el-thumb-col">
              <div class="mz-media sm-plate-box el-thumb">
                <img src="${item.coverImage}" alt="${item.coverAlt}" loading="${idx < 3 ? 'eager' : 'lazy'}" />
              </div>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderEditorialBody(list: NoteArticle[]): string {
    if (list.length === 0) {
      return '<div class="notes-empty is-visible">当前筛选条件下暂无对应手记。</div>';
    }

    const years = groupByYear(list);
    return `
      <div class="yr-chapters">
        ${years
          .map(([year, items]) => {
            let rightHtml = '';
            if (activeLayout === 'yr-spread') rightHtml = renderRightSpread(items);
            else if (activeLayout === 'yr-atelier') rightHtml = renderRightAtelier(items);
            else if (activeLayout === 'yr-wall') rightHtml = renderRightWall(items);
            else if (activeLayout === 'yr-ledger') rightHtml = renderRightLedger(items);
            else rightHtml = renderRightSwiss(items);
            return wrapYearChapter(year, items.length, rightHtml);
          })
          .join('')}
      </div>
    `;
  }

  function wireAtelierPreview(root: HTMLElement, list: NoteArticle[]) {
    const byId = new Map(list.map((a) => [a.id, a]));
    root.querySelectorAll<HTMLElement>('[data-atelier-root]').forEach((atRoot) => {
      const frame = atRoot.querySelector<HTMLElement>('[data-atelier-frame]');
      const imgEl = atRoot.querySelector<HTMLImageElement>('[data-at-img]');
      const figEl = atRoot.querySelector<HTMLElement>('[data-at-fig]');
      const metaEl = atRoot.querySelector<HTMLElement>('[data-at-meta]');
      const titleEl = atRoot.querySelector<HTMLElement>('[data-at-title]');
      const metricEl = atRoot.querySelector<HTMLElement>('[data-at-metric]');
      const rows = Array.from(atRoot.querySelectorAll<HTMLElement>('[data-atelier-row]'));

      let currentPreviewId = rows[0]?.dataset.atelierRow || '';

      const setPreview = (id: string) => {
        if (!id || id === currentPreviewId) return;
        const art = byId.get(id);
        if (!art) return;
        currentPreviewId = id;

        rows.forEach((r) => r.classList.toggle('is-preview', r.dataset.atelierRow === id));
        if (frame) frame.dataset.openNote = art.id;
        if (imgEl) {
          imgEl.classList.add('is-swapping');
          window.setTimeout(() => {
            imgEl.src = art.coverImage;
            imgEl.alt = art.coverAlt;
            imgEl.classList.remove('is-swapping');
          }, 90);
        }
        if (figEl) figEl.textContent = `FIG. ${art.index}`;
        if (metaEl) metaEl.textContent = `${art.year} · ${art.topic}`;
        if (titleEl) titleEl.textContent = art.figureTitle;
        if (metricEl) metricEl.textContent = `${art.metricLabel} · ${art.metricValue}`;
      };

      rows.forEach((row) => {
        const id = row.dataset.atelierRow || '';
        row.addEventListener('pointerenter', () => setPreview(id));
        row.addEventListener('focus', () => setPreview(id));
      });
    });
  }

  function wireStageInteractions(root: HTMLElement, list: NoteArticle[]) {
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

    wireAtelierPreview(root, list);
    applyHoverEffects();
  }

  function mountCurrentWordmark() {
    clearWordmark();
    const mountEl = document.getElementById('notes-art-mount');
    if (!mountEl) return;
    wordmarkCleanup = mountNotesArtWordmark(mountEl, activeArt);
  }

  // =========================================================================
  // CLEAN LEFT-ALIGNED NOTES INDEX (01 Parametric Wordmark + 4 Editorial Grids)
  // =========================================================================
  function renderCurrentScheme() {
    clearWordmark();
    const list = getFiltered();

    stageEl!.innerHTML = `
      <section class="notes-wide">
        <header class="mh-clean">
          <div class="mh-clean-head">
            <h1 class="mh-art-heading">
              <span class="sr-only">Notes</span>
              <div class="notes-art-mount" id="notes-art-mount"></div>
            </h1>
          </div>

          <div class="mh-clean-bar">
            <div class="quiet-topics" role="tablist" aria-label="Filter notes by topic">
              ${renderTopicButtons(false)}
            </div>
            ${renderSearchControl(list.length)}
          </div>
        </header>

        ${renderEditorialBody(list)}
      </section>
    `;

    mountCurrentWordmark();
    wireStageInteractions(stageEl!, list);
    syncAppearance();
  }

  // =========================================================================
  // DISTRACTION-FREE ESSAY READER (Full-Width Cover Banner + Interactive Diagram)
  // =========================================================================
  function openNote(noteId: string, updateHash: boolean) {
    const article = NOTES_ARTICLES.find((a) => a.id === noteId);
    if (!article) return showDirectory(updateHash);

    clearWordmark();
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

  // Floating Studio Dock: 5 All-Letter Procedural Wordmarks + 5 Year-Rail Editorial Layouts
  function renderDock() {
    dockEl!.innerHTML = `
      <div class="scheme-dock-inner">
        <span class="dock-bg-label">Notes 字标</span>
        <div class="dock-group" role="tablist" aria-label="Procedural Notes Wordmark Options">
          ${NOTES_ART_SCHEMES.map(
            (a) => `
            <button type="button" class="scheme-tab${activeArt === a.id ? ' is-active' : ''}" data-art-pick="${a.id}" title="${a.tag} — ${a.desc}">
              <span class="scheme-num tabular">${a.num}</span>
              <span class="scheme-name">${a.label}</span>
            </button>
          `
          ).join('')}
        </div>
        <span class="dock-sep" aria-hidden="true"></span>
        <span class="dock-bg-label">正文排列</span>
        <div class="dock-group" role="tablist" aria-label="Editorial Body Layout Options">
          ${NOTES_LAYOUTS.map(
            (l) => `
            <button type="button" class="layout-tab${activeLayout === l.id ? ' is-active' : ''}" data-layout-pick="${l.id}" title="${l.desc}">
              <span class="scheme-num tabular">${l.code}</span>
              <span class="scheme-name">${l.label}</span>
            </button>
          `
          ).join('')}
        </div>
      </div>
    `;

    dockEl!.querySelectorAll<HTMLButtonElement>('[data-art-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.artPick as NotesArtId;
        if (!next || next === activeArt) return;
        activeArt = next;
        renderDock();
        mountCurrentWordmark();
      });
    });

    dockEl!.querySelectorAll<HTMLButtonElement>('[data-layout-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.layoutPick as NotesLayoutId;
        if (!next || next === activeLayout) return;
        activeLayout = next;
        renderDock();
        renderCurrentScheme();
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
