/* Core: DOM helpers, chapter registry, playback engine, router, page renderer */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const SQ = (window.SQ = {
    chapters: [],
    R: {},
    state: { t: 0, playing: false, speed: 1, auto: false },
    cur: null, inst: null,
    reduced: window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches,
  });

  /* ---------- helpers ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function kids(el, list) {
    for (const k of list.flat(Infinity)) { if (k == null || k === false) continue; el.append(k.nodeType ? k : document.createTextNode(String(k))); }
    return el;
  }
  function h(tag, attrs, ...ch) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    return kids(el, ch);
  }
  function s(tag, attrs, ...ch) {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs || {}) {
      const v = attrs[k]; if (v == null || v === false) continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    return kids(el, ch);
  }
  Object.assign(SQ, { h, s, clamp, lerp, seg, ease, esc, fmt, rng, NS });
  SQ.REAL = window.REAL; SQ.REAL2 = window.REAL2;

  /* ---------- registry ---------- */
  SQ.add = (ch) => { ch.index = SQ.chapters.length; SQ.chapters.push(ch); return ch; };
  const byId = (id) => SQ.chapters.find((c) => c.id === id);
  SQ.byId = byId;
  const real = () => SQ.chapters.filter((c) => !c.custom);
  const TOTAL = () => real().length;

  /* ---------- nav ---------- */
  const $ = (id) => document.getElementById(id);
  const visited = new Set();
  function buildNav() {
    const nav = $('nav'); nav.innerHTML = '';
    nav.append(h('div', { class: 'brand' }, h('b', {}, 'Beyond Retrieval'), h('span', {}, 'SentinelIQ')));
    let lastG = null, n = 0;
    SQ.chapters.forEach((c) => {
      if (!c.custom) c.num = ++n;
      if (c.group && c.group !== lastG) nav.append(h('div', { class: 'act' }, c.group));
      lastG = c.group || lastG;
      nav.append(h('button', { class: 'navitem', 'data-id': c.id, onclick: () => { SQ.go(c.id); closeNav(); } },
        h('span', { class: 'n' }, c.num ? String(c.num).padStart(2, '0') : '·'), h('span', {}, c.nav || c.title), h('span', { class: 'dot' })));
    });
  }
  function closeNav() { $('nav').classList.remove('open'); }
  function markNav() {
    document.querySelectorAll('.navitem').forEach((b) => {
      const id = b.dataset.id; b.classList.toggle('active', SQ.cur && id === SQ.cur.id); b.classList.toggle('visited', visited.has(id));
      if (SQ.cur && id === SQ.cur.id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    const a = document.querySelector('.navitem.active');
    if (a) { const nv = $('nav'); const r = a.getBoundingClientRect(); const nr = nv.getBoundingClientRect(); if (r.top < nr.top + 40 || r.bottom > nr.bottom - 40) nv.scrollTop += r.top - nr.top - 120; }
  }

  /* ---------- page rendering ---------- */
  const PILL = { meas: 'Measured', sim: 'Illustration', prop: 'Proposed mechanism', calc: 'Analytical model' };
  let playerEls = null;
  function buildPlayer(ch) {
    const beatsEl = h('div', { class: 'beats' });
    const dots = [];
    SQ.fillDots = (beats) => { beatsEl.innerHTML = ''; dots.length = 0; (beats || []).forEach((b, i) => { const d = h('button', { class: 'bdot', 'aria-label': `Go to step ${i + 1}`, title: b.text, onclick: () => { SQ.pause(); SQ.setT(Math.min(0.999, b.at + 0.002)); } }, String(i + 1)); beatsEl.append(d); dots.push(d); }); };
    SQ.fillDots(ch.beats);
    const cap = h('div', { class: 'cap2', 'aria-live': 'polite' });
    const play = h('button', { class: 'btn primary', id: 'play', 'aria-label': 'Play or pause', title: 'Play / pause (Space)', onclick: () => SQ.toggle() }, 'Play');
    const prev = h('button', { class: 'btn', id: 'prev', 'aria-label': 'Previous chapter', title: 'Previous chapter (←)', onclick: () => SQ.step(-1) }, '←');
    const next = h('button', { class: 'btn', id: 'next', 'aria-label': 'Next chapter', title: 'Next chapter (→)', onclick: () => SQ.step(1) }, 'Next chapter →');
    const restart = h('button', { class: 'btn', id: 'restart', 'aria-label': 'Restart', title: 'Restart (R)', onclick: () => SQ.restart() }, 'Restart');
    const scrub = h('input', { type: 'range', id: 'scrub', min: 0, max: 1000, value: 0, 'aria-label': 'Timeline' });
    scrub.oninput = (e) => { SQ.pause(); SQ.setT(e.target.value / 1000); };
    const speed = h('select', { class: 'sel', id: 'speed', 'aria-label': 'Speed' }, [['0.75', '0.75×'], ['1', '1×'], ['1.25', '1.25×'], ['1.5', '1.5×'], ['2', '2×']].map(([v, l]) => h('option', { value: v, selected: parseFloat(v) === SQ.state.speed ? '' : null }, l)));
    speed.onchange = () => { SQ.state.speed = parseFloat(speed.value); };
    const auto = h('input', { type: 'checkbox', id: 'auto', checked: SQ.state.auto ? '' : null }); auto.onchange = () => { SQ.state.auto = auto.checked; };
    const el = h('div', { class: 'player', role: 'group', 'aria-label': 'Playback controls' },
      h('div', { class: 'prow' }, prev, play, restart, scrub, speed, h('label', { class: 'auto' }, auto, 'Auto-play next'), next),
      h('div', { class: 'crow' }, beatsEl, cap));
    playerEls = { cap, dots, play, scrub, prev, next, restart };
    SQ.setBeats = (beats, dur) => { SQ.cur.beats = beats; if (dur) SQ.cur.dur = dur; SQ.fillDots(beats); };
    return el;
  }
  function renderChapter(ch) {
    const main = $('main'); main.innerHTML = ''; playerEls = null;
    const page = h('div', { class: ch.custom ? 'page wide' : 'page' }); main.append(page);
    if (ch.custom) { ch.render(page); page.append(pager(ch)); return null; }
    page.append(h('div', { class: 'crumb' }, `${String(ch.num).padStart(2, '0')} / ${String(TOTAL()).padStart(2, '0')}`, h('span', { class: 'sep' }, '·'), ch.group, ch.spot ? h('span', { class: 'badge spotb', title: 'One of the six signature architectural concepts' }, '★ ' + ch.spot) : null, (ch.pills || []).map((p) => h('span', { class: 'badge ' + p, title: p === 'meas' ? 'Numbers read from the project’s benchmark artifacts' : p === 'sim' ? 'Interactive illustration with deterministic sample data' : p === 'calc' ? 'Projection from explicit assumptions, not a measurement' : 'Architecture described here but not benchmarked in SentinelIQ' }, PILL[p]))));
    page.append(h('h1', { class: 'ch' }, ch.title), h('p', { class: 'lede' }, ch.lede));
    if (ch.scope) page.append(h('div', { class: 'scope' }, ch.scope.v ? h('span', {}, h('i', { class: 'sd v' }), h('b', {}, 'Validated: '), ch.scope.v) : null, ch.scope.p ? h('span', {}, h('i', { class: 'sd p' }), h('b', {}, 'Proposed: '), ch.scope.p) : null));
    const inner = h('div', { class: 'inner' });
    page.append(h('div', { class: 'vis' }, h('section', { class: 'stage', 'aria-label': 'Interactive visual' }, inner), buildPlayer(ch)));
    const inst = ch.build(inner, ch) || {};
    const S = ch.story || {};
    page.append(h('div', { class: 'story' }, [['The problem', S.problem], ['The idea', S.idea], ['The result', S.result]].filter((x) => x[1]).map(([l, v]) => h('div', { class: 'col' }, h('h3', {}, l), h('p', { html: v })))));
    if (ch.evidence) page.append(h('div', { class: 'evid' }, h('h3', {}, 'Engineering evidence'), h('div', { class: 'evgrid' }, ch.evidence.map((e) => h('div', { class: 'evcard' }, h('b', {}, e.title), [['Measured', e.m], ['Baseline', e.b], ['Changed', e.c], ['Result', e.r], ['Sample', e.n], ['Trade-off', e.t], ['Decision', e.d]].filter((x) => x[1]).map(([k, v]) => h('div', { class: 'evr' }, h('span', {}, k), h('p', { html: v })))))))); 
    if (ch.math || ch.deeper) {
      const body = h('div', { class: 'body' });
      if (ch.math) body.append(h('div', { class: 'eqs' }, ch.math.map((m) => h('div', { class: 'eq' }, h('div', { class: 'f', html: m.eq }), h('div', { class: 'w' }, h('b', {}, m.title), h('span', { html: m.why }))))));
      if (ch.deeper) body.append(h('div', { html: ch.deeper }));
      page.append(h('details', { class: 'dd' }, h('summary', {}, 'Go deeper', h('small', {}, 'the math and the details')), body));
    }
    page.append(pager(ch));
    return inst;
  }
  function pager(ch) {
    const pv = SQ.chapters[ch.index - 1], nx = SQ.chapters[ch.index + 1];
    return h('div', { class: 'pager' },
      pv ? h('button', { onclick: () => SQ.go(pv.id) }, h('small', {}, '← Previous'), h('b', {}, pv.title)) : h('span'),
      nx ? h('button', { class: 'r', onclick: () => SQ.go(nx.id) }, h('small', {}, 'Next →'), h('b', {}, nx.title)) : h('span'));
  }

  /* ---------- playback ---------- */
  let raf = 0, last = 0, hashTimer = 0;
  function setBtn() { if (!playerEls) return; const b = playerEls.play; b.textContent = SQ.state.playing ? 'Pause' : (SQ.state.t >= 0.999 ? 'Replay' : SQ.state.t > 0.005 ? 'Resume' : 'Play'); b.setAttribute('aria-pressed', SQ.state.playing); }
  function applyT() {
    const t = SQ.state.t;
    if (playerEls) {
      playerEls.scrub.value = Math.round(t * 1000);
      const bs = SQ.cur.beats || []; let k = 0; bs.forEach((b, i) => { if (t >= b.at - 1e-6) k = i; });
      playerEls.dots.forEach((d, i) => { d.classList.toggle('on', i === k); d.classList.toggle('done', i < k); });
      if (bs[k]) playerEls.cap.textContent = bs[k].text;
    }
    if (SQ.inst && SQ.inst.tick) SQ.inst.tick(t);
    const cs = real(); const k2 = SQ.cur && !SQ.cur.custom ? cs.indexOf(SQ.cur) : -1;
    const pct = k2 < 0 ? (SQ.cur && SQ.cur.id === 'references' ? 100 : 0) : ((k2 + t) / cs.length) * 100;
    $('progress').firstElementChild.style.width = pct + '%'; $('progress').setAttribute('aria-valuenow', Math.round(pct));
    setBtn();
    clearTimeout(hashTimer); hashTimer = setTimeout(writeHash, 250);
  }
  function writeHash() { if (!SQ.cur) return; const t = SQ.state.t; const hh = `#c=${SQ.cur.id}` + (!SQ.cur.custom && t > 0.005 && t < 0.995 ? `&t=${t.toFixed(2)}` : ''); if (location.hash !== hh) history.replaceState(null, '', hh); }
  function loop(ts) {
    if (!SQ.state.playing) return;
    const dt = Math.max(0, Math.min(0.1, (ts - last) / 1000)); last = ts;
    const dur = (SQ.cur && SQ.cur.dur) || 14;
    SQ.state.t = clamp(SQ.state.t + (dt * SQ.state.speed * 2) / dur);
    applyT();
    if (SQ.state.t >= 1) {
      SQ.state.playing = false; setBtn();
      if (SQ.state.auto) { const nx = SQ.chapters[SQ.cur.index + 1]; if (nx && !nx.custom) { setTimeout(() => { if (SQ.cur.id !== nx.id) SQ.go(nx.id, { play: true }); }, 900); } }
      return;
    }
    raf = requestAnimationFrame(loop);
  }
  SQ.start = () => { if (!SQ.cur || SQ.cur.custom) return; if (SQ.state.t >= 0.999) SQ.state.t = 0; SQ.state.playing = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); setBtn(); };
  SQ.pause = () => { SQ.state.playing = false; cancelAnimationFrame(raf); setBtn(); };
  SQ.toggle = () => (SQ.state.playing ? SQ.pause() : SQ.start());
  SQ.restart = () => { SQ.state.t = 0; applyT(); SQ.start(); };
  SQ.setT = (t) => { SQ.state.t = clamp(t); applyT(); };
  SQ.redraw = () => applyT();

  SQ.go = function (id, opts = {}) {
    const ch = byId(id) || SQ.chapters[0];
    SQ.pause(); SQ.inst = null; SQ.cur = ch; visited.add(ch.id);
    SQ.state.t = opts.t != null ? clamp(opts.t) : SQ.reduced && !ch.custom ? 1 : 0;
    SQ.inst = renderChapter(ch);
    $('ttl').innerHTML = ''; $('ttl').append(h('small', {}, ch.num && !ch.custom ? String(ch.num).padStart(2, '0') + ' / ' + String(TOTAL()).padStart(2, '0') : ''), ch.title);
    document.title = ch.custom && ch.id === 'cover' ? 'Beyond Retrieval — Engineering an Enterprise Knowledge Intelligence System' : `${ch.title} — Beyond Retrieval`;
    markNav(); applyT();
    window.scrollTo(0, 0); $('main').focus({ preventScroll: true });
    writeHash();
    if (!ch.custom && !SQ.reduced && (opts.play || opts.t == null)) SQ.start();
  };
  SQ.step = (d) => { const c = SQ.chapters[SQ.cur.index + d]; if (c) SQ.go(c.id); };

  function readHash() {
    const m = /[#&](?:c|s)=([\w-]+)/.exec(location.hash); const tm = /[&]t=([\d.]+)/.exec(location.hash);
    return { id: m ? m[1] : 'cover', t: tm ? parseFloat(tm[1]) : null };
  }

  /* ---------- boot ---------- */
  SQ.boot = function () {
    buildNav();
    $('menu').onclick = () => $('nav').classList.toggle('open');
    $('main').addEventListener('click', closeNav);
    window.addEventListener('hashchange', () => { const r = readHash(); if (!SQ.cur || r.id !== SQ.cur.id) SQ.go(r.id, { t: r.t }); });
    window.addEventListener('keydown', (e) => {
      const tg = e.target; if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tn = tg.tagName; if (tn === 'INPUT' || tn === 'SELECT' || tn === 'TEXTAREA') return;
      if ((tn === 'BUTTON' || tn === 'SUMMARY') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowRight') { SQ.step(1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { SQ.step(-1); e.preventDefault(); }
      else if (e.key === ' ') { SQ.toggle(); e.preventDefault(); }
      else if (e.key === 'r' || e.key === 'R') SQ.restart();
      else if (e.key === 'Escape') closeNav();
    });
    const r = readHash(); SQ.go(r.id, { t: r.t });
    $('loading').classList.add('done'); setTimeout(() => $('loading').remove(), 400);
  };
})();
