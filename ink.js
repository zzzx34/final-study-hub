/* ✏️ 문제지 필기 — 모의고사·기출 문제지 위에 손글씨(Apple Pencil·손가락·마우스)
   - 시험지의 문항(.pq)·기출 쪽(.pg)마다 투명 캔버스를 얹고, 획은 문제지 폭/높이 기준
     정규화 좌표(1/1000)로 localStorage에 저장한다. 화면 크기·회전이 바뀌어도 그대로 따라간다.
   - 필기가 꺼져 있으면 캔버스는 pointer-events:none → 스크롤·답안 선택이 평소와 같다. */
(function () {
  'use strict';

  var PFX = 'fsh.ink.v2:';
  var MODE_KEY = 'fsh.ink.mode.v2';
  var TH = 1000;          // 정규화 좌표 분모
  var MAX_UNDO = 40;      // 문제(캔버스)당 되돌리기 횟수 (메모리만 사용)
  var MAX_AREA = 9e6;     // 캔버스 최대 픽셀 수 (긴 문제지에서도 안전하게)
  var PEN_W = 2.3;
  var HL_W = 17;

  var S = {
    mode: false,
    tool: 'pen',
    color: 'k',
    host: null,
    bar: null,
    panel: null,
    surfaces: [],
    lastSurf: null,
    live: null,
    lastPen: 0,
    penSeen: false,
    hintTimer: null
  };
  try { S.mode = localStorage.getItem(MODE_KEY) === '1'; } catch (e) {}

  /* ------------------------------ 색 ------------------------------ */
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function pal() {
    return isDark()
      ? { k: '#e9eefb', b: '#8ab4ff', r: '#ff9b9b', y: 'rgba(253,224,71,.34)' }
      : { k: '#111827', b: '#1d4ed8', r: '#dc2626', y: 'rgba(250,204,21,.42)' };
  }

  /* ---------------------------- 저장소 ---------------------------- */
  function keyOf(k) { return PFX + k; }
  function load(k) {
    var arr;
    try { arr = JSON.parse(localStorage.getItem(keyOf(k)) || '[]'); } catch (e) { arr = []; }
    if (!Array.isArray(arr)) return [];
    return arr.map(function (st) {
      if (!st || !Array.isArray(st.p) || st.p.length < 2) return null;
      var c = ['k', 'b', 'r', 'y'].indexOf(st.c) >= 0 ? st.c : 'k';
      var w = Number(st.w) > 0 ? Number(st.w) : PEN_W;
      var p = [];
      for (var i = 0; i < st.p.length; i++) {
        var v = Number(st.p[i]);
        p.push(isFinite(v) ? Math.max(0, Math.min(TH, Math.round(v))) : 0);
      }
      return { t: st.t === 'h' ? 'h' : 'p', c: c, w: w, p: p };
    }).filter(Boolean);
  }
  function save(s) {
    try {
      if (!s.strokes.length) localStorage.removeItem(keyOf(s.key));
      else localStorage.setItem(keyOf(s.key), JSON.stringify(s.strokes));
    } catch (e) {
      flash('저장 공간이 부족해 필기를 담지 못했어요');
    }
  }
  function trim(s) { if (s.undo.length > MAX_UNDO) s.undo.splice(0, s.undo.length - MAX_UNDO); }

  /* --------------------------- 그리기 --------------------------- */
  function applyStyle(c, st) {
    var P = pal();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = P[st.c] || P.k;
    c.fillStyle = c.strokeStyle;
    c.lineWidth = st.w;
    if (st.t === 'h') {
      c.globalAlpha = isDark() ? 0.55 : 0.5;
      c.globalCompositeOperation = isDark() ? 'source-over' : 'multiply';
    }
  }
  function drawStroke(c, st, w, h) {
    var p = st.p, n = p.length >> 1;
    if (!n) return;
    function X(i) { return p[i * 2] / TH * w; }
    function Y(i) { return p[i * 2 + 1] / TH * h; }
    c.save();
    applyStyle(c, st);
    if (n === 1) {
      c.beginPath();
      c.arc(X(0), Y(0), Math.max(1, st.w / 2.2), 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }
    c.beginPath();
    c.moveTo(X(0), Y(0));
    for (var i = 1; i < n - 1; i++) {
      c.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
    }
    c.lineTo(X(n - 1), Y(n - 1));
    c.stroke();
    c.restore();
  }
  function redraw(s) {
    if (!s || !s.ctx) return;
    var c = s.ctx;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, s.cv.width, s.cv.height);
    c.restore();
    c.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    for (var i = 0; i < s.strokes.length; i++) drawStroke(c, s.strokes[i], s.w, s.h);
  }

  /* --------------------------- 캔버스 --------------------------- */
  function size(s) {
    var el = s.el;
    if (!el || !el.isConnected) return;
    var r = el.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width));
    var h = Math.max(1, Math.round(r.height));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w * h > 400000) dpr = Math.min(dpr, 1.5); // 기출 스캔처럼 큰 캔버스는 메모리 절약
    if (w * h * dpr * dpr > MAX_AREA) dpr = Math.max(1, Math.sqrt(MAX_AREA / (w * h)));
    dpr = Math.round(dpr * 100) / 100;
    if (s.w === w && s.h === h && s.dpr === dpr) return;
    s.w = w; s.h = h; s.dpr = dpr;
    s.cv.width = Math.max(1, Math.round(w * dpr));
    s.cv.height = Math.max(1, Math.round(h * dpr));
    s.cv.style.width = w + 'px';
    s.cv.style.height = h + 'px';
    s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw(s);
  }

  function makeSurface(el, key) {
    var cv = document.createElement('canvas');
    cv.className = 'ink-canvas';
    cv.setAttribute('aria-hidden', 'true');
    el.classList.add('ink-host');
    el.appendChild(cv);
    var s = {
      el: el, key: key, cv: cv, ctx: cv.getContext('2d'),
      w: 0, h: 0, dpr: 1, strokes: load(key), undo: [], ro: null
    };
    size(s);
    bind(s);
    if (window.ResizeObserver) {
      s.ro = new ResizeObserver(function () { size(s); });
      s.ro.observe(el);
    }
    return s;
  }

  /* ------------------------ 포인터 처리 ------------------------ */
  function ptOf(s, e) {
    var r = s.cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function nx(s, x) { return Math.max(0, Math.min(TH, Math.round(x / s.w * TH))); }
  function ny(s, y) { return Math.max(0, Math.min(TH, Math.round(y / s.h * TH))); }

  function onDown(s, e) {
    if (!S.mode) return;
    if (S.live) return;
    if (e.pointerType === 'pen') { S.penSeen = true; S.lastPen = Date.now(); }
    if (e.pointerType === 'touch') {
      if (Date.now() - S.lastPen < 350) return;                 // 펜 직후 손바닥 무시
      if (S.penSeen && (e.width > 40 || e.height > 40)) return; // 연필 쓰는 중 큰 접촉(손바닥) 무시
    }
    if (e.button !== undefined && e.button > 0) return;
    if (e.preventDefault) e.preventDefault();
    try { s.cv.setPointerCapture(e.pointerId); } catch (err) {}
    var p = ptOf(s, e);
    S.lastSurf = s;
    if (S.tool === 'er') {
      S.live = { s: s, id: e.pointerId, pen: e.pointerType === 'pen', t0: Date.now(), tool: 'er',
        x0: p.x, y0: p.y, lx: p.x, ly: p.y, moved: 0, items: [] };
      eraseMove(S.live, p.x, p.y);
      return;
    }
    var st = {
      t: S.tool === 'hl' ? 'h' : 'p',
      c: S.tool === 'hl' ? 'y' : S.color,
      w: S.tool === 'hl' ? HL_W : PEN_W,
      p: [nx(s, p.x), ny(s, p.y)]
    };
    s.strokes.push(st);
    var c = s.ctx;
    c.save();
    applyStyle(c, st);
    c.beginPath();
    c.arc(p.x, p.y, Math.max(1, st.w / 2.2), 0, Math.PI * 2);
    c.fill();
    c.restore();
    S.live = { s: s, id: e.pointerId, pen: e.pointerType === 'pen', t0: Date.now(),
      tool: st.t, st: st, x0: p.x, y0: p.y, lx: p.x, ly: p.y, last: null, prev: null, moved: 0 };
  }

  function onMove(s, e) {
    var L = S.live;
    if (!L || L.s !== s || L.id !== e.pointerId) return;
    if (e.preventDefault) e.preventDefault();
    var list = (e.getCoalescedEvents && e.getCoalescedEvents()) || null;
    if (list && list.length) {
      for (var i = 0; i < list.length; i++) step(L, ptOf(s, list[i]));
    } else {
      step(L, ptOf(s, e));
    }
  }

  function step(L, p) {
    var s = L.s;
    L.moved += Math.abs(p.x - L.lx) + Math.abs(p.y - L.ly);
    L.lx = p.x; L.ly = p.y;
    if (L.tool === 'er') { eraseMove(L, p.x, p.y); return; }
    var bx = L.last ? L.last.x : L.x0, by = L.last ? L.last.y : L.y0;
    var dx = p.x - bx, dy = p.y - by;
    if (dx * dx + dy * dy < 1.1) return;
    L.st.p.push(nx(s, p.x), ny(s, p.y));
    var c = s.ctx;
    c.save();
    applyStyle(c, L.st);
    if (!L.last) {
      c.beginPath();
      c.moveTo(L.x0, L.y0);
      c.lineTo((L.x0 + p.x) / 2, (L.y0 + p.y) / 2);
      c.stroke();
      c.restore();
      L.last = { x: p.x, y: p.y };
      return;
    }
    var a = L.prev || { x: L.x0, y: L.y0 }, b = L.last;
    c.beginPath();
    c.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
    c.quadraticCurveTo(b.x, b.y, (b.x + p.x) / 2, (b.y + p.y) / 2);
    c.stroke();
    c.restore();
    L.prev = b;
    L.last = { x: p.x, y: p.y };
  }

  function onUp(s, e) {
    var L = S.live;
    if (!L || L.s !== s || L.id !== e.pointerId) return;
    S.live = null;
    try { s.cv.releasePointerCapture(e.pointerId); } catch (err) {}
    if (L.tool === 'er') {
      if (L.items.length) { s.undo.push({ k: 'e', items: L.items }); trim(s); save(s); }
      redraw(s);
      return;
    }
    var dotOnly = L.st.p.length <= 2 && L.moved < 9;
    if (dotOnly && passTap(s, L.x0, L.y0)) {
      var i = s.strokes.indexOf(L.st);
      if (i >= 0) s.strokes.splice(i, 1);
      redraw(s);
      save(s);
      return;
    }
    s.undo.push({ k: 'a', st: L.st });
    trim(s);
    redraw(s);
    save(s);
  }

  /* 짧게 톡 누른 곳 아래에 답안 버튼(①~⑤)이 있으면 그 탭을 그대로 전달한다. */
  function passTap(s, x, y) {
    if (!document.elementFromPoint) return false;
    var cv = s.cv;
    var r = cv.getBoundingClientRect();
    var prev = cv.style.pointerEvents;
    cv.style.pointerEvents = 'none';
    var el = document.elementFromPoint(r.left + x, r.top + y);
    cv.style.pointerEvents = prev;
    var hit = el && el.closest ? el.closest('[data-expick]') : null;
    if (!hit) return false;
    hit.click();
    return true;
  }

  /* --------------------------- 지우개 --------------------------- */
  function distSeg(x, y, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var len = dx * dx + dy * dy;
    var t = len ? ((x - x1) * dx + (y - y1) * dy) / len : 0;
    t = Math.max(0, Math.min(1, t));
    var px = x1 + t * dx, py = y1 + t * dy;
    return Math.hypot(x - px, y - py);
  }
  function nearStroke(st, x, y, rad, w, h) {
    var p = st.p, n = p.length >> 1, lim = rad + st.w / 2;
    if (!n) return false;
    function X(i) { return p[i * 2] / TH * w; }
    function Y(i) { return p[i * 2 + 1] / TH * h; }
    if (n === 1) return Math.hypot(X(0) - x, Y(0) - y) <= lim;
    for (var i = 0; i < n - 1; i++) {
      if (distSeg(x, y, X(i), Y(i), X(i + 1), Y(i + 1)) <= lim) return true;
    }
    return false;
  }
  function eraseMove(L, x, y) {
    var s = L.s, rad = L.pen ? 14 : 18, hit = [];
    for (var i = s.strokes.length - 1; i >= 0; i--) {
      if (nearStroke(s.strokes[i], x, y, rad, s.w, s.h)) {
        hit.push({ i: i, st: s.strokes[i] });
        s.strokes.splice(i, 1);
      }
    }
    if (hit.length) { L.items = L.items.concat(hit); redraw(s); }
    var c = s.ctx;
    c.save();
    c.beginPath();
    c.arc(x, y, rad, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(120,132,150,.8)';
    c.lineWidth = 1.2;
    c.setLineDash([3, 3]);
    c.stroke();
    c.restore();
  }

  /* --------------------------- 동작 --------------------------- */
  function undo() {
    var s = S.lastSurf;
    if (!s || !s.undo.length) { flash('되돌릴 필기가 없어요'); return; }
    var a = s.undo.pop();
    if (a.k === 'a') {
      var i = s.strokes.indexOf(a.st);
      if (i >= 0) s.strokes.splice(i, 1);
    } else if (a.k === 'e') {
      a.items.slice().sort(function (x, y) { return x.i - y.i; }).forEach(function (it) {
        s.strokes.splice(Math.min(it.i, s.strokes.length), 0, it.st);
      });
    } else if (a.k === 'c') {
      s.strokes = a.all.slice();
    }
    redraw(s);
    save(s);
  }
  function currentSurf() {
    if (!S.surfaces.length) return null;
    var vh = window.innerHeight || 800, mid = vh / 2;
    var best = null, bestScore = -1;
    S.surfaces.forEach(function (s) {
      var r = s.el.getBoundingClientRect();
      var vis = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (vis <= 0) return;
      var score = vis + ((r.top <= mid && r.bottom >= mid) ? vh : 0);
      if (score > bestScore) { bestScore = score; best = s; }
    });
    return best || S.surfaces[0];
  }
  function clearInk(all) {
    var list = all ? S.surfaces.slice() : [currentSurf()].filter(Boolean);
    var has = list.some(function (s) { return s.strokes.length; });
    if (!has) { flash('지울 필기가 없어요'); return; }
    var ok = window.confirm(all ? '이 문제지의 필기를 모두 지울까요?' : '화면에 보이는 문제의 필기를 지울까요?');
    if (!ok) return;
    list.forEach(function (s) {
      if (!s.strokes.length) return;
      s.undo.push({ k: 'c', all: s.strokes.slice() });
      trim(s);
      s.strokes = [];
      redraw(s);
      save(s);
    });
    flash('필기를 지웠어요');
  }

  /* ----------------------------- UI ----------------------------- */
  function flash(msg) {
    var hint = S.panel && S.panel.querySelector('[data-ink-hint]');
    if (!hint) return;
    hint.textContent = msg;
    clearTimeout(S.hintTimer);
    S.hintTimer = setTimeout(syncPanel, 1800);
  }
  function syncPanel() {
    if (!S.panel) return;
    var p = S.panel;
    p.querySelectorAll('[data-ink-tool]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.inkTool === S.tool);
    });
    p.querySelectorAll('[data-ink-color]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.inkColor === S.color);
    });
    p.classList.toggle('penonly', S.tool === 'pen');
    var hint = p.querySelector('[data-ink-hint]');
    if (hint && !S.hintTimer) {
      hint.textContent = S.tool === 'er' ? '문지르면 그 획이 지워져요'
        : S.tool === 'hl' ? '형광펜 · 겹쳐 칠해도 진해져요'
        : '짧게 톡 누르면 ①~⑤도 그대로 선택돼요';
    }
  }
  function onPanelClick(e) {
    var t = e.target.closest('[data-ink-tool]');
    if (t) { S.tool = t.dataset.inkTool; clearTimeout(S.hintTimer); S.hintTimer = null; syncPanel(); return; }
    var c = e.target.closest('[data-ink-color]');
    if (c) { S.color = c.dataset.inkColor; S.tool = 'pen'; clearTimeout(S.hintTimer); S.hintTimer = null; syncPanel(); return; }
    if (e.target.closest('[data-ink-undo]')) { undo(); return; }
    if (e.target.closest('[data-ink-clear]')) { clearInk(false); return; }
    if (e.target.closest('[data-ink-clearall]')) { clearInk(true); return; }
    if (e.target.closest('[data-ink-off]')) { setMode(false); return; }
  }
  function makePanel() {
    if (S.panel) return S.panel;
    var p = document.createElement('div');
    p.className = 'ink-tools';
    p.id = 'inkTools';
    p.innerHTML =
      '<div class="ink-card">' +
        '<div class="ink-h">' +
          '<b>✏️ 필기</b>' +
          '<span class="ink-hint" data-ink-hint>짧게 톡 누르면 ①~⑤도 그대로 선택돼요</span>' +
          '<button type="button" class="ink-done" data-ink-off>완료</button>' +
        '</div>' +
        '<div class="ink-row">' +
          '<button type="button" class="ink-tb on" data-ink-tool="pen"><i>✏️</i><span>펜</span></button>' +
          '<button type="button" class="ink-tb" data-ink-tool="hl"><i>🖍</i><span>형광</span></button>' +
          '<button type="button" class="ink-tb" data-ink-tool="er"><i>🧽</i><span>지우개</span></button>' +
          '<span class="ink-div"></span>' +
          '<button type="button" class="ink-sw sw-k on" data-ink-color="k" aria-label="검은색 펜"></button>' +
          '<button type="button" class="ink-sw sw-b" data-ink-color="b" aria-label="파란색 펜"></button>' +
          '<button type="button" class="ink-sw sw-r" data-ink-color="r" aria-label="빨간색 펜"></button>' +
          '<span class="ink-div"></span>' +
          '<button type="button" class="ink-tb" data-ink-undo><i>↩</i><span>되돌리기</span></button>' +
          '<button type="button" class="ink-tb" data-ink-clear><i>🗑</i><span>이 문제</span></button>' +
          '<button type="button" class="ink-tb" data-ink-clearall><i>🧹</i><span>전체</span></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(p);
    p.addEventListener('click', onPanelClick);
    S.panel = p;
    return p;
  }
  function toggleBtn() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ink-toggle';
    b.setAttribute('data-ink-toggle', '');
    b.setAttribute('aria-pressed', S.mode ? 'true' : 'false');
    b.innerHTML = '<i>✏️</i><span>필기</span>';
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setMode(!S.mode);
    });
    return b;
  }
  function mountBar(bar) {
    document.querySelectorAll('[data-ink-toggle]').forEach(function (b) { b.remove(); });
    if (!bar) return;
    bar.insertBefore(toggleBtn(), bar.firstChild);
  }
  function applyMode() {
    var on = !!S.mode && S.surfaces.length > 0;
    document.body.classList.toggle('ink-active', on);
    if (S.panel) S.panel.classList.toggle('on', on);
    document.querySelectorAll('[data-ink-toggle]').forEach(function (b) {
      b.classList.toggle('on', !!S.mode);
      b.setAttribute('aria-pressed', S.mode ? 'true' : 'false');
      var sp = b.querySelector('span');
      if (sp) sp.textContent = S.mode ? '필기 ON' : '필기';
    });
    if (on) syncPanel();
  }
  function setMode(v) {
    S.mode = !!v;
    try { localStorage.setItem(MODE_KEY, S.mode ? '1' : '0'); } catch (e) {}
    S.live = null;
    applyMode();
  }

  /* --------------------------- 공개 API --------------------------- */
  function attach(o) {
    detach();
    if (!o || !o.surfaces || !o.surfaces.length) return;
    S.host = o.host || 'exam';
    S.bar = o.bar || null;
    S.surfaces = [];
    o.surfaces.forEach(function (x) {
      if (!x || !x.el || !x.key) return;
      S.surfaces.push(makeSurface(x.el, x.key));
    });
    if (!S.surfaces.length) { S.bar = null; return; }
    S.lastSurf = S.surfaces[0];
    mountBar(S.bar);
    var p = makePanel();
    p.className = 'ink-tools' + (S.host === 'gch' ? ' gch' : '');
    applyMode();
  }
  function detach() {
    S.surfaces.forEach(function (s) {
      if (s.ro) { try { s.ro.disconnect(); } catch (e) {} }
      if (s.cv && s.cv.parentNode) s.cv.parentNode.removeChild(s.cv);
      if (s.el) s.el.classList.remove('ink-host');
    });
    S.surfaces = [];
    S.lastSurf = null;
    S.live = null;
    document.querySelectorAll('[data-ink-toggle]').forEach(function (b) { b.remove(); });
    S.bar = null;
    document.body.classList.remove('ink-active');
    if (S.panel) S.panel.classList.remove('on');
  }
  function refresh() { S.surfaces.forEach(size); }
  function bind(s) {
    s.cv.addEventListener('pointerdown', function (e) { onDown(s, e); }, { passive: false });
    s.cv.addEventListener('pointermove', function (e) { onMove(s, e); }, { passive: false });
    s.cv.addEventListener('pointerup', function (e) { onUp(s, e); }, { passive: false });
    s.cv.addEventListener('pointercancel', function (e) { onUp(s, e); }, { passive: false });
    s.cv.addEventListener('contextmenu', function (e) { if (S.mode) e.preventDefault(); });
  }

  /* 테마·회전·리사이즈 */
  if (window.MutationObserver) {
    new MutationObserver(function () { S.surfaces.forEach(redraw); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  window.addEventListener('orientationchange', function () { setTimeout(refresh, 250); });
  window.addEventListener('resize', function () { S.surfaces.forEach(size); });
  window.addEventListener('pagehide', function () { S.surfaces.forEach(function (s) { if (s.strokes.length) save(s); }); });

  window.HUB_INK = {
    attach: attach,
    detach: detach,
    refresh: refresh,
    setMode: setMode,
    isOn: function () { return !!S.mode; }
  };
})();
