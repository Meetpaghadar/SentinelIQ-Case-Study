/* Shared helpers for the twelve chapters */
(function () {
  'use strict';
  const { h, seg, ease } = SQ;
  const K = (window.K = {});
  K.B = (arr, step) => arr.map((text, i) => ({ at: i / arr.length, text }));
  K.rev = (els, t, a = 0, b = 0.9) => { const n = els.length; els.forEach((e, i) => { const s0 = a + ((b - a) * i) / n; const k = ease(seg(t, s0, s0 + ((b - a) / n) * 1.5)); e.style.opacity = 0.14 + 0.86 * k; e.style.transform = `translateY(${(1 - k) * 6}px)`; }); };
  K.code = (str) => h('pre', { class: 'code' }, str);
  K.note = (html, cls) => h('div', { class: 'note ' + (cls || '') , html });
  K.pct = (a, b, d = 1) => (100 * a / b).toFixed(d) + '%';
  K.ms = (x) => (x >= 1000 ? (x / 1000).toFixed(2) + ' s' : x.toFixed(x < 10 ? 2 : 0) + ' ms');
  K.bytes = (b) => (b >= 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : b >= 1e3 ? (b / 1e3).toFixed(1) + ' KB' : b + ' B');
  K.sec = (title, ...c) => h('div', { class: 'ksec' }, h('h4', {}, title), c);
  K.go = (id) => () => SQ.go(id);
  K.GROUPS = ['Architecture', 'Knowledge', 'Control', 'Retrieval', 'Trust and reasoning', 'Operate and evidence'];
  K.SPOTS = [
    { n: 1, name: 'Jev decision intelligence', id: 'jev', line: 'Closed-label decisions with confidence: routing and semantic verification.' },
    { n: 2, name: 'Canonical Knowledge Registry', id: 'registry', line: 'One versioned, hash-identified, lifecycle-governed source of truth.' },
    { n: 3, name: 'Canonical Evidence Engine', id: 'evidence', line: 'Every answer is released only against authorized, identified, verified evidence.' },
    { n: 4, name: 'Adaptive multi-strategy retrieval', id: 'hybrid', line: 'Hybrid, temporal, graph and SQL strategies chosen per question.' },
    { n: 5, name: 'Multimodal document intelligence', id: 'multimodal', line: 'Layout, tables, scans and figures normalised before chunking.' },
    { n: 6, name: 'Authorization and AI sovereignty', id: 'authz', line: 'Who may see it, and which model may process it, decided before retrieval.' },
  ];
  K.ABL = () => SQ.REAL.ablation;
})();
