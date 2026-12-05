/* ==========================================================================
   통합사회2 도해·도표 자료 (지도는 data/maps.js)
   - 인구 피라미드 5유형, 생애주기 소득·소비 곡선, 인구 전환 5단계,
     비교우위 기회비용 표(배움노트 p.35) 등 시험에 그대로 나오는 그림
   ========================================================================== */
(function () {
  'use strict';
  window.HUB_FIG = window.HUB_FIG || {};

  /* ---------- 인구 피라미드 5유형 ---------- */
  const PYRAMIDS = [
    { k: '피라미드형', sub: '인구 증가형', d: '개발도상국 · 출생률 높음', f: (t) => 1.0 - 0.82 * t },
    { k: '종형', sub: '인구 정체형', d: '선진국 · 출생률=사망률', f: (t) => 0.92 - 0.30 * t - 0.12 * Math.max(0, t - .55) },
    { k: '방추형', sub: '인구 감소형', d: '저출산 · 유소년 감소', f: (t) => 0.58 + 1.05 * t - 1.02 * t * t },
    { k: '표주박형', sub: '도시형', d: '청장년 유입 · 중간 볼록', f: (t) => 0.52 + 1.5 * t - 1.55 * t * t },
    { k: '별형', sub: '농촌형', d: '청장년 유출 · 중간 오목', f: (t) => 0.95 - 0.55 * Math.sin(Math.PI * t) * (t > .15 && t < .85 ? 1 : .3) }
  ];

  function pyramidSVG(p, i) {
    const W = 108, H = 116, cx = W / 2, top = 12, bot = H - 16, n = 9;
    const rows = [];
    for (let r = 0; r < n; r++) {
      const t = r / (n - 1);
      const w = Math.max(.12, p.f(t)) * (W / 2 - 8);
      const y = top + t * (bot - top);
      rows.push({ w, y });
    }
    const left = rows.map((r) => `${(cx - r.w).toFixed(1)},${r.y.toFixed(1)}`);
    const right = rows.slice().reverse().map((r) => `${(cx + r.w).toFixed(1)},${r.y.toFixed(1)}`);
    const poly = `<polygon points="${left.concat(right).join(' ')}" fill="var(--py-fill)" stroke="var(--py-line)" stroke-width="1"/>`;
    return `<figure class="pyr">
      <svg viewBox="0 0 ${W} ${H}" aria-label="${p.k}"><line x1="${cx}" y1="${top - 3}" x2="${cx}" y2="${bot + 3}" stroke="var(--py-axis)" stroke-width=".7" stroke-dasharray="2 2"/>${poly}
      <text x="2" y="${H - 2}" class="py-t">0세</text><text x="${W - 2}" y="${H - 2}" class="py-t" text-anchor="end">고령</text></svg>
      <figcaption><b>${i + 1}. ${p.k}</b><span>${p.sub}</span><i>${p.d}</i></figcaption>
    </figure>`;
  }

  window.HUB_FIG['pyramid5'] = {
    t: '인구 피라미드 5가지 유형',
    tag: '도표',
    html: `<div class="pyr-grid">${PYRAMIDS.map(pyramidSVG).join('')}</div>
      <div class="vis-note">피라미드형(증가형) → 종형(정체형) → 방추형(감소형)은 <b>시간에 따른 변화</b>, 표주박형(도시형)·별형(농촌형)은 <b>인구 이동</b>이 만든 모양이다. 표주박형은 청장년이 몰린 도시, 별형은 청장년이 빠져나간 농촌이다.</div>`
  };

  /* ---------- 생애주기 소득·소비 곡선 ---------- */
  (function () {
    const W = 420, H = 190, L = 34, R = 12, T = 16, B = 30;
    const pts = [
      { age: 15, inc: 8, con: 22 }, { age: 20, inc: 18, con: 34 }, { age: 25, inc: 42, con: 44 },
      { age: 30, inc: 62, con: 48 }, { age: 40, inc: 80, con: 55 }, { age: 50, inc: 82, con: 60 },
      { age: 60, inc: 55, con: 62 }, { age: 70, inc: 26, con: 58 }, { age: 80, inc: 12, con: 50 }
    ];
    const x = (a) => L + (a - 15) / 70 * (W - L - R);
    const y = (v) => H - B - (v / 90) * (H - T - B);
    const path = (key) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.age).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
    const area = (a, b) => {
      // 음영: 15~25 적자, 25~60 흑자, 60~85 적자
      return '';
    };
    window.HUB_FIG['lifecycle'] = {
      t: '생애주기 소득·소비 곡선',
      tag: '그래프',
      html: `<svg class="lc-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="생애주기 소득과 소비">
        <rect x="${x(15)}" y="${T}" width="${x(25) - x(15)}" height="${H - T - B}" fill="var(--lc-def)"/>
        <rect x="${x(60)}" y="${T}" width="${x(85) - x(60)}" height="${H - T - B}" fill="var(--lc-def)"/>
        <line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" stroke="var(--grid)" stroke-width="1"/>
        ${[0, 30, 60, 90].map((v) => `<line x1="${L}" y1="${y(v)}" x2="${W - R}" y2="${y(v)}" stroke="var(--grid)" stroke-width=".6" stroke-dasharray="2 3"/><text x="${L - 4}" y="${y(v) + 3}" class="lc-t" text-anchor="end">${v}</text>`).join('')}
        <path d="${path('inc')}" fill="none" stroke="var(--lc-inc)" stroke-width="2.4"/>
        <path d="${path('con')}" fill="none" stroke="var(--lc-con)" stroke-width="2.4" stroke-dasharray="5 3"/>
        ${[15, 25, 40, 55, 70, 80].map((a) => `<text x="${x(a)}" y="${H - 12}" class="lc-t" text-anchor="middle">${a}</text>`).join('')}
        <text x="${W - R}" y="${H - 2}" class="lc-t" text-anchor="end">나이</text>
        <text x="${x(19)}" y="${y(30)}" class="lc-l">적자</text>
        <text x="${x(38)}" y="${y(84)}" class="lc-l">흑자(저축)</text>
        <text x="${x(64)}" y="${y(70)}" class="lc-l">적자</text>
      </svg>
      <div class="lc-legend"><span class="i-inc">소득</span><span class="i-con">소비</span><span class="i-def">저축이 음수인 구간</span></div>
      <div class="vis-note">청년기에는 소득보다 소비가 많아 <b>저축이 음수</b>, 중장년기에는 소득이 더 많아 <b>흑자</b>, 노년기에는 은퇴로 다시 <b>적자</b>가 된다. 금융 설계는 전 생애의 소득을 기준으로 필요한 목돈의 규모와 시기를 정한다.</div>`
    };
  })();

  /* ---------- 인구 전환 5단계 ---------- */
  (function () {
    const W = 430, H = 190, L = 34, R = 14, T = 14, B = 34;
    const x = (i) => L + (i / 5) * (W - L - R - 10) + 10;
    const y = (v) => H - B - (v / 50) * (H - T - B);
    const birth = [46, 45, 30, 18, 8];
    const death = [42, 24, 14, 10, 11];
    const line = (arr, c, dash) => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    window.HUB_FIG['poptrans5'] = {
      t: '인구 전환 모형 5단계',
      tag: '그래프',
      html: `<svg class="pt-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="인구 전환 5단계">
        ${[0, 10, 20, 30, 40, 50].map((v) => `<line x1="${L}" y1="${y(v)}" x2="${W - R}" y2="${y(v)}" stroke="var(--grid)" stroke-width=".6" stroke-dasharray="2 3"/><text x="${L - 4}" y="${y(v) + 3}" class="lc-t" text-anchor="end">${v}</text>`).join('')}
        ${[0, 1, 2, 3, 4].map((i) => `<line x1="${x(i) - 20}" y1="${T}" x2="${x(i) - 20}" y2="${H - B}" stroke="var(--grid)" stroke-width=".6"/><text x="${x(i) - 12}" y="${H - 14}" class="lc-t">${i + 1}단계</text>`).join('')}
        <path d="${line(birth)}" fill="none" stroke="var(--lc-inc)" stroke-width="2.4"/>
        <path d="${line(death)}" fill="none" stroke="var(--lc-con)" stroke-width="2.4" stroke-dasharray="5 3"/>
        <text x="${x(1) - 6}" y="${y(48)}" class="lc-l">출생률</text>
        <text x="${x(2) + 4}" y="${y(21)}" class="lc-l">사망률</text>
        <text x="${x(1) - 16}" y="${H - 2}" class="lc-t">다산다사</text>
        <text x="${x(2) - 12}" y="${H - 2}" class="lc-t">인구 폭발</text>
        <text x="${x(3) - 8}" y="${H - 2}" class="lc-t">정체</text>
        <text x="${x(4) - 10}" y="${H - 2}" class="lc-t">감소</text>
      </svg>
      <div class="vis-note"><b>2단계에서 사망률이 먼저 떨어지고</b> 출생률은 높게 유지되어 인구가 폭발한다. 4단계에서는 출생률이 사망률보다 낮아져 인구가 줄고, 5단계는 저출산·초고령으로 감소가 굳어진 상태다.</div>`
    };
  })();

  /* ---------- 비교우위 기회비용 표 (배움노트 p.35) ---------- */
  window.HUB_FIG['trade-oc'] = {
    t: 'A·B국의 생산 비용과 기회비용',
    tag: '도표',
    html: `<div class="cmp-wrap"><table class="cmp oc-table">
      <thead><tr><th>구분</th><th>손전화 1대</th><th>양말 1켤레</th></tr></thead>
      <tbody>
        <tr><th>A국</th><td>8시간</td><td>9시간</td></tr>
        <tr><th>B국</th><td>12시간</td><td>10시간</td></tr>
      </tbody></table></div>
      <div class="oc-calc">
        <div><b>기회비용</b> (1단위 생산에 포기하는 상대 재화)</div>
        <div>A국: 손전화 1대 = 양말 <b>8/9</b>켤레 · 양말 1켤레 = 손전화 <b>9/8</b>대</div>
        <div>B국: 손전화 1대 = 양말 <b>12/10 = 6/5</b>켤레 · 양말 1켤레 = 손전화 <b>10/12 = 5/6</b>대</div>
        <div class="oc-ans">→ 손전화는 <b>A국</b>(8/9 &lt; 6/5), 양말은 <b>B국</b>(5/6 &lt; 9/8)에 비교우위</div>
      </div>
      <div class="vis-note">두 나라 모두 A국의 생산성이 높아 <b>절대우위</b>는 A국에 있다. 그러나 무역은 <b>비교우위</b>로 이득을 본다. 특화 뒤 1:1로 교환하면 A국은 양말 1/8켤레, B국은 손전화 1/5대만큼 소비가 늘어난다.</div>`
  };

  /* ---------- 국제기구 비교 ---------- */
  window.HUB_FIG['orgs'] = {
    t: '국제 평화 기구 비교',
    tag: '도표',
    html: `<div class="cmp-wrap"><table class="cmp">
      <thead><tr><th>구분</th><th>국제연맹</th><th>국제연합(UN)</th></tr></thead>
      <tbody>
        <tr><th>창설</th><td>1919, 제1차 세계대전 후</td><td>1945, 제2차 세계대전 후</td></tr>
        <tr><th>결정</th><td>총회 만장일치 원칙</td><td>총회 다수결 + 안보리 결의</td></tr>
        <tr><th>강제력</th><td>없음 (경제·군사 제재 불가)</td><td>안보리 결의로 제재·PKO 가능</td></tr>
        <tr><th>한계</th><td>미국 불참, 강제력 부재</td><td>상임이사국 거부권</td></tr>
      </tbody></table></div>
      <div class="vis-note">국제연맹의 실패(강제력 없음)를 교훈 삼아 UN은 <b>집단 안전보장</b>을 제도화했지만, 상임이사국 5개국의 <b>거부권</b>이 여전히 구조적 한계로 남는다.</div>`
  };

  /* ---------- 남북 분단 타임라인은 기존 시각 도식 사용 ---------- */
})();
