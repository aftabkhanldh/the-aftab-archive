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
      showToast(nowRunning ? 'Live Universe chalu ✦' : 'Galaxy band (battery bachegi)');
    };
  }

  $('#replayIntroBtn').onclick = () => VIS.playCosmicIntro(true);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  /* ===============================================================
     2. SPA ROUTER (DESKTOP TOP NAV + MOBILE APP BOTTOM TABS)
     =============================================================== */
  const NAV_ITEMS = [
    ['home', '⌂', 'Home'],
    ['library', '❖', 'Library'],
    ['gallery', '✦', 'Gallery'],
    ['voice', '♫', 'Voice'],
    ['ai', '✳', 'Aftab AI'],
    ['connect', '✉', 'Connect']
  ];

  $('#tabs').innerHTML = NAV_ITEMS.map(v =>
    `<button type="button" data-go="${v[0]}"><span>${v[1]}</span>${v[2]}</button>`
  ).join('');

  $('#deskNav').innerHTML = NAV_ITEMS.map(v =>
    `<button type="button" data-go="${v[0]}">${v[2]}</button>`
  ).join('');

  let galleryInitialized = false;

  function go(id) {
    if (!document.getElementById(id)) id = 'home';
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
  setInterval(() => {
    const el = $('#heroQuestion');
    if (!el) return;
    el.style.opacity = 0;
    setTimeout(() => {
      qIndex = (qIndex + 1) % DATA.heroQuestions.length;
      el.textContent = DATA.heroQuestions[qIndex];
      el.style.opacity = 1;
    }, 420);
  }, 4200);

  /* ===============================================================
     3. KNOWLEDGE LIBRARY (3-MODE LANGUAGE: DEFAULT / EN / HI)
     =============================================================== */
  let activeCat = 'All';
  let activeStatus = 'All';
  let searchQuery = '';
  let libLang = ['default', 'en', 'hi'].includes(store.get('lib_lang', 'default'))
    ? store.get('lib_lang', 'default')
    : 'default';

  function resolveEssay(e) {
    if (!e) return e;
    const dict = libLang === 'en' ? window.ESSAYS_EN : libLang === 'hi' ? window.ESSAYS_HI : null;
    const tr = dict && dict[e.id];
    if (!tr) return e;
    return {
      ...e,
      title: tr.title || e.title,
      description: tr.description || e.description,
      body: tr.body || e.body
    };
  }

  function syncLibLangButtons() {
    $$('#libLangToggle button, #rLangToggle button').forEach(b => {
      b.classList.toggle('on', b.dataset.llang === libLang);
    });
    const attrLang = libLang === 'hi' ? 'hi' : libLang === 'en' ? 'en' : '';
    ['#libList', '#savedList', '#homeUniversal', '#page'].forEach(sel => {
      const node = $(sel);
      if (!node) return;
      if (attrLang) node.setAttribute('lang', attrLang);
      else node.removeAttribute('lang');
    });
  }

  const chipHTML = (label, isOn, attr) =>
    `<button type="button" class="chip ${isOn ? 'on' : ''}" ${attr}>${esc(label)}</button>`;

  const essayCardHTML = raw => {
    const e = resolveEssay(raw);
    const prog = getProgress(e.id);
    const pct = prog.pct || 0;
    const author = e.author || 'Aftab Khan';
    const dateLabel = formatDate(e.date);
    const readTime = getReadTime(e);
    return `
      <button type="button" class="item reveal-card" data-open-essay="${esc(e.id)}">
        <div class="item-top">
          <span class="tag">${esc(e.category)}</span>
          <span class="badge">${esc(e.status)}</span>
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
            ? `<span class="essay-done-badge">${libLang === 'hi' ? 'पूर्ण ✓' : 'Completed ✓'}</span>`
            : `<span class="essay-progress-label">${pct > 0 ? `${pct}% ${libLang === 'hi' ? 'पढ़ा' : 'read'}` : '0%'}</span>`}
        </div>
      </button>
    `;
  };

  function renderHome() {
    $('#homeCats').innerHTML = DATA.categories
      .map(c => chipHTML(c, false, `data-home-cat="${esc(c)}"`))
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
      .map(c => chipHTML(c, c === activeCat, `data-cat="${esc(c)}"`))
      .join('');
    $('#stats').innerHTML = ['All', ...DATA.statuses]
      .map(s => chipHTML(s, s === activeStatus, `data-st="${esc(s)}"`))
      .join('');

    const q = searchQuery.trim().toLowerCase();
    const filtered = essays.filter(raw => {
      const e = resolveEssay(raw);
      return (
        (activeCat === 'All' || raw.category === activeCat) &&
        (activeStatus === 'All' || raw.status === activeStatus) &&
        (!q || `${e.title} ${e.description} ${e.body} ${raw.title} ${raw.description} ${raw.category} ${raw.status} ${raw.credit || ''} ${raw.author || ''}`
          .toLowerCase()
          .includes(q))
      );
    });

    let sumEl = $('#libSummary');
    if (!sumEl) {
      sumEl = document.createElement('div');
      sumEl.id = 'libSummary';
      sumEl.className = 'mono lib-summary';
      $('#libList').before(sumEl);
    }
    sumEl.textContent = filtered.length === essays.length
      ? `${essays.length} Essays in Archive`
      : `Showing ${filtered.length} of ${essays.length} Essays`;

    const libBox = $('#libList');
    libBox.innerHTML = filtered.length
      ? filtered.map(essayCardHTML).join('')
      : '<p class="lead">Is filter ya search se koi essay nahi mila. Filter reset karke dekho.</p>';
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
        <p class="book-note">${esc(b.note)}</p>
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
      : '<p class="lead">Abhi koi essay bookmark nahi hai. Reading Room mein ☆ dabakar save karo.</p>';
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
     4. ANCIENT BOOK 3D READING ROOM (WITH SYNCED LANGUAGE SWITCHER)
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

  function paginateEssay(rawEssay) {
    const essay = resolveEssay(rawEssay);
    const rect = pg.getBoundingClientRect();
    const w = Math.floor(rect.width) || Math.min(window.innerWidth - 70, 620);
    const maxH = Math.floor(rect.height) || Math.max(window.innerHeight - 175, 340);

    M.style.width = w + 'px';
    M.style.fontSize = fontSize + 'px';
    if (libLang === 'hi') M.setAttribute('lang', 'hi');
    else M.removeAttribute('lang');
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
    $('#rLabel').textContent = scrollMode ? 'Scroll Mode' : `Page ${pageIdx + 1} / ${pages.length}`;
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
    const viewEssay = resolveEssay(curEssay);
    $('#rTitle').textContent = viewEssay.title;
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
    $('#rTitle').textContent = resolveEssay(essay).title;
    $('#rStatusBadge').textContent = essay.status;
    updateBookmarkBtn();
    syncLibLangButtons();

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

  function setLibraryLanguage(nextLang) {
    if (!['default', 'en', 'hi'].includes(nextLang) || nextLang === libLang) return;
    libLang = nextLang;
    store.set('lib_lang', libLang);
    syncLibLangButtons();
    renderHome();
    renderLibrary();
    renderSaved();
    if (R.classList.contains('on') && curEssay) {
      const savedPage = pageIdx;
      buildReaderPages();
      pageIdx = Math.min(savedPage, Math.max(0, pages.length - 1));
      if (!scrollMode) showPage(pageIdx, 0);
    }
  }

  document.addEventListener('click', e => {
    const lbtn = e.target.closest('#libLangToggle button[data-llang], #rLangToggle button[data-llang]');
    if (lbtn) setLibraryLanguage(lbtn.dataset.llang);
  });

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
    showToast(saved.includes(curEssay.id) ? 'Saved to Bookmarks ★' : 'Removed from Bookmarks');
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
     5. VISUAL ARCHIVE (100 CARDS + 3-MODE LANGUAGE + LIGHTBOX NAV)
     =============================================================== */
  let galleryCat = 'All';
  let galleryQ = '';
  let galleryObserver = null;
  const GALLERY_BATCH = 24;
  let galleryVisibleCount = GALLERY_BATCH;
  let currentFilteredGallery = [];
  let lbIndex = 0;
  let galLang = ['default', 'en', 'hi'].includes(store.get('gal_lang', 'default'))
    ? store.get('gal_lang', 'default')
    : 'default';

  function resolveGalleryItem(g) {
    if (!g) return g;
    const dict = galLang === 'en' ? window.GALLERY_EN : galLang === 'hi' ? window.GALLERY_HI : null;
    const tr = dict && dict[g.id];
    if (!tr) return g;
    return {
      ...g,
      title: tr.title || g.title,
      desc: tr.desc || g.desc,
      fact: tr.fact || g.fact
    };
  }

  function syncGalLangButtons() {
    $$('#galLangToggle button, #lbLangToggle button').forEach(b => {
      b.classList.toggle('on', b.dataset.glang === galLang);
    });
    const attrLang = galLang === 'hi' ? 'hi' : galLang === 'en' ? 'en' : '';
    ['#galleryGrid', '.lb-meta'].forEach(sel => {
      const node = $(sel);
      if (!node) return;
      if (attrLang) node.setAttribute('lang', attrLang);
      else node.removeAttribute('lang');
    });
    const lbFactLbl = $('#lbFactLabel');
    if (lbFactLbl) lbFactLbl.textContent = galLang === 'hi' ? '✦ अद्भुत तथ्य' : '✦ UNIVERSAL FACT';
  }

  function renderGallery() {
    syncGalLangButtons();
    const gCats = ['All', ...new Set(galleryItems.map(g => g.category))];
    $('#galleryFilters').innerHTML = gCats
      .map(c => chipHTML(c, c === galleryCat, `data-gcat="${esc(c)}"`))
      .join('');

    const q = galleryQ.trim().toLowerCase();
    currentFilteredGallery = galleryItems.filter(raw => {
      const g = resolveGalleryItem(raw);
      return (
        (galleryCat === 'All' || raw.category === galleryCat) &&
        (!q || `${g.title} ${g.desc} ${g.fact || ''} ${raw.title} ${raw.desc} ${raw.fact || ''} ${raw.category} ${raw.credit || ''}`
          .toLowerCase()
          .includes(q))
      );
    });

    const items = currentFilteredGallery;
    const visibleItems = items.slice(0, galleryVisibleCount);

    $('#galleryCount').textContent = `${items.length} Artifacts`;
    const factPrefix = galLang === 'hi' ? 'तथ्य:' : 'FACT:';
    const grid = $('#galleryGrid');
    grid.innerHTML = visibleItems.length ? visibleItems.map(raw => {
      const g = resolveGalleryItem(raw);
      return `
        <article class="gallery-card" data-open-gal="${esc(g.id)}">
          <div class="gallery-media" id="gmedia-${esc(g.id)}" data-gid="${esc(g.id)}">
            <canvas></canvas>
          </div>
          <div class="gallery-info">
            <span class="kicker">${esc(g.category)}</span>
            <h3>${esc(g.title)}</h3>
            <p>${esc(g.desc)}</p>
            ${g.fact ? `<div class="gallery-fact"><strong>${factPrefix}</strong> ${esc(g.fact)}</div>` : ''}
          </div>
        </article>
      `;
    }).join('') : '<p class="lead">Koi artifact match nahi hua. Filter badal kar dekho.</p>';

    const moreWrap = $('#galleryMoreWrap');
    const moreBtn = $('#galleryMoreBtn');
    if (moreWrap && moreBtn) {
      const remaining = items.length - visibleItems.length;
      moreWrap.hidden = remaining <= 0;
      if (remaining > 0) {
        moreBtn.textContent = `Load More Artifacts (${remaining} remaining) ↓`;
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
        img.alt = resolveGalleryItem(g).title;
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
    const raw = list[lbIndex];
    const item = resolveGalleryItem(raw);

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

    syncGalLangButtons();
    $('#lbPos').textContent = `${lbIndex + 1} / ${list.length}`;
    $('#lbPrev').disabled = lbIndex <= 0;
    $('#lbNext').disabled = lbIndex >= list.length - 1;

    $('#lbCat').textContent = item.category;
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
    $('#lbFile').textContent = item.remoteUrl ? 'Archive Cloud Visual' : `assets/gallery/${item.file}`;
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

  function setGalleryLanguage(nextLang) {
    if (!['default', 'en', 'hi'].includes(nextLang) || nextLang === galLang) return;
    galLang = nextLang;
    store.set('gal_lang', galLang);
    syncGalLangButtons();
    if (galleryInitialized) renderGallery();
    if ($('#lightbox').classList.contains('on')) showLightboxAt(lbIndex);
  }

  document.addEventListener('click', e => {
    const gbtn = e.target.closest('#galLangToggle button[data-glang], #lbLangToggle button[data-glang]');
    if (gbtn) setGalleryLanguage(gbtn.dataset.glang);
  });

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

  $('#aiSuggestions').innerHTML = DATA.aiSuggestions
    .map(s => chipHTML(s, false, 'data-ai-sugg="1"'))
    .join('');

  $('#aiModes').onclick = e => {
    const m = e.target.dataset.m;
    if (!m) return;
    aiMode = m;
    $$('#aiModes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
    $('#aiModeNote').innerHTML = m === 'k'
      ? '<strong>Explore Knowledge:</strong> Science, philosophy, cosmology aur universal questions — Aftab ke documented notes se clearly alag rakh kar.'
      : '<strong>Explore Aftab\'s Mind:</strong> Sirf Aftab ke documented essays aur recordings se jawab, exact clickable sources ke saath.';

    const strip = $('#aiActiveStrip');
    if (strip) {
      strip.innerHTML = m === 'k'
        ? '<span class="ai-mode-pill knowledge"><span class="pulse-dot"></span> ACTIVE LAYER · EXPLORE KNOWLEDGE</span><span class="mono ai-mode-scope">General Science · Cosmology · Philosophy</span>'
        : '<span class="ai-mode-pill archive"><span class="pulse-dot"></span> ACTIVE LAYER · EXPLORE AFTAB\'S MIND</span><span class="mono ai-mode-scope">Aftab\'s Documented Archive Notes</span>';
    }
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
      ? '<span class="ai-layer-tag archive">AFTAB\'S MIND · DOCUMENTED ARCHIVE</span><br>'
      : '<span class="ai-layer-tag">EXPLORE KNOWLEDGE · SCIENCE &amp; PHILOSOPHY</span><br>';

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
    $('#visAuthBtn').textContent = mode === 'signup' ? 'Create Account & Start Chat →' : 'Sign In to Private Chat →';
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
    showToast('Chat synced ✓');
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
     9. ABOUT AK — 7-CHAPTER MODERN STORY, TIMELINE & SHAYARI
     =============================================================== */
  let syncAboutView = () => {};

  function initAboutExperience() {
    const aboutEl = $('#about');
    if (!aboutEl) return;

    const ABOUT_CHAPTERS = {
      hi: [
        {
          kicker: 'अध्याय 1 · उम्र 4–7 · बचपन और सख़्त तालीम',
          title: 'मकतब, इबादत और बचपन की तन्हाई',
          paragraphs: [
            'मेरा जन्म एक बेहद मज़हबी घर में हुआ। मेरे अब्बू एक सम्मानित मौलाना थे, मकतब चलाते थे और स्कूल के प्रिंसिपल भी थे। महज़ 4 साल की उम्र से मेरी धार्मिक तालीम और पाँच वक़्त की नमाज़ का सख़्त routine शुरू हो गया था — एक इतने छोटे बच्चे के लिए यह बोझ बहुत भारी था।',
            'जब मैं 6–7 साल का हुआ तो मुझे एक सख़्त मदरसा hostel भेज दिया गया। शाम को जब बाक़ी बच्चे आज़ादी के एक घंटे में खेलते थे, <span class="story-highlight" tabindex="0">मैं एक ख़ामोश क़ब्रिस्तान के पास अकेला बैठकर अम्मी-अब्बू की तस्वीर सीने से लगाकर रोता रहता था।</span> उस जुदाई और तन्हाई ने बचपन में ही मेरे अंदर एक गहरा सन्नाटा भर दिया था।'
          ]
        },
        {
          kicker: 'अध्याय 2 · उम्र 10–12 · इल्म और पहला बड़ा झटका',
          title: 'सत्ताईस पारे, फ़ोकानिया और अब्बू का जाना',
          paragraphs: [
            '10 से 12 साल की उम्र तक पहुँचते-पहुँचते मैंने <strong>उर्दू फ़ोकानिया</strong> पूरा कर लिया और <strong>क़ुरआन के 27 पारे हिफ़्ज़</strong> कर लिए। जो तिलावत और तालीम लोग उम्र भर में सीखते हैं, मैंने बचपन में ही जिया था — इसलिए आगे चलकर मेरे सवाल कभी नासमझी से नहीं, बल्कि किताबों को क़रीब से जानने के बाद उठे।',
            'लेकिन तभी एक बड़ा झटका लगा — <span class="story-highlight" tabindex="0">मेरे अब्बू का इंतक़ाल हो गया।</span> रातों-रात घर की छत हिल गई। एक तरफ़ गहरा सदमा था और दूसरी तरफ़ अचानक मिली बिना-लगाम की freedom, जिसे सँभालने वाला कोई नहीं था।'
          ]
        },
        {
          kicker: 'अध्याय 3 · पंजाब · अँधेरा और ख़ुद के दम पर वापसी',
          title: '3 साल का नशा, ठोकरें और ख़ुद को बनाना',
          paragraphs: [
            'पंजाब आकर उस बेकाबू freedom का मैंने ग़लत इस्तेमाल किया और धीरे-धीरे एक भयानक <strong>3 साल के severe addiction और शराब</strong> के अँधेरे में गिरता चला गया — एक वक़्त ऐसा भी आया जब मेरी जान पर बन आई थी।',
            'फिर भी उस तूफ़ान के बीच मैंने किसी के आगे हाथ नहीं फैलाया। मैंने ख़ुद के दम पर mobile repair, phone flashing और financial work सीखा, ख़ुद कमाकर अपनी <strong>BSc Computer Science</strong> की पढ़ाई पूरी की। <span class="story-highlight" tabindex="0">लेकिन ज़माने ने कभी मेरे ज़ख़्म या survival की लड़ाई नहीं देखी — लोगों ने हमेशा मेरी तुलना मेरे मौलाना अब्बू से की और मेरी पीठ पीछे कड़वे तानों से मुझे नापते रहे।</span>'
          ]
        },
        {
          kicker: 'अध्याय 4 · INTJ दिमाग़ · पैटर्न और कड़वा सच',
          title: 'कोड, इंसान और कुदरत का असली समीकरण',
          paragraphs: [
            'जब मैं <strong>cybersecurity, penetration testing और malware analysis</strong> में उतरा, तो मैंने अपने <strong>INTJ (136 IQ)</strong> दिमाग़ को पहली बार सही मायने में समझा। टूटे हुए system को अंदर से पढ़ते-पढ़ते मुझे इंसान के व्यवहार और कुदरत के छुपे हुए patterns भी साफ़ दिखने लगे।',
            'इवोल्यूशन, साइंस और समाज को क़रीब से देखने पर कई मीठे भ्रम टूट गए: कुदरत ने ऊपर से कोई नैतिक किताब लिखकर नहीं भेजी, और ज़्यादातर रिश्तों व उम्मीदों के पीछे — चाहे वह माँ-बाप के अधूरे सपने हों, इज़्ज़त हो या बुढ़ापे का सहारा — कहीं न कहीं <strong>need</strong> और एक अनकहा सौदा काम करता है। <span class="story-highlight" tabindex="0">जब आप यह pattern देख लेते हैं, तो झूठे नक़ाब पहनना मुमकिन नहीं रहता।</span>'
          ]
        },
        {
          kicker: 'अध्याय 5 · एक इकलौता सच · मेरी माँ',
          title: 'जहाँ मेरे सारे ठंडे सिद्धांत हार गए',
          paragraphs: [
            'लेकिन मेरी हर ठंडी theory एक इंसान के सामने आकर टूट गई — <strong>मेरी माँ</strong>। जिस दिमाग़ ने मान लिया था कि दुनिया में हर रिश्ता सिर्फ़ need पर चलता है, मेरी माँ उस हर हिसाब-किताब से बाहर थीं।',
            'जब 3 साल का जानलेवा addiction मुझे मौत के मुँह तक ले गया था, तब मैंने ख़ुद उन्हें ठीक से समझा नहीं और उन्हें सिर्फ़ तकलीफ़ ही दी — फिर भी <span class="story-highlight" tabindex="0">उन्होंने बिना किसी शर्त, बिना किसी सौदे के मेरा हर ज़ख़्म झेला और मुझे मौत से वापस खींच लाईं।</span> कोई logic, कोई philosophy उस ख़ामोश मोहब्बत का क़र्ज़ कभी नहीं चुका सकती।'
          ]
        },
        {
          kicker: 'अध्याय 6 · सुकून बनाम शोर · सुकरात और मैकियावेली',
          title: 'कमरे की ख़ामोशी और ज़माने का पुराना दस्तूर',
          paragraphs: [
            'आज मैं एक introvert की तरह ज़्यादातर अपने कमरे की ख़ामोशी में रहता हूँ, बाहर निकलता तक नहीं, बस अपने काम और सोच में डूबा रहता हूँ। मैंने अंधे विश्वास के बजाय अपने दिमाग़ और सबूत से चलना चुना — फिर भी बाहर लोगों की ज़ुबान पर मेरे बारे में तरह-तरह की बातें चलती रहती हैं।',
            '<span class="story-highlight" tabindex="0">शायद ज़माने का दस्तूर ही पुराना है: सुकरात हो या मैकियावेली, दुनिया ने कभी उस इंसान को सुकून से नहीं छोड़ा जो भीड़ से अलग सोचता है, पैटर्न पढ़ लेता है और सवाल उठाने की हिम्मत रखता है।</span>'
          ]
        },
        {
          kicker: 'अध्याय 7 · Break. Learn. Rebuild.',
          title: 'तोड़ो, सीखो, फिर से बनाओ: The Aftab Archive',
          paragraphs: [
            'बचपन की वह तन्हाई, 27 पारे की याददाश्त, नशे से लौटकर ज़िंदा बचना, माँ की दुआ और मोहब्बत, system को hack करके समझना, और ब्रह्मांड को लेकर मन में उठने वाले अनगिनत सवाल — इन सबको मैंने शोर से लड़ने में बर्बाद नहीं किया।',
            '<span class="story-highlight" tabindex="0">मैंने उन्हें एक ज़िंदा आर्काइव में ढाल दिया — The Aftab Archive।</span> ताकि जब मैं रहूँ या न रहूँ, यहाँ आने वाला हर खोजी ईमानदारी से सोचना, सवाल पूछना और सच के क़रीब जाना सीख सके। <em>Break. Learn. Rebuild.</em>'
          ]
        }
      ],
      en: [
        {
          kicker: 'CHAPTER 1 · AGE 4–7 · CHILDHOOD & DISCIPLINE',
          title: 'Childhood, Maktab & Strict Discipline',
          paragraphs: [
            'I grew up in a deeply religious home where my father was a respected Maulana, a maktab teacher, and a school principal. Strict discipline and five-times-a-day namaz started when I was just four — an overwhelming routine for a child that small.',
            'By six or seven, I was sent away to a strict madrasa hostel. While other children ran out to play during their single evening hour of freedom, <span class="story-highlight" tabindex="0">I sat alone near a quiet graveyard, holding my parents\' photograph and crying in silence.</span>'
          ]
        },
        {
          kicker: 'CHAPTER 2 · AGE 10–12 · SCRIPTURE & LOSS',
          title: '27 Paara, Fokania & Losing Abbu',
          paragraphs: [
            'By age 10 to 12, I had completed <strong>Urdu Fokania</strong> and memorized <strong>27 Paara of the Quran</strong>. That matters to me because my later questions never came from ignorance — they came from living intimately inside scripture.',
            'Soon after, <span class="story-highlight" tabindex="0">my father passed away, shattering everything overnight.</span> Deep grief collided with sudden, unguided freedom, leaving nobody to steady a boy who had just lost his anchor.'
          ]
        },
        {
          kicker: 'CHAPTER 3 · PUNJAB · THE ABYSS & SURVIVAL',
          title: 'Punjab, Three Years in the Abyss & Rebuilding Alone',
          paragraphs: [
            'Moving to Punjab, I misused that sudden freedom and spiraled into a brutal <strong>three-year battle with severe drug addiction and alcohol</strong> that nearly cost me my life.',
            'Yet even while fighting that darkness, I stood on my own two feet — learning mobile hardware repair, phone flashing, and financial work, self-funding my <strong>BSc Computer Science</strong>. <span class="story-highlight" tabindex="0">Society only measured me harshly against my revered Maulana father and judged me behind my back without ever seeing the scars or the fight to survive.</span>'
          ]
        },
        {
          kicker: 'CHAPTER 4 · INTJ MIND · PATTERNS & REALITY',
          title: 'The Pattern Observer & Nature\'s Raw Equation',
          paragraphs: [
            'Diving into <strong>cybersecurity, penetration testing, and malware analysis</strong> sharpened my <strong>INTJ (136 IQ)</strong> pattern-reading mind. Studying broken code, evolution, nature, and human behavior stripped away comforting illusions.',
            'Nature writes no moral script, and most human expectations — even around pride, imposed dreams, or future security — quietly revolve around <strong>need</strong> and unspoken bargains. <span class="story-highlight" tabindex="0">Once you see through those patterns, wearing shallow social scripts becomes impossible.</span>'
          ]
        },
        {
          kicker: 'CHAPTER 5 · THE ONE EXCEPTION · MY MOTHER',
          title: 'The One Exception: My Mother',
          paragraphs: [
            'Every cold theory I built broke before one person: <strong>meri Maa</strong>. Even for a mind convinced that every bond runs only on need, my mother stood completely outside that equation.',
            'When three years of deadly addiction dragged me to the edge of death — even when I failed to understand her and only ended up hurting her — <span class="story-highlight" tabindex="0">she absorbed every wound without condition and pulled me back from death itself.</span> No philosophy or logic can ever repay that quiet, selfless love.'
          ]
        },
        {
          kicker: 'CHAPTER 6 · SOLITUDE · SOCRATES & MACHIAVELLI',
          title: 'Solitude Behind Closed Doors — Socrates & Machiavelli',
          paragraphs: [
            'Today I live quietly as an introvert, rarely even stepping outside my room, refusing blind dogma to live by evidence and my own mind. Yet whispers and misjudgment still follow me from crowds that fear independent thought.',
            '<span class="story-highlight" tabindex="0">History keeps one ancient rule from Socrates to Machiavelli: the world has never understood or left in peace anyone who sees patterns clearly and dares to question.</span>'
          ]
        },
        {
          kicker: 'CHAPTER 7 · BREAK. LEARN. REBUILD.',
          title: 'Break. Learn. Rebuild: The Aftab Archive',
          paragraphs: [
            'I turned childhood solitude, 27 Paara memory, surviving addiction, Maa\'s grace, breaking software systems, and cosmic curiosity into something built to outlive social noise.',
            '<span class="story-highlight" tabindex="0">Instead of fighting the crowd, I built The Aftab Archive</span> — so any curious mind who arrives after me can question honestly, think clearly, and rebuild stronger. <em>Break. Learn. Rebuild.</em>'
          ]
        }
      ]
    };

    const SHAYARI_TEXT = {
      hi: [
        'कमरे की ख़ामोशी में भी लोगों को मेरी आहट चुभती रही,',
        'मैं भीड़ से अलग क्या चला, हर ज़ुबान पर मेरी कहानी बदलती रही।',
        'सत्ताईस पारों की तिलावत से लेकर ब्रह्मांड के सवालों तक,',
        'हर रिश्ता ज़रूरत का सौदा लगा — बस एक माँ थी, जो मौत के मुँह से मुझे खींच लाई।',
        'मैकियावेली हो या सुकरात, इस दुनिया का दस्तूर पुराना है —',
        'जो पैटर्न पढ़ ले और सवाल उठा दे, उसे ज़माना कभी चैन से जीने नहीं देता।'
      ],
      en: [
        'Even behind closed doors, my silence unsettled the crowd;',
        'I only stepped off their script, yet every tongue rewrote my name.',
        'From twenty-seven chapters of memorized scripture to the edge of the cosmos,',
        'Every bond looked like a bargain of need — except one mother, who pulled me back from death itself.',
        'From Socrates to Machiavelli, history keeps one ancient rule:',
        'The world never forgives the solitary mind that sees too clearly and dares to question.'
      ]
    };

    const savedAboutLang = localStorage.getItem('aftab_about_lang');
    let aboutLang = savedAboutLang === 'en' ? 'en' : 'hi';
    let pinnedLineIdx = -1;

    const chaptersBox = $('#storyChapters');
    const storyHeading = $('#aboutStoryHeading');
    const shayariBody = $('#shayariBody');
    const shayariCard = $('#shayariCard');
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

    function syncAboutLangButtons() {
      $$('#aboutLangToggle button').forEach(b => b.classList.toggle('on', b.dataset.alang === aboutLang));
      $$('#shayariLangToggle button').forEach(b => b.classList.toggle('on', b.dataset.slang === aboutLang));
    }

    function renderChapters(preserveInView = false) {
      if (!chaptersBox) return;
      chaptersBox.setAttribute('lang', aboutLang);
      if (storyHeading) {
        storyHeading.textContent = aboutLang === 'hi'
          ? 'सात अध्याय — सच, तन्हाई और ख़ुद के दम पर वापसी'
          : 'Seven Chapters of Solitude, Survival & Clarity';
      }
      const wasVisible = preserveInView
        ? [...chaptersBox.querySelectorAll('.story-chapter.in-view')].map(el => el.dataset.chapter)
        : [];
      chaptersBox.innerHTML = ABOUT_CHAPTERS[aboutLang].map((ch, idx) => {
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

    function renderShayariLines(lang) {
      if (!shayariBody) return;
      shayariBody.setAttribute('lang', lang);
      shayariBody.classList.remove('has-focus');
      pinnedLineIdx = -1;
      shayariBody.innerHTML = SHAYARI_TEXT[lang]
        .map(line => `<p class="shayari-line" tabindex="0">${esc(line)}</p>`)
        .join('');
    }

    const LEGACY_COPY = {
      hi: {
        kicker: 'DIGITAL LEGACY · AFTERLIFE OF A MIND',
        title: 'जिस दिन मैं नहीं रहूँगा, ये दिमाग़ फिर भी साँस लेगा।',
        body: 'एक दिन ये जिस्म ख़ामोश हो जाएगा और उसी तारों की धूल में मिल जाएगा जहाँ से आया था — और ज़माना फिर भी वही पुराना शोर मचाता रहेगा। लेकिन ख़याल जिस्म के साथ नहीं मरते। मैंने ये Archive किसी temporary algorithm या social media की तालियों के लिए नहीं बनाया। यहाँ लिखा हर सवाल, हर निबंध और हर सच इस तरह महफ़ूज़ है कि मेरे जाने के कई दशक बाद भी, जब कोई अकेला दिमाग़ रात के सन्नाटे में ज़िंदगी, ब्रह्मांड और वजूद के मायने ढूँढेगा — तो उसे यहाँ मेरी आवाज़ और मेरा नज़रिया ज़िंदा मिलेगा।',
        seal: '“जिस्म फ़ानी है, सवाल अमर हैं।” — Aftab Khan'
      },
      en: {
        kicker: 'DIGITAL LEGACY · AFTERLIFE OF A MIND',
        title: 'Built to Outlive Its Creator.',
        body: 'One day this body will fall silent and return to the stardust it was borrowed from — while the crowd keeps chasing noise. Thoughts do not have to die with the brain that sparked them. This archive was never built for fleeting algorithms or applause. Every essay, scar, and question preserved here is an enduring vessel — so decades after I am gone, whenever a solitary mind searches for truth in the dark, a piece of my consciousness will still be awake here.',
        seal: '“Flesh fades. Questions remain.” — Aftab Khan'
      }
    };

    const legacyCard = $('#legacyCard');
    const legacyStage = $('#legacyStage');
    const legacyCanvas = $('#legacyCanvas');
    const legacyShockwave = $('#legacyShockwave');
    const legacyKicker = $('#legacyKicker');
    const legacyTitle = $('#legacyTitle');
    const legacyBody = $('#legacyBody');
    const legacySealText = $('#legacySealText');

    function renderLegacyCopy() {
      const c = LEGACY_COPY[aboutLang] || LEGACY_COPY.hi;
      if (legacyKicker) legacyKicker.textContent = c.kicker;
      if (legacyTitle) {
        legacyTitle.textContent = c.title;
        legacyTitle.setAttribute('lang', aboutLang);
      }
      if (legacyBody) {
        legacyBody.textContent = c.body;
        legacyBody.setAttribute('lang', aboutLang);
      }
      if (legacySealText) {
        legacySealText.textContent = c.seal;
        legacySealText.setAttribute('lang', aboutLang);
      }
    }

    function setAboutLanguage(nextLang, animateShayari = true) {
      if (nextLang !== 'hi' && nextLang !== 'en') return;
      if (nextLang === aboutLang) return;
      aboutLang = nextLang;
      try { localStorage.setItem('aftab_about_lang', aboutLang); } catch (_) {}
      syncAboutLangButtons();
      renderChapters(true);
      renderLegacyCopy();
      if (shayariBody && animateShayari) {
        shayariBody.classList.add('shayari-switching');
        setTimeout(() => {
          renderShayariLines(aboutLang);
          requestAnimationFrame(() => shayariBody.classList.remove('shayari-switching'));
        }, 210);
      } else {
        renderShayariLines(aboutLang);
      }
      if (aboutEl.classList.contains('on')) syncAboutView();
    }

    const aboutLangWrap = $('#aboutLangToggle');
    if (aboutLangWrap) {
      aboutLangWrap.onclick = e => {
        const btn = e.target.closest('button[data-alang]');
        if (btn) setAboutLanguage(btn.dataset.alang, true);
      };
    }

    const shayariLangWrap = $('#shayariLangToggle');
    if (shayariLangWrap) {
      shayariLangWrap.onclick = e => {
        const btn = e.target.closest('button[data-slang]');
        if (btn) setAboutLanguage(btn.dataset.slang, true);
      };
    }

    if (copyBtn) {
      copyBtn.onclick = async () => {
        const text = `${SHAYARI_TEXT[aboutLang].join('\n')}\n\n— Aftab Khan`;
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
          showToast('Shayari copied ✦');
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

    syncAboutLangButtons();
    renderChapters(false);
    renderLegacyCopy();
    renderShayariLines(aboutLang);

    let legacyRaf = 0;
    let legacyBoost = 0;
    const legacyCtx = legacyCanvas ? legacyCanvas.getContext('2d') : null;
    const soulParticles = [];
    let legacyW = 224;
    let legacyH = 244;

    function resizeLegacyCanvas() {
      if (!legacyCanvas || !legacyStage) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const rect = legacyStage.getBoundingClientRect();
      legacyW = Math.max(160, Math.round(rect.width || 224));
      legacyH = Math.max(180, Math.round(rect.height || 244));
      legacyCanvas.width = Math.round(legacyW * dpr);
      legacyCanvas.height = Math.round(legacyH * dpr);
      if (legacyCtx) legacyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnSoulMote(boosted = false) {
      const crownX = legacyW * 0.5 + (Math.random() - 0.5) * 26;
      const crownY = legacyH * 0.34 + (Math.random() - 0.5) * 10;
      const isCyan = Math.random() < 0.36;
      soulParticles.push({
        x: crownX,
        y: crownY,
        vx: (Math.random() - 0.5) * (boosted ? 0.9 : 0.42),
        vy: -(0.38 + Math.random() * (boosted ? 1.15 : 0.65)),
        r: (boosted ? 1.5 : 1.0) + Math.random() * 1.6,
        alpha: 0.72 + Math.random() * 0.25,
        life: 0,
        maxLife: (boosted ? 46 : 64) + Math.random() * 34,
        phase: Math.random() * Math.PI * 2,
        cyan: isCyan
      });
      if (soulParticles.length > 46) soulParticles.shift();
    }

    function stopLegacyCanvas() {
      if (legacyRaf) {
        cancelAnimationFrame(legacyRaf);
        legacyRaf = 0;
      }
    }

    function drawLegacyFrame(now) {
      if (!legacyCtx || !aboutEl.classList.contains('on') || document.hidden || reducedMotion) {
        legacyRaf = 0;
        return;
      }
      const t = now * 0.001;
      legacyBoost = Math.max(0, legacyBoost - 0.018);
      legacyCtx.clearRect(0, 0, legacyW, legacyH);

      // Translucent astral consciousness ribbons rising from skull crown
      const cx = legacyW * 0.5;
      const cy = legacyH * 0.35;
      const ribbonCount = 3;
      for (let i = 0; i < ribbonCount; i++) {
        const sway = Math.sin(t * (1.2 + i * 0.3) + i * 2.1) * (10 + i * 3);
        const topX = cx + sway + (i - 1) * 11;
        const topY = legacyH * (0.06 + i * 0.02);
        const grad = legacyCtx.createLinearGradient(cx, cy, topX, topY);
        if (i === 1) {
          grad.addColorStop(0, `rgba(158, 216, 255, ${0.22 + legacyBoost * 0.2})`);
          grad.addColorStop(0.55, `rgba(243, 199, 142, ${0.18 + legacyBoost * 0.16})`);
          grad.addColorStop(1, 'rgba(158, 216, 255, 0)');
        } else {
          grad.addColorStop(0, `rgba(243, 199, 142, ${0.26 + legacyBoost * 0.22})`);
          grad.addColorStop(0.55, `rgba(255, 240, 206, ${0.16 + legacyBoost * 0.14})`);
          grad.addColorStop(1, 'rgba(243, 199, 142, 0)');
        }
        legacyCtx.beginPath();
        legacyCtx.moveTo(cx + (i - 1) * 6, cy + 4);
        legacyCtx.bezierCurveTo(
          cx - sway * 0.8 + (i - 1) * 12,
          cy - legacyH * 0.11,
          topX + sway * 0.45,
          cy - legacyH * 0.22,
          topX,
          topY
        );
        legacyCtx.strokeStyle = grad;
        legacyCtx.lineWidth = (i === 0 ? 2.4 : 1.7) + legacyBoost * 1.1;
        legacyCtx.lineCap = 'round';
        legacyCtx.stroke();
      }

      if (Math.random() < (0.34 + legacyBoost * 0.45)) spawnSoulMote(legacyBoost > 0.25);

      for (let i = soulParticles.length - 1; i >= 0; i--) {
        const p = soulParticles[i];
        p.life++;
        if (p.life >= p.maxLife) {
          soulParticles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        p.x += p.vx + Math.sin(t * 2.4 + p.phase) * 0.25;
        p.y += p.vy;
        const a = p.alpha * (1 - progress) * Math.min(1, progress * 5);
        legacyCtx.beginPath();
        legacyCtx.arc(p.x, p.y, p.r * (1 - progress * 0.35), 0, Math.PI * 2);
        legacyCtx.fillStyle = p.cyan
          ? `rgba(170, 224, 255, ${a.toFixed(3)})`
          : `rgba(243, 199, 142, ${a.toFixed(3)})`;
        legacyCtx.fill();
      }

      legacyRaf = requestAnimationFrame(drawLegacyFrame);
    }

    function startLegacyCanvas() {
      if (!legacyCtx || reducedMotion || !aboutEl.classList.contains('on') || document.hidden) return;
      resizeLegacyCanvas();
      if (!legacyRaf) legacyRaf = requestAnimationFrame(drawLegacyFrame);
    }

    function triggerLegacyPulse(e) {
      if (legacyShockwave) {
        legacyShockwave.classList.remove('burst');
        void legacyShockwave.offsetWidth;
        legacyShockwave.classList.add('burst');
      }
      if (legacyCard) {
        legacyCard.classList.add('is-pulsing');
        setTimeout(() => legacyCard.classList.remove('is-pulsing'), 780);
      }
      legacyBoost = 1;
      for (let i = 0; i < 14; i++) spawnSoulMote(true);
      if (legacyStage) {
        const r = legacyStage.getBoundingClientRect();
        const cx = e && typeof e.clientX === 'number' ? e.clientX : r.left + r.width * 0.5;
        const cy = e && typeof e.clientY === 'number' ? e.clientY : r.top + r.height * 0.36;
        spawnSparks(cx, cy, 12);
      }
    }

    if (legacyStage) {
      legacyStage.addEventListener('click', triggerLegacyPulse);
      legacyStage.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerLegacyPulse();
        }
      });
      legacyStage.addEventListener('mouseenter', () => { legacyBoost = Math.max(legacyBoost, 0.72); });
    }

    if (legacyCard) {
      legacyCard.addEventListener('touchstart', () => {
        legacyCard.classList.add('is-touched');
        legacyBoost = Math.max(legacyBoost, 0.85);
      }, { passive: true });
      legacyCard.addEventListener('touchend', () => {
        setTimeout(() => legacyCard.classList.remove('is-touched'), 850);
      }, { passive: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLegacyCanvas();
      else if (aboutEl.classList.contains('on')) startLegacyCanvas();
    });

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
      if (!aboutEl.classList.contains('on')) {
        stopLegacyCanvas();
        return;
      }
      if (!railRaf) railRaf = requestAnimationFrame(updateStoryRail);
    }

    window.addEventListener('scroll', scheduleRailUpdate, { passive: true });
    window.addEventListener('resize', () => {
      scheduleRailUpdate();
      if (aboutEl.classList.contains('on')) resizeLegacyCanvas();
    }, { passive: true });

    syncAboutView = () => {
      requestAnimationFrame(() => {
        updateStoryRail();
        startLegacyCanvas();
        [...aboutEl.querySelectorAll('.story-chapter'), shayariCard].filter(Boolean).forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.92) el.classList.add('in-view');
        });
      });
    };
  }

  initAboutExperience();

  /* ===============================================================
     10. INITIAL RENDER & SUPABASE CLOUD HYDRATION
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

  syncLibLangButtons();
  syncGalLangButtons();
  renderHome();
  renderLibrary();
  renderBooks();
  selectEpisode(episodes[0], false);
  go(location.hash.slice(1) || 'home');

  window.addEventListener('load', () => {
    hydrateFromCloud();
    syncVisitorSession();
  });
})();
