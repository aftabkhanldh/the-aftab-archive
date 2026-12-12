/* =====================================================================
   THE AFTAB ARCHIVE — PUBLIC APPLICATION CONTROLLER
   ===================================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));

  const store = {
    get(k, d) {
      try { return JSON.parse(localStorage.getItem('aftab_' + k)) ?? d; }
      catch (_) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('aftab_' + k, JSON.stringify(v)); }
      catch (_) {}
    }
  };

  const DATA = window.ARCHIVE_DATA;
  const CFG = window.ARCHIVE_CONFIG;
  const DB = window.ArchiveBackend;
  const VIS = window.ArchiveVisuals;
  const I18N = window.ArchiveI18n;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mergeUnique(primary, secondary) {
    const seen = new Set();
    const out = [];
    for (const item of [...primary, ...secondary]) {
      if (!item || !item.id || seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
    return out;
  }

  let essays = mergeUnique(store.get('local_essays', []), DATA.essays);
  let episodes = mergeUnique(store.get('local_voice', []), DATA.voiceEpisodes);
  let galleryItems = mergeUnique(store.get('local_gallery', []), DATA.gallery);

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function formatDate(d) {
    if (!d) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(d).trim());
    if (!m) return String(d);
    const mon = MONTHS[Math.max(0, Math.min(11, parseInt(m[2], 10) - 1))];
    return `${mon} ${m[1]}`;
  }

  function getReadTime(essay) {
    if (essay.readTime) return essay.readTime;
    const words = String(essay.body || '').trim().split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 180))} min read`;
  }

  function getProgress(id) {
    const map = store.get('progress_map', {});
    return map[id] || { pct: 0, pageIdx: 0, scrollRatio: 0, completed: false };
  }

  function saveProgress(id, pct, extra = {}) {
    if (!id) return;
    const map = store.get('progress_map', {});
    const prev = map[id] || { pct: 0, pageIdx: 0, scrollRatio: 0, completed: false };
    const cleanPct = Math.max(prev.pct || 0, Math.min(100, Math.round(pct)));
    map[id] = {
      ...prev,
      ...extra,
      pct: cleanPct,
      completed: cleanPct >= 95
    };
    store.set('progress_map', map);
  }

  let revealObserver = null;
  function observeReveals(container) {
    if (!container) return;
    const targets = [...container.querySelectorAll('.reveal-card')];
    if (!targets.length) return;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            revealObserver.unobserve(en.target);
          }
        });
      }, { rootMargin: '60px' });
    }
    targets.forEach(el => revealObserver.observe(el));
  }

  /* ===============================================================
     1. TOAST HELPER & GALAXY BATTERY SAVER TOGGLE
     =============================================================== */
  let toastTimer = 0;
  function showToast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  VIS.initGalaxy();
  VIS.playCosmicIntro(false);

  const gBtn = $('#galaxyToggleBtn');
  if (gBtn) {
    const syncGBtn = () => {
      const running = VIS.isGalaxyRunning();
      gBtn.classList.toggle('paused', !running);
      gBtn.title = running ? 'Galaxy band karo (battery bachegi)' : 'Live Galaxy chalu karo';
    };
    syncGBtn();
    gBtn.onclick = () => {
      const nowRunning = VIS.toggleGalaxy();
      syncGBtn();
      showToast(nowRunning ? I18N.t('toastGalaxyOn') : I18N.t('toastGalaxyOff'));
    };
  }

  $('#replayIntroBtn').onclick = () => VIS.playCosmicIntro(true);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  /* ===============================================================
     2. SPA ROUTER & BILINGUAL (EN / HI) NAVIGATION
     =============================================================== */
  let activeRoute = 'home';

  function renderNav() {
    const NAV_ITEMS = [
      ['home', '⌂', I18N.t('navHome')],
      ['library', '❖', I18N.t('navLibrary')],
      ['gallery', '✦', I18N.t('navGallery')],
      ['voice', '♫', I18N.t('navVoice')],
      ['ai', '✳', I18N.t('navAi')],
      ['connect', '✉', I18N.t('navConnect')]
    ];

    $('#tabs').innerHTML = NAV_ITEMS.map(v =>
      `<button type="button" data-go="${v[0]}" class="${activeRoute === v[0] ? 'on' : ''}"><span>${v[1]}</span>${esc(v[2])}</button>`
    ).join('');

    $('#deskNav').innerHTML = NAV_ITEMS.map(v =>
      `<button type="button" data-go="${v[0]}" class="${activeRoute === v[0] ? 'on' : ''}">${esc(v[2])}</button>`
    ).join('');
  }

  let galleryInitialized = false;

  function go(id) {
    if (!document.getElementById(id)) id = 'home';
    activeRoute = id;
    $$('.view').forEach(v => v.classList.toggle('on', v.id === id));
    $$('[data-go]').forEach(b => {
      if (b.closest('.tabs, .desk')) b.classList.toggle('on', b.dataset.go === id);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);

    if (id === 'gallery' && !galleryInitialized) {
      galleryInitialized = true;
      renderGallery();
    }
    if (id === 'connect') syncVisitorSession();
    if (id === 'about') syncAboutView();
  }

  document.addEventListener('click', e => {
    const navBtn = e.target.closest('[data-go]');
    if (navBtn) {
      if (navBtn.tagName === 'A') e.preventDefault();
      go(navBtn.dataset.go);
    }
  });

  window.addEventListener('hashchange', () => go(location.hash.slice(1) || 'home'));

  /* Hero Rotating Questions */
  let qIndex = 0;
  function syncHeroQuestion() {
    const el = $('#heroQuestion');
    const qs = I18N.getHeroQuestions();
    if (el && qs.length) el.textContent = qs[qIndex % qs.length];
  }
  setInterval(() => {
    const el = $('#heroQuestion');
    const qs = I18N.getHeroQuestions();
    if (!el || !qs.length) return;
    el.style.opacity = 0;
    setTimeout(() => {
      qIndex = (qIndex + 1) % qs.length;
      el.textContent = qs[qIndex];
      el.style.opacity = 1;
    }, 420);
  }, 4200);

  /* ===============================================================
     3. KNOWLEDGE LIBRARY + BOOKS SHELF + SAVED
     =============================================================== */
  let activeCat = 'All';
  let activeStatus = 'All';
  let searchQuery = '';

  const chipHTML = (label, isOn, attr) =>
    `<button type="button" class="chip ${isOn ? 'on' : ''}" ${attr}>${esc(label)}</button>`;

  const essayCardHTML = e => {
    const prog = getProgress(e.id);
    const pct = prog.pct || 0;
    const author = e.author || 'Aftab Khan';
    const dateLabel = formatDate(e.date);
    const readTime = getReadTime(e);
    return `
      <button type="button" class="item reveal-card" data-open-essay="${esc(e.id)}">
        <div class="item-top">
          <span class="tag">${esc(I18N.mapCategory(e.category))}</span>
          <span class="badge">${esc(I18N.mapStatus(e.status))}</span>
        </div>
        <h3>${esc(e.title)}</h3>
        <p>${esc(e.description)}</p>
        <div class="item-meta-line">
          <span>${esc(author)}</span>
          ${dateLabel ? `<span class="meta-dot">·</span><span>${esc(dateLabel)}</span>` : ''}
          <span class="meta-dot">·</span>
          <span>${esc(readTime)}</span>
        </div>
        ${e.credit ? `<div class="item-credit">${esc(e.credit)}</div>` : ''}
        <div class="essay-progress-wrap" aria-label="Reading progress ${pct}%">
          <div class="essay-progress-track">
            <div class="essay-progress-bar" style="width:${pct}%"></div>
          </div>
          ${prog.completed
            ? `<span class="essay-done-badge">${esc(I18N.t('completedBadge'))}</span>`
            : `<span class="essay-progress-label">${pct > 0 ? `${pct}${esc(I18N.t('readSuffix'))}` : '0%'}</span>`}
        </div>
      </button>
    `;
  };

  function renderHome() {
    $('#homeCats').innerHTML = DATA.categories
      .map(c => chipHTML(I18N.mapCategory(c), false, `data-home-cat="${esc(c)}"`))
      .join('');
    const universal = essays.filter(e => e.universal).slice(0, 4);
    const homeBox = $('#homeUniversal');
    homeBox.innerHTML = (universal.length ? universal : essays.slice(0, 4))
      .map(essayCardHTML)
      .join('');
    observeReveals(homeBox);
  }

  function renderLibrary() {
    $('#cats').innerHTML = ['All', ...DATA.categories]
      .map(c => chipHTML(I18N.mapCategory(c), c === activeCat, `data-cat="${esc(c)}"`))
      .join('');
    $('#stats').innerHTML = ['All', ...DATA.statuses]
      .map(s => chipHTML(I18N.mapStatus(s), s === activeStatus, `data-st="${esc(s)}"`))
      .join('');

    const q = searchQuery.trim().toLowerCase();
    const filtered = essays.filter(e =>
      (activeCat === 'All' || e.category === activeCat) &&
      (activeStatus === 'All' || e.status === activeStatus) &&
      (!q || `${e.title} ${e.description} ${e.body} ${e.category} ${e.status} ${e.credit || ''} ${e.author || ''}`
        .toLowerCase()
        .includes(q))
    );

    let sumEl = $('#libSummary');
    if (!sumEl) {
      sumEl = document.createElement('div');
      sumEl.id = 'libSummary';
      sumEl.className = 'mono lib-summary';
      $('#libList').before(sumEl);
    }
    sumEl.textContent = filtered.length === essays.length
      ? I18N.t('summaryAll', { n: essays.length })
      : I18N.t('summaryFiltered', { m: filtered.length, n: essays.length });

    const libBox = $('#libList');
    libBox.innerHTML = filtered.length
      ? filtered.map(essayCardHTML).join('')
      : `<p class="lead">${esc(I18N.t('noEssaysFound'))}</p>`;
    observeReveals(libBox);
  }

  function renderBooks() {
    $('#booksGrid').innerHTML = DATA.books.map(b => `
      <article class="book-card reveal-card">
        <div>
          <span class="kicker">${esc(b.domain)}</span>
          <h3 style="margin-top:6px">${esc(b.title)}</h3>
          <div class="book-author">by ${esc(b.author)}</div>
        </div>
        <p class="book-note">${esc(I18N.getBookNote(b))}</p>
      </article>
    `).join('');
    observeReveals($('#booksGrid'));
  }

  function renderSaved() {
    const savedIds = store.get('saved_ids', []);
    const list = essays.filter(e => savedIds.includes(e.id));
    const savedBox = $('#savedList');
    savedBox.innerHTML = list.length
      ? list.map(essayCardHTML).join('')
      : `<p class="lead">${esc(I18N.t('savedEmpty'))}</p>`;
    observeReveals(savedBox);
  }

  $('#libTabs').onclick = e => {
    const tab = e.target.dataset.ltab;
    if (!tab) return;
    $$('#libTabs button').forEach(b => b.classList.toggle('on', b.dataset.ltab === tab));
    $('#libEssaysPanel').hidden = tab !== 'essays';
    $('#libBooksPanel').hidden = tab !== 'books';
    $('#libSavedPanel').hidden = tab !== 'saved';
    if (tab === 'saved') renderSaved();
  };

  $('#search').oninput = e => { searchQuery = e.target.value; renderLibrary(); };

  document.addEventListener('click', e => {
    const t = e.target;
    if (t.dataset.cat) { activeCat = t.dataset.cat; renderLibrary(); }
    if (t.dataset.st) { activeStatus = t.dataset.st; renderLibrary(); }
    if (t.dataset.homeCat) { activeCat = t.dataset.homeCat; renderLibrary(); go('library'); }
    const card = t.closest('[data-open-essay]');
    if (card) {
      const target = essays.find(x => x.id === card.dataset.openEssay);
      if (target) openReader(target);
    }
  });

  /* ===============================================================
     4. ANCIENT BOOK 3D READING ROOM (100% FIXED FULL-PAGE PAGINATION)
     =============================================================== */
  const R = $('#reader');
  const pg = $('#page');
  const M = $('#measure');

  let curEssay = null;
  let pages = [];
  let pageIdx = 0;
  let fontSize = store.get('reader_fs', 18);
  let scrollMode = false;
  let flipping = false;

  R.style.setProperty('--fs', fontSize + 'px');

  function paginateEssay(essay) {
    const rect = pg.getBoundingClientRect();
    const w = Math.floor(rect.width) || Math.min(window.innerWidth - 70, 620);
    const maxH = Math.floor(rect.height) || Math.max(window.innerHeight - 175, 340);

    // #measure has height:auto via .measure-box so offsetHeight grows accurately with real text!
    M.style.width = w + 'px';
    M.style.fontSize = fontSize + 'px';
    const limit = maxH - 22;

    const author = essay.author || 'Aftab Khan';
    const dateLabel = formatDate(essay.date);
    const readTime = getReadTime(essay);
    const metaParts = [author, dateLabel, readTime].filter(Boolean).join(' · ');
    const headerHTML = `<span class="page-chapter">${esc(essay.category)} · ${esc(essay.status)}</span><h2 class="page-h">${esc(essay.title)}</h2><div class="page-meta-line">${esc(metaParts)}</div>`;
    const refText = essay.credit || (Array.isArray(essay.references) && essay.references.length ? 'Reference: ' + essay.references.join('; ') : '');
    const creditHTML = refText
      ? `<div class="page-credit-box">${esc(refText)}</div>`
      : '';

    const paragraphs = essay.body.split(/\n+/).map(s => s.trim()).filter(Boolean);
    const out = [];
    let isFirst = true;
    let cp = [[]];

    const renderBlocks = (blocks, includeHead) =>
      (includeHead ? headerHTML : '') +
      blocks.map(words => `<p>${esc(words.join(' '))}</p>`).join('');

    paragraphs.forEach(par => {
      if (cp[cp.length - 1].length > 0) cp.push([]);
      const words = par.split(/\s+/);
      words.forEach(word => {
        const line = cp[cp.length - 1];
        line.push(word);
        M.innerHTML = renderBlocks(cp, isFirst);

        const totalWords = cp.reduce((sum, arr) => sum + arr.length, 0);
        if (M.offsetHeight > limit && totalWords > 1) {
          line.pop();
          if (line.length === 0) cp.pop();
          if (cp.length) {
            out.push(renderBlocks(cp, isFirst));
            isFirst = false;
          }
          cp = [[word]];
        }
      });
    });

    if (cp.length && cp[0].length) {
      let lastHTML = renderBlocks(cp, isFirst);
      if (creditHTML) {
        M.innerHTML = lastHTML + creditHTML;
        if (M.offsetHeight <= limit) {
          out.push(lastHTML + creditHTML);
        } else {
          out.push(lastHTML);
          out.push(creditHTML);
        }
      } else {
        out.push(lastHTML);
      }
    }

    return out.length ? out : [headerHTML + '<p>Empty entry.</p>'];
  }

  function updateReaderMeta() {
    $('#rLabel').textContent = scrollMode
      ? I18N.t('scrollMode')
      : I18N.t('pageLabel', { p: pageIdx + 1, t: pages.length });
    const pct = scrollMode
      ? Math.max(10, Math.round(((pg.scrollTop + pg.clientHeight) / Math.max(1, pg.scrollHeight)) * 100))
      : Math.round(((pageIdx + 1) / Math.max(1, pages.length)) * 100);
    $('#rBar').style.width = Math.min(100, pct) + '%';
    $('#rPrev').disabled = scrollMode || pageIdx <= 0;
    $('#rNext').disabled = scrollMode || pageIdx >= pages.length - 1;
    if (curEssay) {
      store.set('bm_' + curEssay.id, pageIdx);
      const scrollRatio = scrollMode
        ? pg.scrollTop / Math.max(1, pg.scrollHeight - pg.clientHeight)
        : (pages.length > 1 ? pageIdx / (pages.length - 1) : 1);
      saveProgress(curEssay.id, pct, { pageIdx, scrollRatio });
    }
  }

  function showPage(targetIdx, dir = 0) {
    if (!pages.length || scrollMode || flipping) return;
    targetIdx = Math.max(0, Math.min(pages.length - 1, targetIdx));
    if (dir && targetIdx === pageIdx) return;

    const applyPage = () => {
      pageIdx = targetIdx;
      pg.innerHTML = pages[pageIdx];
      pg.className = 'page' + (dir > 0 ? ' flip-next-in' : dir < 0 ? ' flip-prev-in' : '');
      pg.addEventListener('animationend', () => {
        pg.className = 'page';
        flipping = false;
      }, { once: true });
      if (!dir) flipping = false;
      updateReaderMeta();
    };

    if (dir) {
      flipping = true;
      pg.className = 'page ' + (dir > 0 ? 'flip-next-out' : 'flip-prev-out');
      setTimeout(applyPage, 310);
    } else {
      applyPage();
    }
  }

  function buildReaderPages() {
    if (!curEssay) return;
    pages = paginateEssay(curEssay);
    if (scrollMode) {
      pg.className = 'page scroll';
      pg.innerHTML = pages.join('');
      const prog = getProgress(curEssay.id);
      requestAnimationFrame(() => {
        if (prog.scrollRatio > 0) {
          pg.scrollTop = prog.scrollRatio * Math.max(0, pg.scrollHeight - pg.clientHeight);
        }
        updateReaderMeta();
      });
    } else {
      pg.className = 'page';
      pageIdx = Math.min(pageIdx, pages.length - 1);
      showPage(pageIdx, 0);
    }
  }

  pg.addEventListener('scroll', () => {
    if (scrollMode && curEssay && R.classList.contains('on')) {
      updateReaderMeta();
    }
  }, { passive: true });

  function updateBookmarkBtn() {
    if (!curEssay) return;
    const saved = store.get('saved_ids', []);
    $('#rBookmark').textContent = saved.includes(curEssay.id) ? '★' : '☆';
  }

  function openReader(essay) {
    curEssay = essay;
    const prog = getProgress(essay.id);
    pageIdx = prog.pageIdx || store.get('bm_' + essay.id, 0) || 0;
    $('#rTitle').textContent = essay.title;
    $('#rStatusBadge').textContent = essay.status;
    updateBookmarkBtn();

    R.classList.add('on');
    R.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    history.pushState({ readerOpen: true }, '');

    requestAnimationFrame(() => requestAnimationFrame(buildReaderPages));
  }

  function closeReader(fromPop = false) {
    R.classList.remove('on');
    R.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
    renderHome();
    renderLibrary();
    renderSaved();
    if (!fromPop && history.state && history.state.readerOpen) history.back();
  }

  $('#rClose').onclick = () => closeReader(false);
  $('#rNext').onclick = () => showPage(pageIdx + 1, 1);
  $('#rPrev').onclick = () => showPage(pageIdx - 1, -1);

  $('#fPlus').onclick = () => {
    fontSize = Math.min(25, fontSize + 1.5);
    R.style.setProperty('--fs', fontSize + 'px');
    store.set('reader_fs', fontSize);
    buildReaderPages();
  };
  $('#fMinus').onclick = () => {
    fontSize = Math.max(13.5, fontSize - 1.5);
    R.style.setProperty('--fs', fontSize + 'px');
    store.set('reader_fs', fontSize);
    buildReaderPages();
  };
  $('#rTheme').onclick = () => {
    const isAncient = R.classList.contains('ancient');
    R.classList.toggle('ancient', !isAncient);
    R.classList.toggle('dark-ink', isAncient);
  };
  $('#rMode').onclick = () => { scrollMode = !scrollMode; buildReaderPages(); };
  $('#rBookmark').onclick = () => {
    if (!curEssay) return;
    let saved = store.get('saved_ids', []);
    if (saved.includes(curEssay.id)) saved = saved.filter(id => id !== curEssay.id);
    else saved.unshift(curEssay.id);
    store.set('saved_ids', saved);
    updateBookmarkBtn();
    renderSaved();
    showToast(saved.includes(curEssay.id) ? I18N.t('toastBmSaved') : I18N.t('toastBmRemoved'));
  };

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (!R.classList.contains('on')) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildReaderPages, 150);
  });

  window.addEventListener('keydown', e => {
    if (!R.classList.contains('on')) return;
    if (e.key === 'ArrowRight') showPage(pageIdx + 1, 1);
    if (e.key === 'ArrowLeft') showPage(pageIdx - 1, -1);
    if (e.key === 'Escape') closeReader(false);
  });

  window.addEventListener('popstate', () => {
    if (R.classList.contains('on')) closeReader(true);
  });

  let touchStartX = 0;
  pg.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  pg.addEventListener('touchend', e => {
    if (scrollMode) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 48) showPage(pageIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ===============================================================
     5. VISUAL ARCHIVE (100 CARDS + BATCH RENDER + LIGHTBOX NAV)
     =============================================================== */
  let galleryCat = 'All';
  let galleryQ = '';
  let galleryObserver = null;
  const GALLERY_BATCH = 24;
  let galleryVisibleCount = GALLERY_BATCH;
  let currentFilteredGallery = [];
  let lbIndex = 0;

  function renderGallery() {
    const gCats = ['All', ...new Set(galleryItems.map(g => g.category))];
    $('#galleryFilters').innerHTML = gCats
      .map(c => chipHTML(I18N.mapGalleryCategory(c), c === galleryCat, `data-gcat="${esc(c)}"`))
      .join('');

    const q = galleryQ.trim().toLowerCase();
    currentFilteredGallery = galleryItems.filter(g =>
      (galleryCat === 'All' || g.category === galleryCat) &&
      (!q || `${g.title} ${g.desc} ${g.fact || ''} ${g.category} ${g.credit || ''}`.toLowerCase().includes(q))
    );

    const items = currentFilteredGallery;
    const visibleItems = items.slice(0, galleryVisibleCount);

    $('#galleryCount').textContent = I18N.t('galArtifacts', { n: items.length });
    const factLbl = I18N.t('cardFactLabel');
    const grid = $('#galleryGrid');
    grid.innerHTML = visibleItems.length ? visibleItems.map(g => `
      <article class="gallery-card" data-open-gal="${esc(g.id)}">
        <div class="gallery-media" id="gmedia-${esc(g.id)}" data-gid="${esc(g.id)}">
          <canvas></canvas>
        </div>
        <div class="gallery-info">
          <span class="kicker">${esc(I18N.mapGalleryCategory(g.category))}</span>
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.desc)}</p>
          ${g.fact ? `<div class="gallery-fact"><strong>${esc(factLbl)}</strong> ${esc(g.fact)}</div>` : ''}
        </div>
      </article>
    `).join('') : `<p class="lead">${esc(I18N.t('galNoMatch'))}</p>`;

    const moreWrap = $('#galleryMoreWrap');
    const moreBtn = $('#galleryMoreBtn');
    if (moreWrap && moreBtn) {
      const remaining = items.length - visibleItems.length;
      moreWrap.hidden = remaining <= 0;
      if (remaining > 0) {
        moreBtn.textContent = I18N.t('galLoadMore', { r: remaining });
      }
    }

    if (galleryObserver) galleryObserver.disconnect();
    const paintItem = box => {
      const g = visibleItems.find(x => x.id === box.dataset.gid);
      if (!g || box.dataset.painted) return;
      box.dataset.painted = '1';
      const cv = box.querySelector('canvas');
      if (cv) VIS.paintCosmicArt(cv, g.artType || 'deepfield', g.id, false);

      const src = g.remoteUrl || (g.file ? `assets/gallery/${g.file}` : '');
      if (src) {
        const img = new Image();
        img.alt = g.title;
        img.onload = () => { box.innerHTML = ''; box.appendChild(img); };
        img.src = src;
      }
    };

    if ('IntersectionObserver' in window) {
      galleryObserver = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            paintItem(en.target);
            galleryObserver.unobserve(en.target);
          }
        });
      }, { rootMargin: '220px' });
      $$('.gallery-media').forEach(el => galleryObserver.observe(el));
    } else {
      $$('.gallery-media').forEach(paintItem);
    }
  }

  $('#gallerySearch').oninput = e => {
    galleryQ = e.target.value;
    galleryVisibleCount = GALLERY_BATCH;
    renderGallery();
  };

  if ($('#galleryMoreBtn')) {
    $('#galleryMoreBtn').onclick = () => {
      galleryVisibleCount += GALLERY_BATCH;
      renderGallery();
    };
  }

  function showLightboxAt(index) {
    const list = currentFilteredGallery.length ? currentFilteredGallery : galleryItems;
    if (!list.length) return;
    lbIndex = Math.max(0, Math.min(list.length - 1, index));
    const item = list[lbIndex];

    const visBox = $('#lbVisual');
    visBox.innerHTML = '';

    const cv = document.createElement('canvas');
    VIS.paintCosmicArt(cv, item.artType || 'deepfield', item.id, true);
    visBox.appendChild(cv);

    const src = item.remoteUrl || (item.file ? `assets/gallery/${item.file}` : '');
    if (src) {
      const img = new Image();
      img.alt = item.title;
      img.onload = () => { visBox.innerHTML = ''; visBox.appendChild(img); };
      img.src = src;
    }

    $('#lbPos').textContent = `${lbIndex + 1} / ${list.length}`;
    $('#lbPrev').disabled = lbIndex <= 0;
    $('#lbNext').disabled = lbIndex >= list.length - 1;

    $('#lbCat').textContent = I18N.mapGalleryCategory(item.category);
    $('#lbTitle').textContent = item.title;
    $('#lbDesc').textContent = item.desc;

    const factWrap = $('#lbFactWrap');
    const factEl = $('#lbFact');
    if (factWrap && factEl) {
      if (item.fact) {
        factEl.textContent = item.fact;
        factWrap.hidden = false;
      } else {
        factWrap.hidden = true;
      }
    }

    $('#lbCredit').textContent = item.credit || '';
    $('#lbFile').textContent = item.remoteUrl ? I18N.t('lbCloudVisual') : `assets/gallery/${item.file}`;
  }

  function openLightbox(item) {
    const list = currentFilteredGallery.length ? currentFilteredGallery : galleryItems;
    const idx = list.findIndex(x => x.id === item.id);
    showLightboxAt(idx >= 0 ? idx : 0);

    const lb = $('#lightbox');
    lb.classList.add('on');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
  }

  function closeLightbox() {
    $('#lightbox').classList.remove('on');
    $('#lightbox').setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
  }

  $('#lbClose').onclick = closeLightbox;
  $('#lbPrev').onclick = () => showLightboxAt(lbIndex - 1);
  $('#lbNext').onclick = () => showLightboxAt(lbIndex + 1);
  $('#lightbox').onclick = e => { if (e.target === $('#lightbox')) closeLightbox(); };

  window.addEventListener('keydown', e => {
    if (!$('#lightbox').classList.contains('on')) return;
    if (e.key === 'ArrowLeft') showLightboxAt(lbIndex - 1);
    if (e.key === 'ArrowRight') showLightboxAt(lbIndex + 1);
    if (e.key === 'Escape') closeLightbox();
  });

  let lbTouchStartX = 0;
  const lbCard = $('#lightboxCard');
  if (lbCard) {
    lbCard.addEventListener('touchstart', e => { lbTouchStartX = e.touches[0].clientX; }, { passive: true });
    lbCard.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - lbTouchStartX;
      if (Math.abs(dx) > 48) {
        if (dx < 0) showLightboxAt(lbIndex + 1);
        else showLightboxAt(lbIndex - 1);
      }
    }, { passive: true });
  }

  document.addEventListener('click', e => {
    if (e.target.dataset.gcat) {
      galleryCat = e.target.dataset.gcat;
      galleryVisibleCount = GALLERY_BATCH;
      renderGallery();
    }
    const gCard = e.target.closest('[data-open-gal]');
    if (gCard) {
      const item = galleryItems.find(x => x.id === gCard.dataset.openGal);
      if (item) openLightbox(item);
    }
  });

  /* ===============================================================
     6. THE VOICE (PUBLISHED RECORDINGS + TRANSCRIPTS)
     =============================================================== */
  const waveEl = $('#wave');
  for (let i = 0; i < 48; i++) waveEl.appendChild(document.createElement('span'));
  const waveBars = [...waveEl.children];

  const aud = $('#aud');
  const vid = $('#vid');
  let activeEp = null, waveRaf = 0, waveT = 0, simPlaying = false, simProgress = 0, simTimer = 0;
  const speeds = [1, 1.25, 1.5, 2];
  let speedIdx = 0;

  function animateWave() {
    waveT += 0.16;
    waveBars.forEach((b, idx) => {
      b.style.height = (12 + Math.abs(Math.sin(waveT + idx * 0.45)) * 62 + Math.random() * 18) + '%';
    });
    waveRaf = requestAnimationFrame(animateWave);
  }

  function stopWave() {
    cancelAnimationFrame(waveRaf);
    waveBars.forEach(b => { b.style.height = '10%'; });
  }

  function selectEpisode(ep, autoplay = false) {
    activeEp = ep;
    simPlaying = false;
    clearInterval(simTimer);
    aud.pause(); vid.pause(); stopWave();

    $('#vCategory').textContent = ep.category;
    $('#vDuration').textContent = ep.duration || '04:00';
    $('#vTitle').textContent = ep.title;
    $('#vDesc').textContent = `${ep.desc} · ${ep.date}`;
    $('#vTranscript').innerHTML = ep.transcript
      .split(/\n+/).filter(Boolean)
      .map(p => `<p style="margin-bottom:10px">${esc(p)}</p>`).join('');
    $('#vProgressBar').style.width = '0%';
    $('#vPlayBtn').textContent = '▶';

    if (ep.audioUrl && ep.mediaType === 'video') {
      vid.hidden = false; vid.src = ep.audioUrl; aud.removeAttribute('src');
    } else if (ep.audioUrl) {
      vid.hidden = true; aud.src = ep.audioUrl;
    } else {
      vid.hidden = true; aud.removeAttribute('src');
    }
    renderVoiceEpisodes();
    if (autoplay) toggleVoicePlay();
  }

  function toggleVoicePlay() {
    if (!activeEp) return;
    if (activeEp.audioUrl && activeEp.mediaType === 'video') {
      if (vid.paused) { vid.play(); $('#vPlayBtn').textContent = '❚❚'; animateWave(); }
      else { vid.pause(); $('#vPlayBtn').textContent = '▶'; stopWave(); }
      return;
    }
    if (activeEp.audioUrl) {
      if (aud.paused) { aud.play(); $('#vPlayBtn').textContent = '❚❚'; animateWave(); }
      else { aud.pause(); $('#vPlayBtn').textContent = '▶'; stopWave(); }
      return;
    }
    if (simPlaying) {
      simPlaying = false; clearInterval(simTimer);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      $('#vPlayBtn').textContent = '▶'; stopWave();
    } else {
      simPlaying = true; $('#vPlayBtn').textContent = '❚❚'; animateWave();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(activeEp.transcript);
        u.rate = speeds[speedIdx];
        u.onend = () => { simPlaying = false; clearInterval(simTimer); $('#vPlayBtn').textContent = '▶'; $('#vProgressBar').style.width = '100%'; stopWave(); };
        window.speechSynthesis.speak(u);
      }
      simProgress = 0;
      simTimer = setInterval(() => {
        simProgress = Math.min(100, simProgress + 0.8);
        $('#vProgressBar').style.width = simProgress + '%';
        if (simProgress >= 100) clearInterval(simTimer);
      }, 300);
    }
  }

  aud.ontimeupdate = () => { if (aud.duration) $('#vProgressBar').style.width = (aud.currentTime / aud.duration) * 100 + '%'; };
  aud.onended = () => { $('#vPlayBtn').textContent = '▶'; stopWave(); };
  $('#vPlayBtn').onclick = toggleVoicePlay;
  $('#vSpeedBtn').onclick = () => {
    speedIdx = (speedIdx + 1) % speeds.length;
    const sp = speeds[speedIdx];
    aud.playbackRate = sp; vid.playbackRate = sp;
    $('#vSpeedBtn').textContent = sp.toFixed(2).replace(/\.00$/, '.0') + '×';
  };

  function renderVoiceEpisodes() {
    $('#voiceEpisodes').innerHTML = episodes.map(ep => `
      <button type="button" class="item" data-ep="${esc(ep.id)}" style="${activeEp && activeEp.id === ep.id ? 'border-color:var(--gold)' : ''}">
        <div class="item-top">
          <span class="tag">${esc(ep.category)}</span>
          <span class="badge">${esc(ep.duration || 'Audio')}</span>
        </div>
        <h3>${esc(ep.title)}</h3>
        <p>${esc(ep.desc)} · ${esc(ep.date)}</p>
      </button>
    `).join('');
  }

  document.addEventListener('click', e => {
    const epBtn = e.target.closest('[data-ep]');
    if (epBtn) {
      const ep = episodes.find(x => x.id === epBtn.dataset.ep);
      if (ep) selectEpisode(ep, false);
    }
  });

  /* ===============================================================
     7. AFTAB AI — DUAL-LAYER INTELLIGENCE
     =============================================================== */
  let aiMode = 'k';

  function renderAiUi() {
    $('#aiSuggestions').innerHTML = I18N.getAiSuggestions()
      .map(s => chipHTML(s, false, 'data-ai-sugg="1"'))
      .join('');

    $('#aiModeNote').innerHTML = aiMode === 'k'
      ? I18N.t('aiModeNoteK')
      : I18N.t('aiModeNoteA');

    const strip = $('#aiActiveStrip');
    if (strip) {
      strip.innerHTML = aiMode === 'k'
        ? `<span class="ai-mode-pill knowledge">${I18N.t('aiStripK')}</span><span class="mono ai-mode-scope">${esc(I18N.t('aiStripScopeK'))}</span>`
        : `<span class="ai-mode-pill archive">${I18N.t('aiStripA')}</span><span class="mono ai-mode-scope">${esc(I18N.t('aiStripScopeA'))}</span>`;
    }
  }

  $('#aiModes').onclick = e => {
    const m = e.target.dataset.m;
    if (!m) return;
    aiMode = m;
    $$('#aiModes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    renderAiUi();
  };

  function appendAIBubble(html, who) {
    const d = document.createElement('div');
    d.className = 'bub ' + who;
    d.innerHTML = html;
    $('#chatBox').appendChild(d);
    $('#chatBox').scrollTop = $('#chatBox').scrollHeight;
    return d;
  }

  function retrieveArchive(query) {
    const tokens = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2);
    if (!tokens.length) return [];
    return essays
      .filter(e => e.ai_approved !== false)
      .map(e => {
        const hay = `${e.title} ${e.description} ${e.body} ${e.category} ${e.credit || ''}`.toLowerCase();
        let score = 0;
        tokens.forEach(tok => {
          if (e.title.toLowerCase().includes(tok)) score += 4;
          else if (hay.includes(tok)) score += 1;
        });
        return { essay: e, score };
      })
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(x => x.essay);
  }

  async function queryLiveAI(question, sources) {
    if (!CFG.AI_ENDPOINT) return null;
    const context = sources.map(s => `[Title: ${s.title} | Status: ${s.status}]\n${s.body.slice(0, 1400)}`).join('\n\n---\n\n');
    const systemPrompt = aiMode === 'a'
      ? `You are Aftab AI (Archive Mode) for The Aftab Archive. Answer ONLY from the documented essays provided. If the context does not cover it, say: "Is topic par Aftab ka documented opinion abhi archive mein available nahi hai." Cite essay titles. Reply naturally in Hindi, English, or Hinglish.`
      : `You are Aftab AI (Universal Knowledge Mode) for The Aftab Archive. Explain the topic deeply using established science and philosophy. If relevant Aftab Archive essays exist in context, present Aftab's personal view in a separate clearly labeled section. Reply in Hindi, English, or Hinglish.`;

    const headers = { 'Content-Type': 'application/json' };
    if (CFG.AI_API_KEY) headers['Authorization'] = 'Bearer ' + CFG.AI_API_KEY;

    try {
      const res = await fetch(CFG.AI_ENDPOINT, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: CFG.AI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Archive Context:\n${context || 'None'}\n\nQuestion: ${question}` }
          ],
          temperature: 0.55
        })
      });
      if (!res.ok) return null;
      const json = await res.json();
      const text = json.choices?.[0]?.message?.content || json.reply || '';
      return text ? esc(text).replace(/\n/g, '<br>') : null;
    } catch (_) {
      return null;
    }
  }

  function buildArchiveReply(sources) {
    const cites = sources
      .map(s => `<button type="button" class="bub-cite" data-open-essay="${esc(s.id)}">📖 ${esc(s.title)}</button>`)
      .join('');

    if (aiMode === 'a') {
      if (!sources.length) {
        return `Is topic par Aftab ka documented opinion abhi archive mein available nahi hai. Main Aftab ke naam par koi raay invent nahi karta.<br><small style="color:var(--mute)">"Explore Knowledge" switch karke universal science ya philosophy poochh sakte ho.</small>`;
      }
      const top = sources[0];
      const excerpt = top.body.split(/\n+/).slice(0, 2).join('<br><br>');
      return `<strong>Aftab ke Archive se (${esc(top.status)}):</strong><br><br>${esc(excerpt)}<br><br><div>${cites}</div>`;
    }

    if (sources.length) {
      const top = sources[0];
      const paras = top.body.split(/\n+/);
      return `<strong>Core Perspective:</strong><br>${esc(paras[0])}<br><br><strong>Aftab's Documented Note (${esc(top.status)}):</strong><br>${esc(paras[paras.length - 1])}<br><br><div>${cites}</div>`;
    }

    return `Yeh ek gehra sawaal hai. Is specific topic par abhi archive mein direct entry nahi hai — Library mein Cosmology, Quantum Physics, Agnosticism, Nihilism aur Neuroscience ke essays padh kar shuruaat kar sakte ho.`;
  }

  async function askAI(q) {
    const modeAtAsk = aiMode;
    appendAIBubble(esc(q), 'me');
    const loader = appendAIBubble('<span class="mono">Searching archive &amp; synthesizing…</span>', 'ai');
    const sources = retrieveArchive(q);

    let answer = await queryLiveAI(q, sources);
    if (answer && sources.length) {
      const cites = sources
        .map(s => `<button type="button" class="bub-cite" data-open-essay="${esc(s.id)}">📖 ${esc(s.title)}</button>`)
        .join('');
      answer += `<br><br><div>${cites}</div>`;
    }
    if (!answer) {
      await new Promise(r => setTimeout(r, 380));
      answer = buildArchiveReply(sources);
    }

    const layerTag = modeAtAsk === 'a'
      ? `<span class="ai-layer-tag archive">${esc(I18N.t('aiLayerA'))}</span><br>`
      : `<span class="ai-layer-tag">${esc(I18N.t('aiLayerK'))}</span><br>`;

    loader.innerHTML = layerTag + answer;
    $('#chatBox').scrollTop = $('#chatBox').scrollHeight;
  }

  $('#chatForm').onsubmit = e => {
    e.preventDefault();
    const q = $('#chatIn').value.trim();
    if (!q) return;
    $('#chatIn').value = '';
    askAI(q);
  };

  $('#aiSuggestions').onclick = e => { if (e.target.dataset.aiSugg) askAI(e.target.textContent); };

  /* ===============================================================
     8. CONNECT — BUILT-IN TWO-WAY CHAT WITH SUPABASE USER LOGIN
     =============================================================== */
  let visAuthMode = 'login';
  let currentUser = store.get('local_visitor_user', null);
  let realtimeSub = null;

  $('#visAuthTabs').onclick = e => {
    const mode = e.target.dataset.vauth;
    if (!mode) return;
    visAuthMode = mode;
    $$('#visAuthTabs button').forEach(b => b.classList.toggle('on', b.dataset.vauth === mode));
    $('#visNameWrap').hidden = mode !== 'signup';
    $('#visName').required = mode === 'signup';
    $('#visAuthBtn').textContent = mode === 'signup' ? I18N.t('connBtnSignup') : I18N.t('connBtnLogin');
    $('#visAuthMsg').textContent = '';
  };

  async function syncVisitorSession() {
    if (DB.isConfigured()) {
      const session = await DB.getSession();
      if (session?.user) {
        currentUser = {
          id: session.user.id,
          email: session.user.email,
          name: session.user.user_metadata?.full_name || session.user.email.split('@')[0]
        };
      } else {
        currentUser = null;
      }
    }
    renderConnectUI();
  }

  async function renderConnectUI() {
    if (!currentUser) {
      $('#visitorGate').hidden = false;
      $('#supportShell').hidden = true;
      return;
    }

    $('#visitorGate').hidden = true;
    $('#supportShell').hidden = false;
    $('#threadUserLabel').textContent = `${currentUser.name} (${currentUser.email})`;

    let msgs = null;
    if (DB.isConfigured()) {
      msgs = await DB.fetchMyThread(currentUser.id);
      if (!realtimeSub) {
        realtimeSub = DB.subscribeToThread(currentUser.id, () => renderConnectUI());
      }
    }

    if (msgs === null) {
      msgs = store.get('chat_thread_' + currentUser.email, []);
    }

    const welcome = [{
      sender: 'admin',
      message: `Swagat hai ${currentUser.name}. Apna khayal, sawaal ya message yahan likho — jab main reply karunga toh woh seedha yahin dikh jayega.`,
      created_at: ''
    }];

    const all = msgs.length ? msgs : welcome;
    $('#supportChat').innerHTML = all.map(m => {
      const isMe = m.sender === 'visitor';
      const timeStr = m.created_at
        ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '';
      return `
        <div class="bub ${isMe ? 'me' : 'ai'}">
          ${!isMe ? '<span class="kicker" style="display:block;margin-bottom:4px">AFTAB KHAN</span>' : ''}
          ${esc(m.message || m.text)}
          ${timeStr ? `<span class="bub-time">${esc(timeStr)}</span>` : ''}
        </div>
      `;
    }).join('');
    $('#supportChat').scrollTop = $('#supportChat').scrollHeight;
  }

  $('#visitorAuthForm').onsubmit = async e => {
    e.preventDefault();
    const name = $('#visName').value.trim();
    const email = $('#visEmail').value.trim();
    const pass = $('#visPass').value;
    const msgEl = $('#visAuthMsg');
    msgEl.textContent = 'Connecting…';

    if (DB.isConfigured()) {
      const res = visAuthMode === 'signup'
        ? await DB.signUpVisitor(name || email.split('@')[0], email, pass)
        : await DB.signIn(email, pass);

      if (res.error) {
        msgEl.textContent = res.error.message;
        return;
      }
      if (visAuthMode === 'signup' && !res.data?.session) {
        msgEl.textContent = 'Verification email bheja gaya hai. Confirm karke Sign In karo.';
        return;
      }
      msgEl.textContent = '';
      await syncVisitorSession();
    } else {
      currentUser = {
        id: 'local-' + email,
        email,
        name: name || email.split('@')[0]
      };
      store.set('local_visitor_user', currentUser);
      msgEl.textContent = '';
      renderConnectUI();
    }
  };

  $('#visitorLogoutBtn').onclick = async () => {
    await DB.signOut();
    currentUser = null;
    store.set('local_visitor_user', null);
    renderConnectUI();
  };

  $('#refreshThreadBtn').onclick = () => {
    renderConnectUI();
    showToast(I18N.t('toastChatSynced'));
  };

  $('#supportForm').onsubmit = async e => {
    e.preventDefault();
    if (!currentUser) return;
    const text = $('#supportIn').value.trim();
    if (!text) return;
    $('#supportIn').value = '';

    const localEntry = {
      id: 'm-' + Date.now(),
      user_id: currentUser.id,
      visitor_name: currentUser.name,
      visitor_email: currentUser.email,
      message: text,
      sender: 'visitor',
      created_at: new Date().toISOString()
    };

    if (DB.isConfigured()) {
      const { error } = await DB.sendVisitorMessage({
        userId: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        text
      });
      if (error) {
        showToast('Error: ' + error.message);
        return;
      }
      await renderConnectUI();
    } else {
      const tKey = 'chat_thread_' + currentUser.email;
      const thread = store.get(tKey, []);
      thread.push(localEntry);
      store.set(tKey, thread);

      const inbox = store.get('admin_inbox', []);
      inbox.unshift(localEntry);
      store.set('admin_inbox', inbox);
      renderConnectUI();
    }
  };

  /* ===============================================================
     9. ABOUT AK — 5-CHAPTER LIVING TIMELINE, SPOTLIGHT & SHAYARI
     =============================================================== */
  let syncAboutView = () => {};
  let renderAboutData = () => {};

  function initAboutExperience() {
    const aboutEl = $('#about');
    if (!aboutEl) return;

    let shayariLang = I18N.getLang() === 'en' ? 'en' : 'hi';
    let pinnedLineIdx = -1;
    const credsBox = $('#aboutCreds');
    const chaptersBox = $('#storyChapters');
    const shayariBody = $('#shayariBody');
    const shayariCard = $('#shayariCard');
    const langWrap = $('#shayariLangToggle');
    const copyBtn = $('#shayariCopyBtn');
    const timeline = $('#storyTimeline');
    const railFill = $('#storyRailFill');
    let aboutObs = null;

    function spawnSparks(x, y, count = 8) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        const sp = document.createElement('span');
        sp.className = 'ak-spark';
        const ang = (-Math.PI / 2) + (Math.random() - 0.5) * 1.9;
        const dist = 22 + Math.random() * 34;
        sp.style.left = x + 'px';
        sp.style.top = y + 'px';
        sp.style.setProperty('--sx', Math.cos(ang) * dist + 'px');
        sp.style.setProperty('--sy', Math.sin(ang) * dist + 'px');
        sp.style.animationDelay = (i * 18) + 'ms';
        document.body.appendChild(sp);
        sp.addEventListener('animationend', () => sp.remove(), { once: true });
      }
    }

    function renderShayariLines(lang) {
      if (!shayariBody) return;
      shayariLang = lang === 'en' ? 'en' : 'hi';
      $$('#shayariLangToggle button').forEach(b => b.classList.toggle('on', b.dataset.slang === shayariLang));
      shayariBody.setAttribute('lang', shayariLang);
      shayariBody.classList.remove('has-focus');
      pinnedLineIdx = -1;
      shayariBody.innerHTML = I18N.getShayari(shayariLang)
        .map(line => `<p class="shayari-line" tabindex="0">${esc(line)}</p>`)
        .join('');
    }

    function renderCredsAndChapters(preserveInView = false) {
      if (credsBox) {
        credsBox.innerHTML = I18N.getCredentials()
          .map(c => `<span class="cred-pill about-reactive">${esc(c)}</span>`)
          .join('');
      }
      if (chaptersBox) {
        const wasVisible = preserveInView
          ? [...chaptersBox.querySelectorAll('.story-chapter.in-view')].map(el => el.dataset.chapter)
          : [];
        chaptersBox.innerHTML = I18N.getChapters().map((ch, idx) => {
          const num = String(idx + 1);
          const cls = wasVisible.includes(num) || reducedMotion || !('IntersectionObserver' in window)
            ? 'story-chapter in-view'
            : 'story-chapter';
          return `
            <article class="${cls}" data-chapter="${num}">
              <span class="story-node" aria-hidden="true">✦</span>
              <div class="card story-card about-reactive">
                <span class="kicker">${esc(ch.kicker)}</span>
                <h4>${esc(ch.title)}</h4>
                ${ch.paragraphs.map(p => `<p>${p}</p>`).join('')}
              </div>
            </article>
          `;
        }).join('');

        if (aboutObs) {
          chaptersBox.querySelectorAll('.story-chapter:not(.in-view)').forEach(el => aboutObs.observe(el));
        }
      }
    }

    if (langWrap && shayariBody) {
      langWrap.onclick = e => {
        const btn = e.target.closest('button[data-slang]');
        if (!btn) return;
        const nextLang = btn.dataset.slang;
        if (nextLang === shayariLang) return;
        shayariBody.classList.add('shayari-switching');
        setTimeout(() => {
          renderShayariLines(nextLang);
          requestAnimationFrame(() => shayariBody.classList.remove('shayari-switching'));
        }, 210);
      };
    }

    if (copyBtn) {
      copyBtn.onclick = async () => {
        const lines = I18N.getShayari(shayariLang);
        const text = `${lines.join('\n')}\n\n— Aftab Khan`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast(I18N.t('toastShayariCopied'));
        } catch (_) {
          showToast('Copy unavailable');
        }
      };
    }

    if (shayariBody) {
      shayariBody.addEventListener('mouseover', e => {
        const line = e.target.closest('.shayari-line');
        if (!line) return;
        shayariBody.classList.add('has-focus');
        [...shayariBody.children].forEach(el => el.classList.toggle('lit', el === line));
      });

      shayariBody.addEventListener('mouseleave', () => {
        if (pinnedLineIdx >= 0) {
          const lines = [...shayariBody.children];
          shayariBody.classList.add('has-focus');
          lines.forEach((el, idx) => el.classList.toggle('lit', idx === pinnedLineIdx));
        } else {
          shayariBody.classList.remove('has-focus');
          [...shayariBody.children].forEach(el => el.classList.remove('lit'));
        }
      });

      shayariBody.addEventListener('click', e => {
        const line = e.target.closest('.shayari-line');
        if (!line) return;
        const lines = [...shayariBody.children];
        const idx = lines.indexOf(line);
        pinnedLineIdx = pinnedLineIdx === idx ? -1 : idx;
        if (pinnedLineIdx >= 0) {
          shayariBody.classList.add('has-focus');
          lines.forEach((el, i) => el.classList.toggle('lit', i === pinnedLineIdx));
        } else {
          shayariBody.classList.remove('has-focus');
          lines.forEach(el => el.classList.remove('lit'));
        }
        const rect = line.getBoundingClientRect();
        const sx = e.clientX || (rect.left + rect.width * 0.5);
        const sy = e.clientY || (rect.top + rect.height * 0.5);
        spawnSparks(sx, sy, 8);
      });
    }

    aboutEl.addEventListener('click', e => {
      const hl = e.target.closest('.story-highlight');
      if (!hl) return;
      const rect = hl.getBoundingClientRect();
      const sx = e.clientX || (rect.left + rect.width * 0.5);
      const sy = e.clientY || (rect.top + rect.height * 0.5);
      spawnSparks(sx, sy, 7);
    });

    function updateSpotlight(target, clientX, clientY) {
      const card = target.closest('.about-reactive');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (clientX - rect.left) + 'px');
      card.style.setProperty('--my', (clientY - rect.top) + 'px');
      return card;
    }

    aboutEl.addEventListener('pointermove', e => {
      if (!aboutEl.classList.contains('on') || e.pointerType === 'touch') return;
      updateSpotlight(e.target, e.clientX, e.clientY);
    }, { passive: true });

    aboutEl.addEventListener('touchstart', e => {
      if (!aboutEl.classList.contains('on') || !e.touches.length) return;
      const t = e.touches[0];
      const card = updateSpotlight(e.target, t.clientX, t.clientY);
      if (card) {
        card.classList.add('is-touched');
        clearTimeout(card._touchTimer);
        card._touchTimer = setTimeout(() => card.classList.remove('is-touched'), 700);
      }
    }, { passive: true });

    if (!reducedMotion && 'IntersectionObserver' in window) {
      aboutObs = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('in-view');
            aboutObs.unobserve(en.target);
          }
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -30px 0px' });
      if (shayariCard) aboutObs.observe(shayariCard);
    } else if (shayariCard) {
      shayariCard.classList.add('in-view');
    }

    renderCredsAndChapters(false);
    renderShayariLines(shayariLang);

    let railRaf = 0;
    function updateStoryRail() {
      railRaf = 0;
      if (!aboutEl.classList.contains('on') || !timeline || !railFill) return;
      const rect = timeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.72;
      const total = Math.max(1, rect.height);
      const progress = Math.max(0, Math.min(1, (triggerY - rect.top) / total));
      railFill.style.height = (progress * 100).toFixed(1) + '%';
    }

    function scheduleRailUpdate() {
      if (!aboutEl.classList.contains('on') || railRaf) return;
      railRaf = requestAnimationFrame(updateStoryRail);
    }

    window.addEventListener('scroll', scheduleRailUpdate, { passive: true });
    window.addEventListener('resize', scheduleRailUpdate, { passive: true });

    syncAboutView = () => {
      requestAnimationFrame(() => {
        updateStoryRail();
        [...aboutEl.querySelectorAll('.story-chapter'), shayariCard].filter(Boolean).forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.92) el.classList.add('in-view');
        });
      });
    };

    renderAboutData = (syncShayari = false) => {
      renderCredsAndChapters(true);
      if (syncShayari) {
        renderShayariLines(I18N.getLang() === 'hi' ? 'hi' : 'en');
      }
      if (aboutEl.classList.contains('on')) syncAboutView();
    };
  }

  initAboutExperience();

  /* ===============================================================
     10. LANGUAGE SWITCHER (EN / हिं) & INITIAL RENDER
     =============================================================== */
  const langBtn = $('#langToggleBtn');
  function syncLangBtn() {
    if (!langBtn) return;
    const active = I18N.getLang();
    langBtn.querySelectorAll('[data-lang]').forEach(el => {
      el.classList.toggle('on', el.dataset.lang === active);
    });
  }

  function applyFullLanguage(syncShayari = true) {
    I18N.applyDOM();
    syncLangBtn();
    renderNav();
    syncHeroQuestion();
    renderHome();
    renderLibrary();
    renderBooks();
    renderSaved();
    if (galleryInitialized) renderGallery();
    renderVoiceEpisodes();
    renderAiUi();
    renderAboutData(syncShayari);
  }

  if (langBtn) {
    langBtn.onclick = () => {
      I18N.toggleLang();
      applyFullLanguage(true);
      showToast(I18N.t('toastLang'));
    };
  }

  /* ===============================================================
     11. SUPABASE CLOUD HYDRATION & INITIAL BOOT
     =============================================================== */
  async function hydrateFromCloud() {
    if (!DB.isConfigured()) return;
    const [cloudEssays, cloudVoice, cloudGal] = await Promise.all([
      DB.fetchPublicEssays(),
      DB.fetchVoiceEpisodes(),
      DB.fetchGalleryItems()
    ]);
    if (cloudEssays.length) {
      essays = mergeUnique(cloudEssays, mergeUnique(store.get('local_essays', []), DATA.essays));
      renderHome();
      renderLibrary();
    }
    if (cloudVoice.length) {
      episodes = mergeUnique(cloudVoice, mergeUnique(store.get('local_voice', []), DATA.voiceEpisodes));
      selectEpisode(episodes[0], false);
    }
    if (cloudGal.length) {
      galleryItems = mergeUnique(cloudGal, mergeUnique(store.get('local_gallery', []), DATA.gallery));
      if (galleryInitialized) renderGallery();
    }
  }

  applyFullLanguage(false);
  selectEpisode(episodes[0], false);
  go(location.hash.slice(1) || 'home');

  window.addEventListener('load', () => {
    hydrateFromCloud();
    syncVisitorSession();
  });
})();
