/* ==========================================================================
   통합사회2 심화 보강 적용기 (배움노트·교과서·기적패스)
   로드 순서: … boost-apply → social-deep → social-deep-apply → mock-social-* → app.js
   ========================================================================== */
(function () {
  'use strict';
  var D = window.HUB_SOCIAL_DEEP || {};
  window.HUB_QUIZ = window.HUB_QUIZ || {};

  (window.HUB_SUBJECTS || []).forEach(function (s) {
    (s.units || []).forEach(function (u) {
      var d = D[u.id];
      if (!d) return;
      var norm = function (x) { return String(x || '').replace(/\s+/g, '').replace(/[*~_]/g, ''); };
      if (d.terms && d.terms.length) {
        var seenT = {};
        (u.terms || []).forEach(function (t) { seenT[norm(t.t)] = 1; });
        d.terms.forEach(function (t) { if (!seenT[norm(t.t)]) { seenT[norm(t.t)] = 1; u.terms = (u.terms || []).concat(t); } });
      }
      if (d.points && d.points.length) {
        var seenP = {};
        (u.points || []).forEach(function (t) { seenP[norm(t)] = 1; });
        d.points.forEach(function (t) { if (!seenP[norm(t)]) { seenP[norm(t)] = 1; u.points = (u.points || []).concat(t); } });
      }
      if (d.deep && d.deep.length) {
        var seenD = {};
        (u.deep || []).forEach(function (t) { seenD[norm(t.h)] = 1; });
        d.deep.forEach(function (t) { if (!seenD[norm(t.h)]) { seenD[norm(t.h)] = 1; u.deep = (u.deep || []).concat(t); } });
      }
      if (d.quiz && d.quiz.length) window.HUB_QUIZ[u.id] = (window.HUB_QUIZ[u.id] || []).concat(d.quiz);
      if (d.checks && d.checks.length) u.checks = d.checks;
      if (d.figs && d.figs.length) u.figs = d.figs;
      if (d.src) u.srcNote = d.src;
    });
  });

  /* 모의고사 문항이 가리키는 소단원이 실제로 있는지 한 번 점검한다. */
  var bad = [];
  var rounds = ((window.HUB_MOCK || {}).social || {}).rounds || [];
  var ids = {};
  (window.HUB_SUBJECTS || []).forEach(function (s) { (s.units || []).forEach(function (u) { ids[u.id] = 1; }); });
  rounds.forEach(function (r) {
    (r.qs || []).forEach(function (q, i) {
      if (!ids[q.u]) bad.push(r.no + '회차 ' + (i + 1) + '번: 없는 단원 ' + q.u);
      var fig = q.fig;
      if (fig && !((window.HUB_MAPFIG || {})[fig] || (window.HUB_FIG || {})[fig])) bad.push(r.no + '회차 ' + (i + 1) + '번: 없는 그림 ' + fig);
    });
  });
  if (bad.length && window.console) console.warn('[mock]', bad);
})();
