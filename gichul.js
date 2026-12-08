/* 2025년 2학기 2차 기출 — 실제 문제지로 풀기 (OMR 채점 + 정답·해설)
   기존 앱 라우팅과 충돌하지 않도록 전체 화면 오버레이로 동작한다. */
(function () {
  'use strict';
  const G = window.HUB_GICHUL;
  if (!G) return;
  const KEY = 'finalStudyHub.gichul.v1';
  const MARKS = ['①', '②', '③', '④', '⑤'];
  let store = load();
  let cur = null;      // {sid, view:'list'|'exam'|'result'}
  let answers = {};    // {qno: idx}

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function subject(sid) { return G.subjects.filter((s) => s.id === sid)[0]; }
  function rec(sid) { return store[sid] || (store[sid] = { ans: {}, best: null }); }

  /* ---------- CSS ---------- */
  const CSS = `
  #gchApp{position:fixed;inset:0;z-index:9000;background:var(--bg,#f2f2f7);display:none;flex-direction:column}
  #gchApp.on{display:flex}
  #gchApp *{box-sizing:border-box}
  .gch-top{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--card,#fff);border-bottom:1px solid rgba(0,0,0,.08);flex:none}
  .gch-top h2{font-size:15px;font-weight:900;margin:0;flex:1;letter-spacing:-.02em}
  .gch-top .sub{font-size:11px;font-weight:700;opacity:.6;display:block;margin-top:2px}
  .gch-x{border:0;background:rgba(0,0,0,.05);border-radius:10px;width:34px;height:34px;font-size:16px;font-weight:900;cursor:pointer}
  .gch-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 12px 120px;width:100%;max-width:880px;margin:0 auto}
  .gch-hint{font-size:11.5px;line-height:1.55;opacity:.75;margin:0 2px 10px}
  .gch-card{background:var(--card,#fff);border-radius:16px;padding:14px;margin-bottom:10px;box-shadow:0 1px 2px rgba(0,0,0,.05);cursor:pointer;border:1px solid rgba(0,0,0,.04)}
  .gch-card .row1{display:flex;align-items:center;gap:10px}
  .gch-card .em{font-size:22px}
  .gch-card .nm{font-weight:900;font-size:15px;letter-spacing:-.02em}
  .gch-card .nt{font-size:11px;opacity:.6;font-weight:700;margin-top:2px}
  .gch-card .go{margin-left:auto;font-size:12px;font-weight:900;color:#2f6fed}
  .gch-paper{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08)}
  .gch-paper img{display:block;width:100%;height:auto}
  .gch-paper .pg{position:relative}
  .gch-paper .pg+.pg{border-top:1px dashed rgba(0,0,0,.12)}
  .gch-paper .pgno{position:absolute;right:8px;top:6px;font-size:10px;font-weight:900;color:#fff;background:rgba(0,0,0,.45);border-radius:8px;padding:2px 6px}
  .gch-bar{position:fixed;left:0;right:0;bottom:0;z-index:9010;background:var(--card,#fff);border-top:1px solid rgba(0,0,0,.1);padding:10px 12px calc(10px + env(safe-area-inset-bottom));display:none;gap:8px;align-items:center}
  .gch-bar.on{display:flex}
  .gch-omrbtn{border:0;background:rgba(0,0,0,.06);border-radius:12px;padding:9px 12px;font-weight:900;font-size:12px;cursor:pointer}
  .gch-prog{flex:1;height:8px;border-radius:6px;background:rgba(0,0,0,.08);overflow:hidden}
  .gch-prog i{display:block;height:100%;background:#2f6fed;width:0;transition:width .2s}
  .gch-grade{border:0;background:#2f6fed;color:#fff;border-radius:12px;padding:10px 14px;font-weight:900;font-size:13px;cursor:pointer}
  .gch-sheet{position:fixed;left:0;right:0;bottom:0;z-index:9020;background:var(--card,#fff);border-radius:18px 18px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.18);padding:12px 12px calc(12px + env(safe-area-inset-bottom));max-height:70vh;overflow:auto;display:none}
  .gch-sheet.on{display:block}
  .gch-sheet h3{margin:0 0 8px;font-size:13px;font-weight:900;display:flex;align-items:center}
  .gch-sheet h3 button{margin-left:auto;border:0;background:rgba(0,0,0,.06);border-radius:8px;padding:4px 8px;font-size:11px;font-weight:900}
  .gch-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
  .gch-item{display:flex;align-items:center;gap:4px;padding:5px 6px;border-radius:10px;background:rgba(0,0,0,.03)}
  .gch-item b{font-size:11px;width:20px;text-align:right;opacity:.7}
  .gch-item button{border:0;background:transparent;font-size:14px;padding:2px 3px;border-radius:8px;cursor:pointer;color:#888}
  .gch-item button.on{background:#2f6fed;color:#fff;font-weight:900}
  .gch-score{background:linear-gradient(135deg,#2f6fed,#5b8cff);color:#fff;border-radius:18px;padding:18px;text-align:center;margin-bottom:12px}
  .gch-score b{font-size:38px;font-weight:900;letter-spacing:-.03em}
  .gch-score span{font-size:14px;font-weight:800;opacity:.9}
  .gch-score .sm{font-size:12px;opacity:.9;margin-top:4px}
  .gch-wrong{background:var(--card,#fff);border-radius:14px;padding:12px;margin-bottom:8px;border-left:4px solid #ff6b6b}
  .gch-wrong .hd{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:900;margin-bottom:4px}
  .gch-wrong .ans{font-size:12px;font-weight:900;margin:4px 0}
  .gch-wrong .ans .ok{color:#2f6fed}
  .gch-wrong .ex{font-size:12px;line-height:1.6;opacity:.85}
  .gch-wrong .chk{display:inline-block;font-size:10px;font-weight:900;color:#b06a00;background:#fff3d6;border-radius:6px;padding:2px 6px;margin-left:6px}
  .gch-wrong .jumpp{display:inline-block;margin-top:8px;font-size:11px;font-weight:900;color:#2f6fed;border:1px solid #dbe6ff;border-radius:8px;padding:4px 8px;background:#f5f8ff;cursor:pointer}
  .gch-btns{display:flex;gap:8px;margin-top:12px}
  .gch-btn{flex:1;border:0;border-radius:12px;padding:12px;font-weight:900;font-size:13px;cursor:pointer;background:rgba(0,0,0,.06)}
  .gch-btn.p{background:#2f6fed;color:#fff}
  .gch-note{font-size:11px;line-height:1.6;opacity:.7;margin-top:10px}
  `;
  function injectCSS() {
    if (document.getElementById('gchStyle')) return;
    const st = document.createElement('style');
    st.id = 'gchStyle'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- shell ---------- */
  function shell() {
    let el = document.getElementById('gchApp');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'gchApp';
    el.innerHTML = `
      <div class="gch-top">
        <div style="flex:1">
          <h2 id="gchTitle">2025년 2학기 2차 기출</h2>
          <span class="sub" id="gchSub">실제 문제지 그대로 풀고 OMR로 채점</span>
        </div>
        <button type="button" class="gch-x" id="gchClose" aria-label="닫기">✕</button>
      </div>
      <div class="gch-body" id="gchBody"></div>
      <div class="gch-bar" id="gchBar">
        <button type="button" class="gch-omrbtn" id="gchOmr">답안 <span id="gchCnt">0/0</span></button>
        <div class="gch-prog"><i id="gchProg"></i></div>
        <button type="button" class="gch-grade" id="gchGrade">채점하기</button>
      </div>
      <div class="gch-sheet" id="gchSheet"></div>`;
    document.body.appendChild(el);
    el.querySelector('#gchClose').onclick = close;
    el.querySelector('#gchOmr').onclick = toggleSheet;
    el.querySelector('#gchGrade').onclick = doGrade;
    return el;
  }

  function open(sid) {
    injectCSS();
    const el = shell();
    el.classList.add('on');
    document.body.style.overflow = 'hidden';
    if (sid) startExam(sid); else renderList();
  }
  function close() {
    const el = document.getElementById('gchApp');
    if (el) el.classList.remove('on');
    document.body.style.overflow = '';
    const bar = document.getElementById('gchBar');
    if (bar) bar.classList.remove('on');
    const sheet = document.getElementById('gchSheet');
    if (sheet) sheet.classList.remove('on');
    if (window.HUB_INK) window.HUB_INK.detach();
  }
  window.openGichul = open;

  function title(t, s) {
    document.getElementById('gchTitle').textContent = t;
    document.getElementById('gchSub').textContent = s || '';
  }

  /* ---------- list ---------- */
  function renderList() {
    cur = { view: 'list' };
    if (window.HUB_INK) window.HUB_INK.detach();
    title('2025년 2학기 2차 기출', '실제 문제지 그대로 풀고 OMR로 채점');
    document.getElementById('gchBar').classList.remove('on');
    const body = document.getElementById('gchBody');
    body.scrollTop = 0;
    body.innerHTML = `
      <p class="gch-hint">실제 시험지 페이지를 그대로 넘겨 보며 풀고, 아래 <b>답안</b>에서 ①~⑤를 눌러 표시한 뒤 <b>채점하기</b>를 누르면 문항별 정답과 해설을 바로 확인할 수 있어요.</p>
      ${G.subjects.map((s) => {
        const r = store[s.id];
        const done = r ? Object.keys(r.ans || {}).length : 0;
        const best = r && r.best ? r.best : null;
        return `<div class="gch-card" data-sid="${s.id}">
          <div class="row1">
            <span class="em">${s.emoji}</span>
            <div>
              <div class="nm">${esc(s.name)}</div>
              <div class="nt">${esc(s.note)} · ${s.pages.length}쪽</div>
            </div>
            <span class="go">${best ? best.score + '점' : '풀기 ›'}</span>
          </div>
          ${done ? `<div class="nt" style="margin-top:8px;opacity:.75">작성 ${done}/${s.count}문항${best ? ` · 최고 ${best.correct}/${s.count}` : ''}</div>` : ''}
        </div>`;
      }).join('')}
      <p class="gch-note">※ 정답·해설은 자체 제작한 것이며, 원본 스캔 상태로 판독이 어려운 일부 문항에는 <b>확인</b> 표시를 달았습니다.</p>`;
    body.querySelectorAll('[data-sid]').forEach((c) => {
      c.onclick = () => startExam(c.dataset.sid);
    });
  }

  /* ---------- exam ---------- */
  function startExam(sid) {
    const s = subject(sid);
    cur = { sid, view: 'exam' };
    answers = Object.assign({}, (rec(sid).ans || {}));
    title(s.name, `${s.note} · ${s.pages.length}쪽`);
    const body = document.getElementById('gchBody');
    body.scrollTop = 0;
    body.innerHTML = `
      <div class="gch-paper">
        ${s.pages.map((p, i) => `<div class="pg" id="gchp${i}"><span class="pgno">${i + 1}/${s.pages.length}</span><img loading="lazy" src="gichul/${s.dir}-${p}.jpg?v=20261211e" alt="${esc(s.name)} ${i + 1}쪽"></div>`).join('')}
      </div>
      <div class="gch-btns">
        <button type="button" class="gch-btn" id="gchToList">과목 목록</button>
        <button type="button" class="gch-btn p" id="gchToGrade">채점하기</button>
      </div>
      <p class="gch-note">답은 아래 <b>답안</b> 버튼을 눌러 문항 번호별로 표시하세요. 채점 후에는 틀린 문항의 해설과 해당 문제 쪽으로 바로 이동할 수 있습니다.</p>`;
    document.getElementById('gchBar').classList.add('on');
    document.getElementById('gchToList').onclick = renderList;
    document.getElementById('gchToGrade').onclick = doGrade;
    /* ✏️ 문제지 쪽마다 손글씨 캔버스 */
    if (window.HUB_INK) {
      window.HUB_INK.attach({
        host: 'gch',
        bar: document.getElementById('gchBar'),
        surfaces: Array.prototype.map.call(body.querySelectorAll('.gch-paper .pg'), (el, i) => ({ el, key: 'gichul:' + sid + ':p' + i }))
      });
    }
    syncBar();
  }

  function syncBar() {
    const s = subject(cur.sid);
    const n = Object.keys(answers).length;
    const c = document.getElementById('gchCnt');
    if (c) c.textContent = n + '/' + s.count;
    const p = document.getElementById('gchProg');
    if (p) p.style.width = (n / s.count * 100).toFixed(1) + '%';
  }

  function toggleSheet() {
    const sh = document.getElementById('gchSheet');
    if (sh.classList.contains('on')) { sh.classList.remove('on'); return; }
    const s = subject(cur.sid);
    let h = '<h3>답안 <button type="button" id="gchSheetX">닫기</button></h3><div class="gch-grid">';
    for (let i = 1; i <= s.count; i++) {
      h += `<div class="gch-item"><b>${i}</b>${MARKS.map((m, mi) => `<button type="button" data-q="${i}" data-o="${mi}" class="${answers[i] === mi ? 'on' : ''}">${m}</button>`).join('')}</div>`;
    }
    h += '</div>';
    sh.innerHTML = h;
    sh.classList.add('on');
    sh.querySelector('#gchSheetX').onclick = () => sh.classList.remove('on');
    sh.querySelectorAll('[data-q]').forEach((b) => {
      b.onclick = () => {
        const q = +b.dataset.q, o = +b.dataset.o;
        if (answers[q] === o) delete answers[q]; else answers[q] = o;
        const item = b.closest('.gch-item');
        item.querySelectorAll('button').forEach((x) => x.classList.toggle('on', +x.dataset.o === answers[q]));
        syncBar();
      };
    });
  }

  /* ---------- grade ---------- */
  function doGrade() {
    const s = subject(cur.sid);
    const n = Object.keys(answers).length;
    if (n < s.count && !confirm((s.count - n) + '문항이 비어 있어요. 그래도 채점할까요?')) return;
    let correct = 0;
    const wrong = [];
    for (let i = 1; i <= s.count; i++) {
      if (answers[i] === s.ans[i - 1] - 1) correct++;
      else wrong.push({ no: i, mine: answers[i], key: s.ans[i - 1] });
    }
    const score = Math.round((correct / s.count) * 100);
    const r = rec(cur.sid);
    r.ans = Object.assign({}, answers);
    if (!r.best || score > r.best.score) r.best = { score, correct, total: s.count, at: Date.now() };
    save();
    renderResult(s, correct, score, wrong);
  }

  function renderResult(s, correct, score, wrong) {
    cur = { sid: s.id, view: 'result' };
    if (window.HUB_INK) window.HUB_INK.detach();
    document.getElementById('gchSheet').classList.remove('on');
    document.getElementById('gchBar').classList.remove('on');
    title(s.name + ' 채점 결과', `${correct}/${s.count}문항 정답`);
    const body = document.getElementById('gchBody');
    body.scrollTop = 0;
    const msg = score >= 90 ? '이 정도면 실전에서 안정권이에요.' : score >= 70 ? '틀린 문항 해설만 챙기면 1등급권입니다.' : score >= 50 ? '틀린 문항의 개념을 문제지에서 다시 확인하세요.' : '해설을 보며 문제지부터 다시 풀어 보세요.';
    body.innerHTML = `
      <div class="gch-score">
        <div><b>${score}</b><span>점</span></div>
        <div class="sm">${correct} / ${s.count}문항 정답 · ${msg}</div>
      </div>
      <div style="font-size:13px;font-weight:900;margin:4px 2px 8px">틀린 문항 ${wrong.length}</div>
      ${wrong.length ? wrong.map((w) => `<div class="gch-wrong">
        <div class="hd">${w.no}번 ${s.chk && s.chk.indexOf(w.no) >= 0 ? '<span class="chk">정답 확인 권장</span>' : ''}</div>
        <div class="ans">내 답 ${w.mine === undefined ? '—' : MARKS[w.mine]} <span class="ok">정답 ${MARKS[w.key - 1]}</span></div>
        <div class="ex">${esc((s.exp && s.exp[w.no - 1]) || '')}</div>
        <span class="jumpp" data-pg="${pageOf(s, w.no)}">문제지에서 보기</span>
      </div>`).join('') : '<div class="gch-card" style="cursor:default">전부 맞았어요 🎉</div>'}
      <div class="gch-btns">
        <button type="button" class="gch-btn" id="gchRetry">다시 풀기</button>
        <button type="button" class="gch-btn p" id="gchList2">과목 목록</button>
      </div>
      <p class="gch-note">정답·해설은 자체 제작한 것입니다. 원본 스캔 판독이 어려운 문항은 ‘정답 확인 권장’으로 표시했습니다.</p>`;
    document.getElementById('gchRetry').onclick = () => { answers = {}; startExam(s.id); };
    document.getElementById('gchList2').onclick = renderList;
    body.querySelectorAll('.jumpp').forEach((b) => {
      b.onclick = () => {
        const pg = +b.dataset.pg;
        startExam(s.id);
        setTimeout(() => {
          const el = document.getElementById('gchp' + pg);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      };
    });
  }

  /* 문항 → 문제지 쪽수(대략): 과목별 문항 구간을 균등 배분 */
  function pageOf(s, no) {
    const per = Math.ceil(s.count / s.pages.length);
    return Math.min(s.pages.length - 1, Math.floor((no - 1) / per));
  }

  /* 홈 카드 */
  function mountHomeCard() {
    const home = document.getElementById('view-home');
    if (!home || document.getElementById('gchHomeCard')) return;
    const anchor = home.querySelector('.section-title') || home.querySelector('.subject-grid');
    const wrap = document.createElement('div');
    wrap.id = 'gchHomeCard';
    wrap.innerHTML = `<div class="section-title"><h2>기출 문제지</h2><span>8과목 · 실제 시험지</span></div>
      <button type="button" class="btn btn-primary" style="width:100%;text-align:left;padding:14px 16px;font-weight:900" id="gchOpenBtn">
        📄 2025년 2학기 2차 기출 그대로 풀기 <span style="opacity:.8;font-weight:700">›</span>
      </button>`;
    if (anchor && anchor.parentNode === home) home.insertBefore(wrap, anchor);
    else home.appendChild(wrap);
    wrap.querySelector('#gchOpenBtn').onclick = () => open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountHomeCard);
  else mountHomeCard();
})();
