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
      if (d.terms && d.terms.length) u.terms = (u.terms || []).concat(d.terms);
      if (d.points && d.points.length) u.points = (u.points || []).concat(d.points);
      if (d.deep && d.deep.length) u.deep = (u.deep || []).concat(d.deep);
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
