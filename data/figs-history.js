/* ==========================================================================
   한국사2 시각 자료 (교과서 87·89·111·113쪽 도표·지도 재구성)
   - HUB_FIG['id'] = { t, tag, html }  → 시각 도식 탭 맨 위에 표시
   - 색은 테마 변수(--text, --sub, --accent …)를 써서 다크·고대비에서도 유지
   ========================================================================== */
(function () {
  'use strict';
  window.HUB_FIG = window.HUB_FIG || {};

  /* ---------- 1. 6·25 전개 개략도 ---------- */
  const PEN = 'M150,18 C170,24 174,44 180,62 C186,80 200,92 204,112 C208,132 196,148 200,164 C204,180 194,194 190,210 C186,226 178,240 170,256 C162,272 154,286 150,304 C146,286 136,272 128,256 C120,240 112,226 108,210 C104,194 96,180 100,164 C104,148 92,132 96,112 C100,92 114,80 120,62 C126,44 130,24 150,18 Z';
  const city = (x, y, n, anchor) => `<circle cx="${x}" cy="${y}" r="2.6" fill="var(--text)"></circle><text x="${x + (anchor === 'l' ? -5 : 5)}" y="${y + 3}" font-size="8.2" font-weight="800" fill="var(--sub)" text-anchor="${anchor === 'l' ? 'end' : 'start'}" stroke="var(--card)" stroke-width="2.4" paint-order="stroke">${n}</text>`;
  window.HUB_FIG['hi-625map'] = {
    t: '6·25 전쟁 전개 개략도',
    tag: '지도',
    html: `<div class="hf-map"><svg viewBox="0 0 300 340" role="img" aria-label="6·25 전쟁 전개 개략도">
      <path d="${PEN}" fill="var(--tile)" stroke="var(--border)" stroke-width="1.4"></path>
      <line x1="86" y1="160" x2="214" y2="160" stroke="var(--warn)" stroke-width="1.4" stroke-dasharray="4 3"></line>
      <text x="80" y="157" font-size="8.4" font-weight="900" fill="var(--warn)" text-anchor="end" stroke="var(--card)" stroke-width="2.4" paint-order="stroke">38°</text>
      <defs>
        <marker id="ar-r" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#dc2626"></path></marker>
        <marker id="ar-b" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#2563eb"></path></marker>
        <marker id="ar-o" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#ea580c"></path></marker>
      </defs>
      <path d="M162,54 L162,140" stroke="#dc2626" stroke-width="2.6" marker-end="url(#ar-r)"></path>
      <path d="M162,152 L162,64" stroke="#2563eb" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#ar-b)"></path>
      <path d="M114,198 L131,180" stroke="#2563eb" stroke-width="2.6" marker-end="url(#ar-b)"></path>
      <path d="M162,4 L162,42" stroke="#ea580c" stroke-width="2.6" marker-end="url(#ar-o)"></path>
      <text x="154" y="120" font-size="8.8" font-weight="900" fill="#dc2626" text-anchor="end" stroke="var(--card)" stroke-width="2.6" paint-order="stroke">① 북한 남침</text>
      <text x="168" y="102" font-size="8.8" font-weight="900" fill="#2563eb" text-anchor="start" stroke="var(--card)" stroke-width="2.6" paint-order="stroke">③ 북진</text>
      <text x="110" y="204" font-size="8.8" font-weight="900" fill="#2563eb" text-anchor="end" stroke="var(--card)" stroke-width="2.6" paint-order="stroke">② 인천 상륙</text>
      <text x="168" y="32" font-size="8.8" font-weight="900" fill="#ea580c" text-anchor="start" stroke="var(--card)" stroke-width="2.6" paint-order="stroke">④ 중국군</text>
      ${city(142, 60, '신의주', 'l')}${city(134, 90, '평양', 'l')}${city(174, 62, '흥남')}${city(146, 150, '서울', 'l')}${city(118, 160, '인천', 'l')}${city(154, 198, '대전')}${city(166, 262, '부산')}
      <text x="150" y="326" font-size="8" font-weight="800" fill="var(--muted)" text-anchor="middle">개략도 · 실제 지형과 다름</text>
    </svg></div>
    <div class="hf-cap">① 1950.6.25 남침 → ② 9.15 인천 상륙 → ③ 압록강까지 북진 → ④ 10월 중국군 개입 → 1951.1.4 후퇴 → 1953.7.27 정전</div>`
  };

  /* ---------- 2. 농지 개혁 전후 자작·소작지 ---------- */
  const bar = (label, a, b, ay, by) => `
    <div class="hf-lrow"><span class="hf-llab">${label}</span>
      <span class="hf-lbar"><i style="width:${a}%" class="hf-self"></i><i style="width:${b}%" class="hf-tenant"></i></span>
      <span class="hf-lval">자작 ${ay}% · 소작 ${by}%</span></div>`;
  window.HUB_FIG['hi-land'] = {
    t: '농지 개혁 전후 자작지·소작지',
    tag: '도표',
    html: `<div class="hf-land">
      ${bar('1945년 말', 65, 35, 65, 35)}
      ${bar('1951년 말', 93, 7, 93, 7)}
      <div class="hf-legend"><span><i class="hf-self"></i>자작지</span><span><i class="hf-tenant"></i>소작지</span></div>
      <div class="hf-cap">교과서 87쪽 도표 재구성(근사). 자작지 1,447→1,958천 정보, 소작지 779→158천 정보.</div>
      <div class="hf-note">유상 매수·유상 분배 → 지주·소작제가 거의 사라지고 자작농이 늘었다.</div>
    </div>`
  };

  /* ---------- 3. 개헌 계보 ---------- */
  const AMENDS = [
    ['1948', '제헌', '국회 간선', '4년', '민주 공화국·삼권 분립'],
    ['1952', '1차 발췌', '국민 직선', '4년', '대통령 직선제 도입'],
    ['1954', '2차 사사오입', '국민 직선', '4년', '개헌 당시 대통령만 중임 예외'],
    ['1960', '3차', '국회 간선', '—', '내각 책임제·양원제'],
    ['1962', '5차', '국민 직선', '4년', '대통령 중심제·단원제'],
    ['1969', '6차 3선', '국민 직선', '4년', '3선 허용'],
    ['1972', '7차 유신', '통일 주체 국민 회의', '6년', '중임 제한 없음·긴급 조치'],
    ['1980', '8차', '선거인단', '7년', '단임·간선제'],
    ['1987', '9차', '국민 직선', '5년', '단임·헌법 재판소']
  ];
  window.HUB_FIG['hi-amend'] = {
    t: '헌법 개정 계보 (1948~1987)',
    tag: '도표',
    html: `<div class="hf-am">${AMENDS.map((r) => `<div class="hf-amrow${r[0] === '1972' || r[0] === '1987' ? ' hi' : ''}">
      <div class="hf-amh"><b>${r[0]}</b><span>${r[1]}</span></div>
      <div class="hf-amb"><em>${r[2]} · ${r[3]}</em>${r[4]}</div>
    </div>`).join('')}</div>
    <div class="hf-cap">선출 방식은 간선 → 직선(52) → 간선(60) → 직선(62) → … → 직선(87). 임기 6·7·5를 구분한다.</div>`
  };

  /* ---------- 4. 민주화 4대 사건 ---------- */
  const DEMOS = [
    ['4·19 혁명', '1960', '3·15 부정 선거', '이승만 하야 · 내각 책임제', '#2563eb'],
    ['부마 민주 항쟁', '1979', '유신 독재 · 김영삼 제명', '유신 체제 붕괴의 계기', '#7c3aed'],
    ['5·18 민주화 운동', '1980', '신군부 계엄 확대', '이후 민주화 운동의 토대', '#dc2626'],
    ['6월 민주 항쟁', '1987', '4·13 호헌 · 박종철 고문', '6·29 선언 · 5년 단임 직선제', '#059669']
  ];
  window.HUB_FIG['hi-demo'] = {
    t: '민주화 운동 4대 사건',
    tag: '비교',
    html: `<div class="hf-cols">${DEMOS.map((d) => `<div class="hf-col" style="--c:${d[3]}">
      <div class="hf-col-top"><b>${d[1]}</b><span>${d[0]}</span></div>
      <div class="hf-col-row"><em>계기</em>${d[2]}</div>
      <div class="hf-col-row hf-col-res"><em>결과</em>${d[3]}</div>
    </div>`).join('')}</div>
    <div class="hf-cap">계기 → 결과를 짝으로. 4·19의 결과는 내각 책임제, 6월 항쟁의 결과가 직선제.</div>`
  };

  /* ---------- 5. 경제 성장 지표 ---------- */
  const EXP = [['1962', 0.5, '0.5억'], ['1970', 8, '8억'], ['1980', 175, '175억'], ['1990', 650, '650억']];
  const INC = [['1962', 91, '91'], ['1970', 257, '257'], ['1980', 1686, '1,686'], ['1990', 6505, '6,505']];
  const maxE = 650, maxI = 6505;
  window.HUB_FIG['hi-econ'] = {
    t: '수출액과 1인당 국민 소득',
    tag: '그래프',
    html: `<div class="hf-econ">
      <div class="hf-chart"><div class="hf-chart-t">수출액 (억 달러)</div>
        ${EXP.map((r) => `<div class="hf-brow"><span>${r[0]}</span><span class="hf-bt"><i style="width:${Math.max(2, r[1] / maxE * 100)}%">${r[2]}</i></span></div>`).join('')}</div>
      <div class="hf-chart"><div class="hf-chart-t">1인당 국민 소득 (달러)</div>
        ${INC.map((r) => `<div class="hf-brow"><span>${r[0]}</span><span class="hf-bt hf-bt2"><i style="width:${Math.max(2, r[1] / maxI * 100)}%">${r[2]}</i></span></div>`).join('')}</div>
    </div>
    <div class="hf-cap">교과서 113쪽 자료 재구성. 1977년 수출 100억 달러, 1990년 650억 달러.</div>`
  };

  /* ---------- 6. 정부별 계보 ---------- */
  const GOVS = [
    ['이승만', '1948~1960', '반민 특위 좌절 · 농지 개혁 · 발췌/사사오입 · 4·19'],
    ['장면', '1960~1961', '내각 책임제 · 지방 자치 · 경제 개발 5개년 계획'],
    ['박정희', '1961~1979', '한일 협정 · 3선 · 유신 · 경공업→중화학 · 새마을'],
    ['전두환', '1980~1988', '12·12 · 5·18 · 7년 단임 · 4·13 호헌 · 6월 항쟁'],
    ['노태우', '1988~1993', '여소야대 · 3당 합당 · 북방 외교 · 지방 자치 부분'],
    ['김영삼', '1993~1998', '금융 실명제 · 지방 자치 전면 · 역사 바로 세우기 · IMF 요청'],
    ['김대중', '1998~2003', '평화적 정권 교체 · IMF 극복 · 인권위 · 과거사 정리'],
    ['노무현 이후', '2003~', '지방 이전 · 행정 수도 · FTA 확대 · 탄핵·파면']
  ];
  window.HUB_FIG['hi-gov'] = {
    t: '정부별 계보와 대표 정책',
    tag: '도표',
    html: `<div class="hf-gov">${GOVS.map((g) => `<div class="hf-govrow">
      <div class="hf-govn"><b>${g[0]}</b><span>${g[1]}</span></div>
      <div class="hf-govp">${g[2]}</div></div>`).join('')}</div>
    <div class="hf-cap">같은 대통령이라도 정치사(개헌·민주화)와 경제사(5개년·3저·IMF)를 나눠 외운다.</div>`
  };

  /* ---------- 7. 남북 합의 흐름 ---------- */
  const NK = [
    ['1972', '7·4 남북 공동 성명', '자주·평화·민족 대단결'],
    ['1991', '남북 기본 합의서', '화해·불가침·교류 협력'],
    ['2000', '6·15 공동 선언', '첫 남북 정상회담'],
    ['2007', '10·4 공동 선언', '평화 체제·경제 협력'],
    ['2018', '판문점 선언', '비핵화·평화 체제']
  ];
  window.HUB_FIG['hi-nk'] = {
    t: '남북 합의·정상회담 흐름',
    tag: '흐름도',
    html: `<div class="hf-nk">${NK.map((n, i) => `<div class="hf-nkstep">
      <div class="hf-nky">${n[0]}</div>
      <div class="hf-nkt">${n[1]}</div>
      <div class="hf-nkd">${n[2]}</div>
    </div>${i < NK.length - 1 ? '<div class="hf-nkar">→</div>' : ''}`).join('')}</div>
    <div class="hf-cap">72 → 91 → 00 → 07 → 18. 1991년에는 유엔 동시 가입도 함께 있었다.</div>`
  };

  /* ---------- 8. 광복 직후 정치 세력 ---------- */
  window.HUB_FIG['hi-forces'] = {
    t: '광복 직후 정치 세력 구도',
    tag: '구조도',
    html: `<div class="hf-force">
      <div class="hf-fcol hf-fleft"><div class="hf-fh">좌익</div><b>박헌영 · 조선 공산당</b><span>즉각 독립 · 토지 몰수 · 인민 위원회</span></div>
      <div class="hf-fcol hf-fmid"><div class="hf-fh">중도</div><b>여운형·안재홍 / 김규식</b><span>좌우 합작 · 통일 정부</span></div>
      <div class="hf-fcol hf-fright"><div class="hf-fh">우익</div><b>이승만·김구·김성수</b><span>임시 정부 지지 · 반탁 · 단독 정부(이승만)</span></div>
    </div>
    <div class="hf-cap">미군정은 임시 정부와 조선 인민 공화국 모두 인정하지 않았다. 좌우 대립이 통일 정부를 막았다.</div>`
  };

  /* ---------- 9. 사료 카드 (1945~48) ---------- */
  const doc = (t, src, body) => `<div class="hf-doc"><div class="hf-doc-h"><b>${t}</b><span>${src}</span></div><div class="hf-doc-b">${body}</div></div>`;
  window.HUB_FIG['hi-docs-1'] = {
    t: '사료로 보는 정부 수립',
    tag: '사료',
    html: `<div class="hf-docs">
      ${doc('모스크바 3국 외상 회의 결정', '동아일보, 1945. 12. 30.', '1. 조선을 독립국으로 재건설하고 …… <mark>조선 민주주의 임시 정부</mark>를 수립한다.<br>2. …… 남조선 미군 사령부 대표들과 북조선 소련군 사령부 대표들로 <mark>(미소) 공동 위원회</mark>를 조직한다.<br>3. …… <mark>5년 이내</mark>를 기한으로 하는 조선에 대한 4개국 신탁 통치 협약을 작성하는 것이다.')}
      ${doc('이승만의 정읍 발언', '서울신문, 1946. 6. 5.', '…… 우리는 <mark>남방만이라도 임시 정부 혹은 위원회</mark> 같은 것을 조직하여 38 이북에서 소련이 철퇴하도록 세계 공론에 호소해야 할 것이니 여러분도 결심해야 할 것이다.')}
      ${doc('김구의 통일 정부 주장', '경향신문, 1948. 2. 11.', '…… 나는 통일된 조국을 건설하려다가 38도선을 베고 쓰러질지언정 …… <mark>단독 정부를 세우는 데는 협력하지 아니하겠다.</mark>')}
    </div>
    <div class="hf-cap">사료의 밑줄 친 말이 곧 판별 단서다. 임시 정부·공동 위원회·5년 → 모스크바 / 남방만이라도 → 이승만 / 단독 정부 반대 → 김구·김규식.</div>`
  };

  /* ---------- 10. 사료 카드 (1987) ---------- */
  window.HUB_FIG['hi-docs-3'] = {
    t: '사료로 보는 6월 민주 항쟁',
    tag: '사료',
    html: `<div class="hf-docs">
      ${doc('4·13 호헌 조치', '대통령 특별 담화문, 1987', '…… 이제 본인은 <mark>임기 중 개헌이 불가능</mark>하다고 판단하고 현행 헌법에 따라 내년 2월 25일 본인의 임기 만료와 더불어 후임자에게 정부를 이양할 것을 천명하는 바입니다.')}
      ${doc('6·29 민주화 선언', '노태우 대표 특별 선언, 1987', '첫째, 여야 합의하에 조속히 <mark>대통령 직선제 개헌</mark>을 하고 새 헌법에 의한 대통령 선거를 통해 1988년 2월 평화적 정부 이양을 실현하도록 하겠습니다. …… 넷째, 인간의 존엄성은 더욱 존중되어야 하며 ……')}
      ${doc('6·10 국민 대회 보도', '동아일보, 1987. 6. 11.', '…… 대학생 5백여 명이 …… <mark>독재 타도, 호헌 철폐</mark> 등의 구호를 외치자, 맞은편에 모여 있던 군중들이 태극기를 흔들며 호응하였다.')}
    </div>
    <div class="hf-cap">4·13은 개헌 논의 금지, 6·29는 직선제 수용. 두 사료를 바꿔 놓는 문항이 가장 흔하다.</div>`
  };
})();