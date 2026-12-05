/* 모의고사 정답 위치 균형 맞추기 · node tools_balance_mock.js
   - 회차마다 정답 번호가 5개씩 고르게 분포하도록 선지 순서만 바꾼다(내용은 그대로).
   - 실행하면 data/mock-*.js 를 같은 내용으로 다시 쓴다. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const window = {};
const ctx = vm.createContext({ window, console });
const files = ['mock-social-1', 'mock-social-2', 'mock-social-3', 'mock-social-4', 'mock-social-5',
  'mock-history-1', 'mock-history-2', 'mock-history-3', 'mock-history-4', 'mock-history-5',
  'mock-science-1', 'mock-science-2'];
for (const f of files) vm.runInContext(fs.readFileSync(path.join(__dirname, 'data', f + '.js'), 'utf8'), ctx);

const HEAD = {
  social: '통합사회2',
  history: '한국사2',
  science: '통합과학2'
};

function targetSeq(n) {
  const base = Math.floor(n / 5);
  let extra = n - base * 5;
  const seq = [];
  for (let i = 0; i < 5; i++) {
    const c = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    for (let k = 0; k < c; k++) seq.push(i);
  }
  // 회차 내에서 위치가 몰리지 않도록 섞는다
  for (let i = seq.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [seq[i], seq[j]] = [seq[j], seq[i]];
  }
  return seq;
}

function normalizePts(round) {
  const qs = (round.qs || []).filter((q) => Number.isFinite(q.pts));
  if (!qs.length) return;
  const sum = qs.reduce((a, q) => a + q.pts, 0);
  if (!sum) return;
  const k = 100 / sum;
  qs.forEach((q) => { q.pts = Math.round(q.pts * k * 10) / 10; });
  let rest = Math.round((100 - qs.reduce((a, q) => a + q.pts, 0)) * 10);
  let guard = 0;
  while (rest !== 0 && guard++ < 400) {
    let moved = false;
    for (const q of qs) {
      if (rest === 0) break;
      if (rest > 0 && q.pts < 5.4) { q.pts = Math.round((q.pts + 0.1) * 10) / 10; rest--; moved = true; }
      else if (rest < 0 && q.pts > 3.4) { q.pts = Math.round((q.pts - 0.1) * 10) / 10; rest++; moved = true; }
    }
    if (!moved) break;
  }
}

const COMBO = /[ㄱ-ㄹ]/;

/* <보기> 조합형 선지는 실제 시험지처럼 오름차순으로 정렬한다. */
function comboKey(o) {
  const marks = (String(o).match(/[ㄱ-ㄹ]/g) || []);
  return [marks.length, marks.join('')];
}
function comboOrders(q) {
  const correct = q.opts[q.ans];
  const byKey = (a, b) => {
    const ka = comboKey(a), kb = comboKey(b);
    return ka[1] < kb[1] ? -1 : ka[1] > kb[1] ? 1 : 0;
  };
  const singles = q.opts.filter((o) => comboKey(o)[0] === 1).sort(byKey);
  const multi = q.opts.filter((o) => comboKey(o)[0] > 1).sort(byKey);
  const a = singles.concat(multi);
  const b = multi.concat(singles);
  return [a, b].map((ord) => ({ ord, ans: ord.indexOf(correct) }));
}

function balance(round) {
  const qs = round.qs || [];
  const seq = targetSeq(qs.length);
  const counts = [0, 0, 0, 0, 0];
  qs.forEach((q, i) => {
    if (!Array.isArray(q.opts) || q.opts.length !== 5) return;
    if (!Number.isInteger(q.ans) || q.ans < 0 || q.ans >= 5) return;
    const nums = q.opts.map((o) => { const m = String(o).match(/(\d+(?:\.\d+)?)/); return m ? parseFloat(m[1]) : null; });
    const numeric = nums.every((n) => n !== null) && new Set(nums).size === 5;
    if (numeric) {
      const correct = q.opts[q.ans];
      const sorted = q.opts.slice().sort((a, b) => {
        const na = parseFloat(String(a).match(/(\d+(?:\.\d+)?)/)[1]);
        const nb = parseFloat(String(b).match(/(\d+(?:\.\d+)?)/)[1]);
        return na - nb;
      });
      q.opts = sorted;
      q.ans = sorted.indexOf(correct);
      counts[q.ans]++;
      return;
    }
    const isCombo = q.opts.every((o) => /^[ㄱ-ㄹ](, ?[ㄱ-ㄹ])*$/.test(String(o).trim()));
    if (isCombo) {
      const cands = comboOrders(q);
      cands.sort((x, y) => counts[x.ans] - counts[y.ans]);
      q.opts = cands[0].ord;
      q.ans = cands[0].ans;
      counts[q.ans]++;
      return;
    }
    const t = seq[i];
    const opts = q.opts.slice();
    const correct = opts.splice(q.ans, 1)[0];
    opts.splice(t, 0, correct);
    q.opts = opts;
    q.ans = t;
    counts[t]++;
  });
}

let changed = 0;
for (const sid of Object.keys(HEAD)) {
  const rounds = ((window.HUB_MOCK || {})[sid] || {}).rounds || [];
  rounds.forEach((r, idx) => {
    balance(r);
    normalizePts(r);
    const file = 'data/mock-' + sid + '-' + (r.no || idx + 1) + '.js';
    const body = '/* ' + HEAD[sid] + ' 예상 모의고사 ' + r.no + '회차 — 시험지 형식(자료·<보기>·조합형) */\n' +
      'window.HUB_MOCK = window.HUB_MOCK || {};\n' +
      'window.HUB_MOCK.' + sid + ' = window.HUB_MOCK.' + sid + ' || { rounds: [] };\n' +
      'window.HUB_MOCK.' + sid + '.rounds.push(' + JSON.stringify(r, null, 2) + ');\n';
    fs.writeFileSync(path.join(__dirname, file), body, 'utf8');
    changed++;
  });
}
console.log('rewritten rounds:', changed);
