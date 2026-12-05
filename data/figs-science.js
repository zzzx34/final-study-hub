/* ==========================================================================
   통합과학2 도해 자료 (data/figs-science.js)
   - 중화 반응 온도 곡선, 전자기 유도 장치, 자동차 에너지 흐름,
     생태계 탄소 순환, 태양 에너지 전환 흐름, 전력 수송 과정
   - 기출(실험 표·그래프·장치 그림·순환도) 형식에 맞춘 시험지용 그림
   ========================================================================== */
(function () {
  'use strict';
  window.HUB_FIG = window.HUB_FIG || {};

  const T = 'fill="var(--text)" font-size="10" font-weight="700"';
  const TS = 'fill="var(--sub)" font-size="9"';
  const LN = 'stroke="var(--py-line)" stroke-width="1.4" fill="none"';
  const AX = 'stroke="var(--py-axis)" stroke-width="1"';
  const FILL = 'fill="var(--py-fill)"';

  /* ---------- 1. 중화 반응 온도 곡선 ---------- */
  (function () {
    const W = 300, H = 180, L = 40, R = 288, TOP = 14, BOT = 150;
    const X = (ml) => L + (ml / 32) * (R - L);
    const Y = (t) => BOT - ((t - 10) / 25) * (BOT - TOP);
    const data = [[0, 15], [8, 22], [16, 28], [20, 30], [24, 25], [32, 20]];
    const pts = data.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    const dots = data.map(([x, y]) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="2.4" fill="var(--py-line)"/>`).join('');
    const grid = [15, 20, 25, 30].map((t) =>
      `<line x1="${L}" y1="${Y(t).toFixed(1)}" x2="${R}" y2="${Y(t).toFixed(1)}" ${AX} stroke-dasharray="3 3"/><text x="${L - 5}" y="${(Y(t) + 3).toFixed(1)}" text-anchor="end" ${TS}>${t}</text>`).join('');
    const xlab = [0, 8, 16, 24, 32].map((v) =>
      `<line x1="${X(v).toFixed(1)}" y1="${BOT}" x2="${X(v).toFixed(1)}" y2="${BOT + 3}" ${AX}/><text x="${X(v).toFixed(1)}" y="${BOT + 13}" text-anchor="middle" ${TS}>${v}</text>`).join('');
    window.HUB_FIG['sci-neutemp'] = {
      t: '염산에 수산화 나트륨 수용액을 넣을 때의 혼합 용액 온도',
      tag: '그래프',
      html: `<svg viewBox="-10 0 314 180" role="img" aria-label="중화 반응 온도 곡선" style="width:100%;height:auto">
        ${grid}
        <line x1="${L}" y1="${TOP}" x2="${L}" y2="${BOT}" ${AX}/>
        <line x1="${L}" y1="${BOT}" x2="${R}" y2="${BOT}" ${AX}/>
        <polyline points="${pts}" ${LN}/>
        ${dots}
        <text x="${X(8).toFixed(1)}" y="${(Y(22) - 7).toFixed(1)}" text-anchor="middle" ${T}>A</text>
        <text x="${X(20).toFixed(1)}" y="${(Y(30) - 7).toFixed(1)}" text-anchor="middle" ${T}>B</text>
        <text x="${X(28).toFixed(1)}" y="${(Y(24) - 7).toFixed(1)}" text-anchor="middle" ${T}>C</text>
        ${xlab}
        <text x="${(L + R) / 2}" y="${H - 4}" text-anchor="middle" ${TS}>넣은 NaOH 수용액의 부피(mL)</text>
        <text x="12" y="${(TOP + BOT) / 2}" text-anchor="middle" ${TS} transform="rotate(-90 12 ${(TOP + BOT) / 2})">혼합 용액의 온도(℃)</text>
      </svg>`
    };
  })();

  /* ---------- 2. 전자기 유도 장치 ---------- */
  (function () {
    const coil = (x) => {
      let p = '';
      for (let i = 0; i < 6; i++) p += `M${x + i * 7},86 q6,-16 0,-30`;
      return p;
    };
    const magnet = (x, y, flip) => `
      <rect x="${x}" y="${y}" width="18" height="34" rx="3" fill="var(--py-fill)" stroke="var(--py-line)" stroke-width="1.2"/>
      <line x1="${x}" y1="${y + 17}" x2="${x + 18}" y2="${y + 17}" stroke="var(--py-line)" stroke-width="1"/>
      <text x="${x + 9}" y="${y + 12}" text-anchor="middle" ${T}>${flip ? 'S' : 'N'}</text>
      <text x="${x + 9}" y="${y + 30}" text-anchor="middle" ${T}>${flip ? 'N' : 'S'}</text>`;
    window.HUB_FIG['sci-induction'] = {
      t: '코일과 막대자석, 검류계로 구성한 장치',
      tag: '그림',
      html: `<svg viewBox="0 0 300 190" role="img" aria-label="전자기 유도 장치" style="width:100%;height:auto">
        <path d="${coil(90)}" ${LN} stroke-width="1.8"/>
        <path d="M90,86 L60,86 L60,140 L118,140" ${LN}/>
        <path d="M140,86 L170,86 L170,140 L118,140" ${LN}/>
        <circle cx="118" cy="140" r="16" fill="var(--card)" stroke="var(--py-line)" stroke-width="1.4"/>
        <text x="118" y="144" text-anchor="middle" ${T} style="font-size:9px">G</text>
        <line x1="118" y1="140" x2="124" y2="130" stroke="var(--py-line)" stroke-width="1.2"/>
        ${magnet(232, 56, false)}
        <line x1="228" y1="73" x2="160" y2="73" stroke="var(--py-line)" stroke-width="1.2" stroke-dasharray="4 3"/>
        <polygon points="160,73 168,69 168,77" fill="var(--py-line)"/>
        <text x="196" y="66" text-anchor="middle" ${TS}>운동</text>
        <text x="70" y="180" ${TS}>고정된 코일</text>
        <text x="232" y="112" ${TS}>막대자석</text>
      </svg>`
    };
  })();

  /* ---------- 3. 자동차 에너지 흐름 ---------- */
  (function () {
    const box = (x, y, w, h, label, small) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--py-fill)" stroke="var(--py-line)" stroke-width="1.2"/>
      <text x="${x + w / 2}" y="${y + h / 2 + (small ? -1 : 0)}" text-anchor="middle" ${T}>${label}</text>
      ${small ? `<text x="${x + w / 2}" y="${y + h / 2 + 10}" text-anchor="middle" ${TS}>${small}</text>` : ''}`;
    window.HUB_FIG['sci-car-energy'] = {
      t: '자동차에 공급된 에너지와 전환된 에너지',
      tag: '그림',
      html: `<svg viewBox="0 0 300 190" role="img" aria-label="자동차 에너지 흐름" style="width:100%;height:auto">
        ${box(24, 74, 74, 38, '공급된 연료', '600')}
        ${box(122, 74, 52, 38, '자동차', '')}
        ${box(198, 20, 82, 36, '연소열 ㉠', '')}
        ${box(198, 128, 82, 36, '부속 장치 ㉡', '')}
        ${box(198, 74, 82, 38, '운동 에너지 ㉢', '')}
        <line x1="98" y1="93" x2="120" y2="93" ${LN}/>
        <polygon points="120,93 113,89 113,97" fill="var(--py-line)"/>
        <path d="M174,84 L196,44" ${LN}/>
        <polygon points="196,44 188,46 192,53" fill="var(--py-line)"/>
        <path d="M174,102 L196,140" ${LN}/>
        <polygon points="196,140 192,131 188,138" fill="var(--py-line)"/>
        <line x1="174" y1="93" x2="196" y2="93" ${LN}/>
        <polygon points="196,93 189,89 189,97" fill="var(--py-line)"/>
        <text x="252" y="176" text-anchor="middle" ${TS}>열로 방출</text>
      </svg>`
    };
  })();

  /* ---------- 4. 생태계 탄소 순환도 ---------- */
  (function () {
    const node = (x, y, w, label, sub) => `
      <rect x="${x}" y="${y}" width="${w}" height="34" rx="7" fill="var(--py-fill)" stroke="var(--py-line)" stroke-width="1.2"/>
      <text x="${x + w / 2}" y="${y + 15}" text-anchor="middle" ${T}>${label}</text>
      <text x="${x + w / 2}" y="${y + 27}" text-anchor="middle" ${TS}>${sub}</text>`;
    window.HUB_FIG['sci-carbon'] = {
      t: '생태계에서 탄소가 순환하는 모습',
      tag: '순환도',
      html: `<svg viewBox="0 0 300 210" role="img" aria-label="생태계 탄소 순환" style="width:100%;height:auto">
        ${node(96, 12, 108, '대기 중 CO₂', '')}
        ${node(20, 96, 84, '생산자', '㉠')}
        ${node(196, 96, 84, '소비자', '㉡')}
        ${node(96, 168, 108, '분해자', '㉢')}
        <path d="M126,96 L126,50" ${LN}/>
        <polygon points="126,50 122,58 130,58" fill="var(--py-line)"/>
        <text x="132" y="76" ${TS}>광합성</text>
        <path d="M188,96 L188,50" ${LN}/>
        <polygon points="188,50 184,58 192,58" fill="var(--py-line)"/>
        <text x="194" y="76" ${TS}>호흡</text>
        <line x1="104" y1="113" x2="194" y2="113" ${LN}/>
        <polygon points="194,113 186,109 186,117" fill="var(--py-line)"/>
        <text x="149" y="108" text-anchor="middle" ${TS}>먹이 관계</text>
        <path d="M84,130 L120,166" ${LN}/>
        <polygon points="120,166 115,158 111,164" fill="var(--py-line)"/>
        <path d="M216,130 L186,166" ${LN}/>
        <polygon points="186,166 190,158 194,164" fill="var(--py-line)"/>
        <text x="149" y="150" text-anchor="middle" ${TS}>사체·배설물</text>
        <path d="M150,168 L150,50" ${LN} stroke-dasharray="5 4"/>
        <polygon points="150,50 146,58 154,58" fill="var(--py-line)"/>
        <text x="156" y="140" ${TS}>분해·호흡</text>
      </svg>`
    };
  })();

  /* ---------- 5. 태양 에너지 전환 흐름 ---------- */
  (function () {
    const box = (x, y, w, h, label, sub) => `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="var(--py-fill)" stroke="var(--py-line)" stroke-width="1.2"/>
      <text x="${x + w / 2}" y="${y + (sub ? 15 : h / 2 + 4)}" text-anchor="middle" ${T}>${label}</text>
      ${sub ? `<text x="${x + w / 2}" y="${y + 27}" text-anchor="middle" ${TS}>${sub}</text>` : ''}`;
    window.HUB_FIG['sci-energyflow'] = {
      t: '태양 에너지가 여러 형태로 전환되는 과정',
      tag: '그림',
      html: `<svg viewBox="0 0 340 200" role="img" aria-label="태양 에너지 전환 흐름" style="width:100%;height:auto">
        ${box(14, 82, 60, 34, '태양 에너지', '')}
        ${box(96, 26, 66, 34, '빛에너지', '')}
        ${box(96, 138, 66, 34, '열에너지', '')}
        ${box(184, 26, 58, 34, '㉠', '')}
        ${box(184, 106, 58, 30, '위치 에너지', '')}
        ${box(184, 152, 58, 34, '㉡', '')}
        <line x1="74" y1="92" x2="94" y2="52" ${LN}/>
        <polygon points="94,52 86,55 90,61" fill="var(--py-line)"/>
        <line x1="74" y1="106" x2="94" y2="146" ${LN}/>
        <polygon points="94,146 86,143 90,137" fill="var(--py-line)"/>
        <line x1="162" y1="43" x2="182" y2="43" ${LN}/>
        <polygon points="182,43 175,39 175,47" fill="var(--py-line)"/>
        <line x1="162" y1="155" x2="182" y2="121" ${LN}/>
        <polygon points="182,121 174,123 178,129" fill="var(--py-line)"/>
        <line x1="213" y1="136" x2="213" y2="150" ${LN}/>
        <polygon points="213,150 209,143 217,143" fill="var(--py-line)"/>
        <line x1="242" y1="43" x2="262" y2="43" ${LN}/>
        <line x1="242" y1="169" x2="262" y2="169" ${LN}/>
        <line x1="262" y1="43" x2="262" y2="169" ${LN}/>
        <line x1="262" y1="106" x2="288" y2="106" ${LN}/>
        <polygon points="288,106 281,102 281,110" fill="var(--py-line)"/>
        <text x="300" y="102" text-anchor="middle" ${T}>전기</text>
        <text x="300" y="114" text-anchor="middle" ${T}>에너지</text>
      </svg>`
    };
  })();

  /* ---------- 6. 전력 수송 과정 ---------- */
  (function () {
    const box = (x, y, w, label) => `
      <rect x="${x}" y="${y}" width="${w}" height="30" rx="6" fill="var(--py-fill)" stroke="var(--py-line)" stroke-width="1.2"/>
      <text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" ${T}>${label}</text>`;
    window.HUB_FIG['sci-grid'] = {
      t: '발전소에서 가정까지 전력이 수송되는 과정',
      tag: '그림',
      html: `<svg viewBox="0 0 300 150" role="img" aria-label="전력 수송 과정" style="width:100%;height:auto">
        ${box(8, 58, 56, '발전기')}
        ${box(78, 58, 56, '변압기 ㉠')}
        ${box(148, 52, 62, '송전선 ㉡')}
        ${box(224, 58, 48, '변압기 ㉢')}
        ${box(198, 108, 84, '가정·공장')}
        <line x1="64" y1="73" x2="76" y2="73" ${LN}/>
        <line x1="134" y1="73" x2="146" y2="73" ${LN}/>
        <line x1="210" y1="73" x2="222" y2="73" ${LN}/>
        <path d="M248,88 L248,106" ${LN}/>
        <polygon points="248,106 244,98 252,98" fill="var(--py-line)"/>
        <text x="149" y="24" text-anchor="middle" ${TS}>전압 ↑ · 전류 ↓ → 손실 ↓</text>
        <text x="149" y="40" text-anchor="middle" ${TS}>P = I²R</text>
      </svg>`
    };
  })();
})();
