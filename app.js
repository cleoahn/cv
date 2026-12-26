/* 안지희 · 인터랙티브 CV — 인터랙션
   1) 연도별 활동 타임라인 (연도 클릭 → 패널 갱신)
   2) 강의·AX 카테고리 필터
   3) 타이포 초상화 ↔ 사진 토글
   4) KR ↔ EN 언어 토글
*/
(function () {
  'use strict';

  var data = JSON.parse(document.getElementById('tl-data').textContent);
  /* 최신 연도부터 위로: 2026 → 2000 */
  var order = data.order.slice().reverse();

  var state = { lang: 'ko', filter: 'all', year: order[0], view: 'typo' };

  function byId(id) { return document.getElementById(id); }
  function t(pair) { return state.lang === 'ko' ? pair[0] : pair[1]; }
  function toArray(list) { return Array.prototype.slice.call(list); }
  function countLabel(n) { return state.lang === 'ko' ? n + '건' : n + ' items'; }

  var langBtn = byId('langBtn');
  var langLabel = byId('langLabel');
  var tlHead = byId('tlHead');
  var tlList = byId('tlList');
  var tlPanel = byId('tlPanel');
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
    renderHead();
    renderList();
    renderPanel();
    renderFilterCount();
    renderViewToggle();
  }

  langBtn.addEventListener('click', function () {
    state.lang = state.lang === 'ko' ? 'en' : 'ko';
    applyLang();
  });

  /* ── timeline ──────────────────────────────────────────── */
  function renderHead() {
    tlHead.innerHTML = '<span aria-hidden="true"></span>' + data.catOrder.map(function (c) {
      return '<span>' + t(data.cats[c]) + '</span>';
    }).join('');
  }

  function renderList() {
    var html = '';
    order.forEach(function (y) {
      var items = data.years[y] || [];
      var counts = {};
      items.forEach(function (it) { counts[it[0]] = (counts[it[0]] || 0) + 1; });
      var bars = data.catOrder.map(function (c) {
        var n = Math.min(counts[c] || 0, 4);
        return '<span class="tl-bar" data-n="' + n + '" style="--n:' + n + '"></span>';
      }).join('');
      var selected = (y === state.year);
      html += '<button type="button" class="tl-row" role="tab" id="tl-tab-' + y + '" data-year="' + y + '"' +
        ' aria-selected="' + (selected ? 'true' : 'false') + '" aria-controls="tlPanel"' +
        ' aria-label="' + y + ', ' + countLabel(items.length) + '"' +
        ' tabindex="' + (selected ? '0' : '-1') + '">' +
        '<span class="tl-year">' + y + '<span class="tl-total"> · ' + items.length + '</span></span>' +
        '<span class="tl-bars" aria-hidden="true">' + bars + '</span>' +
        '</button>';
    });
    tlList.innerHTML = html;
    tlList.setAttribute('aria-label', state.lang === 'ko' ? '연도 선택' : 'Select a year');
  }

  function renderPanel() {
    var y = state.year;
    var items = data.years[y] || [];
    var en = state.lang === 'en';
    var html = '<div class="tl-panel-head">' +
      '<p class="tl-panel-year">' + y + '</p>' +
      '<p class="tl-panel-count">' + countLabel(items.length) + '</p>' +
      '</div>';
    if (!items.length) {
      html += '<p class="tl-item-text">' + t(data.empty) + '</p>';
    } else {
      html += '<ul class="tl-items">';
      items.forEach(function (it) {
        html += '<li class="tl-item">' +
          '<span class="tag">' + t(data.cats[it[0]]) + '</span>' +
          '<p class="tl-item-text">' + (en ? it[2] : it[1]) + '</p>' +
          '</li>';
      });
      html += '</ul>';
    }
    tlPanel.innerHTML = html;
    tlPanel.setAttribute('aria-labelledby', 'tl-tab-' + y);
    tlPanel.setAttribute('aria-label', state.lang === 'ko' ? (y + '년 활동') : ('Activities in ' + y));
  }

  function selectYear(y, focus) {
    if (!data.years.hasOwnProperty(y)) return;
    state.year = y;
    toArray(tlList.querySelectorAll('.tl-row')).forEach(function (btn) {
      var sel = btn.getAttribute('data-year') === y;
      btn.setAttribute('aria-selected', sel ? 'true' : 'false');
      btn.tabIndex = sel ? 0 : -1;
      if (sel && focus) btn.focus();
    });
    renderPanel();
  }

  tlList.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.tl-row') : null;
    if (btn) selectYear(btn.getAttribute('data-year'), false);
  });

  tlList.addEventListener('keydown', function (e) {
    var btn = e.target.closest ? e.target.closest('.tl-row') : null;
    if (!btn) return;
    var idx = order.indexOf(btn.getAttribute('data-year'));
    var next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % order.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + order.length) % order.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = order.length - 1;
    if (next !== null) {
      e.preventDefault();
      selectYear(order[next], true);
    }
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
  var sectionIds = ['services', 'timeline', 'career', 'lectures', 'credentials', 'committees', 'content'];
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
