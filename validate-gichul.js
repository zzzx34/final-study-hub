/* 기출 문제지 데이터 검증: data/gichul-data.js + data/gichul-data2.js
   - 과목 수, 문항 수, 정답 개수/범위, 해설 개수, 페이지 이미지 존재 여부 */
const fs = require('fs');
const path = require('path');

global.window = {};
require('./data/gichul-data.js');
require('./data/gichul-data2.js');
const G = window.HUB_GICHUL;

let errs = [];
const err = (m) => errs.push(m);

const want = { korean: 24, math: 21, english: 24, history: 22, social: 22, science: 24, info: 26, hanmun: 25 };

if (!G) err('HUB_GICHUL 없음');
else {
  if (G.subjects.length !== 8) err(`과목 수 ${G.subjects.length} (8 기대)`);
  const ids = new Set();
  G.subjects.forEach((s) => {
    if (ids.has(s.id)) err(`${s.id}: 중복 과목`);
    ids.add(s.id);
    if (want[s.id] && want[s.id] !== s.count) err(`${s.id}: 문항 수 ${s.count} (${want[s.id]} 기대)`);
    if (!Array.isArray(s.ans) || s.ans.length !== s.count) err(`${s.id}: 정답 개수 ${s.ans && s.ans.length}`);
    (s.ans || []).forEach((a, i) => { if (!(a >= 1 && a <= 5)) err(`${s.id} ${i + 1}번: 정답 범위 ${a}`); });
    if (!Array.isArray(s.exp) || s.exp.length !== s.count) err(`${s.id}: 해설 개수 ${s.exp && s.exp.length}`);
    if (!s.pages || !s.pages.length) err(`${s.id}: 페이지 없음`);
    (s.pages || []).forEach((p) => {
      const f = path.join(__dirname, 'gichul', `${s.dir}-${p}.jpg`);
      if (!fs.existsSync(f)) err(`${s.id}: 이미지 없음 ${f}`);
    });
    (s.chk || []).forEach((n) => { if (!(n >= 1 && n <= s.count)) err(`${s.id}: chk 범위 ${n}`); });
  });
}

if (errs.length) {
  console.log('❌ 기출 데이터 오류 ' + errs.length + '건');
  errs.forEach((e) => console.log(' - ' + e));
  process.exit(1);
}
const total = G.subjects.reduce((a, s) => a + s.count, 0);
console.log(`✅ 기출 데이터 OK · ${G.subjects.length}과목 · ${total}문항 · 페이지 이미지 ${G.subjects.reduce((a, s) => a + s.pages.length, 0)}장`);
