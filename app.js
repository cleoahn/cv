/* 안지희 · 인터랙티브 CV — 인터랙션
   1) 강의·AX 카테고리 필터
   2) 타이포 초상화 ↔ 사진 토글
   3) KR ↔ EN 언어 토글
   4) 상단 내비게이션 scrollspy
*/
(function () {
  'use strict';

  var data = JSON.parse(document.getElementById('tl-data').textContent);

  var state = { lang: 'ko', filter: 'all', view: 'typo' };

  function byId(id) { return document.getElementById(id); }
  function t(pair) { return state.lang === 'ko' ? pair[0] : pair[1]; }
  function toArray(list) { return Array.prototype.slice.call(list); }

  var langBtn = byId('langBtn');
  var langLabel = byId('langLabel');
  var filterCount = byId('filterCount');
  var filterBtns = toArray(document.querySelectorAll('.filter'));
  var cards = toArray(document.querySelectorAll('#cardGrid .card'));
  var frame = byId('portraitFrame');
  var typoImg = byId('portraitTypo');
  var photoImg = byId('portraitPhoto');
  var viewToggle = byId('viewToggle');
  var viewToggleLabel = byId('viewToggleLabel');
  var i18nEls = toArray(document.querySelectorAll('[data-en]'));
  var altEls = toArray(document.querySelectorAll('[data-en-alt]'));
  var hrefEls = toArray(document.querySelectorAll('[data-en-href]'));

  /* 원문(KR) 기억 */
  i18nEls.forEach(function (el) { el.setAttribute('data-kr', el.innerHTML); });
  altEls.forEach(function (el) { el.setAttribute('data-kr-alt', el.getAttribute('alt') || ''); });
  hrefEls.forEach(function (el) { el.setAttribute('data-kr-href', el.getAttribute('href') || ''); });

  /* ── language ──────────────────────────────────────────── */
  function applyLang() {
    var en = state.lang === 'en';
    document.documentElement.lang = en ? 'en' : 'ko';
    i18nEls.forEach(function (el) {
      el.innerHTML = en ? el.getAttribute('data-en') : el.getAttribute('data-kr');
    });
    altEls.forEach(function (el) {
      el.setAttribute('alt', en ? el.getAttribute('data-en-alt') : el.getAttribute('data-kr-alt'));
    });
    hrefEls.forEach(function (el) {
      el.setAttribute('href', en ? el.getAttribute('data-en-href') : el.getAttribute('data-kr-href'));
    });
    document.title = en ? data.titles[1] : data.titles[0];
    langBtn.setAttribute('aria-pressed', en ? 'true' : 'false');
    langBtn.setAttribute('aria-label', en ? '한국어로 보기' : 'Switch to English');
    langLabel.textContent = en ? 'KR' : 'EN';
    renderFilterCount();
    renderViewToggle();
  }

  langBtn.addEventListener('click', function () {
    state.lang = state.lang === 'ko' ? 'en' : 'ko';
    applyLang();
  });

  /* ── filters ───────────────────────────────────────────── */
  function renderFilterCount(shown) {
    if (shown === undefined) {
      shown = cards.filter(function (c) { return !c.hidden; }).length;
    }
    filterCount.textContent = t(data.filterCount).replace('{n}', shown);
  }

  function applyFilter(f) {
    state.filter = f;
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-filter') === f ? 'true' : 'false');
    });
    var shown = 0;
    cards.forEach(function (c) {
      var show = (f === 'all') || (c.getAttribute('data-cat') === f);
      c.hidden = !show;
      if (show) shown += 1;
    });
    renderFilterCount(shown);
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });

  /* 상단 수치 → 해당 섹션 + 필터까지 연결 */
  toArray(document.querySelectorAll('.stat[data-filter]')).forEach(function (a) {
    a.addEventListener('click', function () {
      applyFilter(a.getAttribute('data-filter'));
    });
  });

  /* ── portrait view toggle ──────────────────────────────── */
  function renderViewToggle() {
    viewToggleLabel.textContent = state.view === 'photo' ? t(data.viewTypo) : t(data.viewPhoto);
  }

  viewToggle.addEventListener('click', function () {
    state.view = state.view === 'typo' ? 'photo' : 'typo';
    var photo = state.view === 'photo';
    frame.setAttribute('data-view', state.view);
    typoImg.hidden = photo;
    photoImg.hidden = !photo;
    viewToggle.setAttribute('aria-pressed', photo ? 'true' : 'false');
    renderViewToggle();
  });

  /* ── scrollspy ─────────────────────────────────────────── */
  var sectionIds = ['services', 'career', 'lectures', 'credentials', 'committees', 'content'];
  var navLinks = toArray(document.querySelectorAll('.nav-link'));
  if ('IntersectionObserver' in window) {
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
      var activeId = null;
      sectionIds.forEach(function (id) { if (!activeId && visible[id]) activeId = id; });
      var target = activeId === 'content' ? 'committees' : activeId; /* 활동·콘텐츠 하나의 탭으로 묶어 표시 */
      navLinks.forEach(function (a) {
        if (target && a.getAttribute('href') === '#' + target) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sectionIds.forEach(function (id) {
      var s = byId(id);
      if (s) io.observe(s);
    });
  }

  /* ── boot ──────────────────────────────────────────────── */
  applyLang();
})();
