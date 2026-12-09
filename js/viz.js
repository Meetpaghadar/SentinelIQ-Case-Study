/* Reusable visualization + UI components */
(function () {
  'use strict';
  const { h, s, clamp, lerp, seg, ease, esc, fmt } = SQ;
  let uid = 0;

  const KIND = {
    ing: ['--blue', '--blue-soft'], store: ['--slate', '--slate-soft'], retr: ['--teal', '--teal-soft'], trust: ['--violet', '--violet-soft'],
    gov: ['--amber', '--amber-soft'], io: ['--ink2', '--paper'], bad: ['--red', '--red-soft'], good: ['--green', '--green-soft'],
  };
  const col = (k) => `var(${(KIND[k] || KIND.io)[0]})`;
  const soft = (k) => `var(${(KIND[k] || KIND.io)[1]})`;

  /* SVG scaffold with arrow marker */
  function svgBox(w, hgt, opts = {}) {
    const id = 'ar' + ++uid;
    const root = s('svg', { viewBox: `0 0 ${w} ${hgt}`, class: 'dg', role: 'img', 'aria-label': opts.label || 'Diagram', preserveAspectRatio: 'xMidYMid meet' });
    const defs = s('defs', {}, s('marker', { id, viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', style: 'fill:var(--ink2)' })),
      s('marker', { id: id + 'g', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', style: 'fill:var(--teal)' })));
    root.append(defs); root.style.setProperty('--vw', w + 'px');
    return { svg: root, arrow: `url(#${id})`, arrowT: `url(#${id}g)` };
  }

  /* Node: rounded rect + kind strip + label. status: impl | design | sim */
  function node(g, o) {
    const k = o.kind || 'io', st = o.status || 'impl';
    const grp = s('g', { class: o.onclick ? 'clickable' : '', transform: `translate(${o.x},${o.y})`, tabindex: o.onclick ? 0 : null, role: o.onclick ? 'button' : null, 'aria-label': o.label });
    const dash = st === 'design' ? '5 3' : st === 'sim' ? '2 3' : null;
    const stroke = st === 'design' ? 'var(--amber)' : st === 'sim' ? 'var(--slate)' : col(k);
    const fill = st === 'design' ? 'var(--amber-soft)' : st === 'sim' ? 'var(--slate-soft)' : soft(k);
    const rect = s('rect', { class: 'nd', width: o.w, height: o.h, rx: 5, style: `fill:${fill};stroke:${stroke};stroke-width:1.4;${dash ? `stroke-dasharray:${dash}` : ''}` });
    grp.append(rect, s('rect', { x: 0, y: 0, width: 4, height: o.h, rx: 2, style: `fill:${col(k)}` }));
    const lines = String(o.label).split('\n');
    const base = o.sub ? o.h / 2 - 3 : o.h / 2 + 4;
    lines.forEach((t, i) => grp.append(s('text', { x: 12, y: base + (i - (lines.length - 1) / 2) * 13 - (o.sub ? (lines.length - 1) * 0 : 0), class: 'b', style: 'font-size:11.5px' }, t)));
    if (o.sub) grp.append(s('text', { x: 12, y: o.h / 2 + 11, class: 'xs' }, o.sub));
    if (o.onclick) { grp.addEventListener('click', o.onclick); grp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.onclick(e); } }); }
    g.append(grp); grp._rect = rect; grp._stroke = stroke; grp._fill = fill;
    return grp;
  }
  function edge(g, x1, y1, x2, y2, o = {}) {
    const p = s('path', { d: o.d || `M${x1},${y1} L${x2},${y2}`, style: `fill:none;stroke:${o.color || 'var(--ink2)'};stroke-width:${o.w || 1.2};${o.dash ? 'stroke-dasharray:' + o.dash : ''};opacity:${o.op == null ? 0.75 : o.op}`, 'marker-end': o.arrow || null });
    g.append(p); return p;
  }
  const text = (g, x, y, t, cls, extra) => { const e = s('text', { x, y, class: cls || '', ...(extra || {}) }, t); g.append(e); return e; };
  const pathLen = (p) => p.getTotalLength();

  /* ----- UI controls ----- */
  const UI = {
    slider(label, min, max, step, val, f, cb) {
      const v = h('span', { class: 'val' }, f ? f(val) : val);
      const inp = h('input', { type: 'range', min, max, step, value: val, 'aria-label': label });
      inp.addEventListener('input', () => { const x = parseFloat(inp.value); v.textContent = f ? f(x) : x; cb(x); });
      const el = h('label', {}, label, inp, v); el.set = (x) => { inp.value = x; v.textContent = f ? f(x) : x; }; el.input = inp; return el;
    },
    seg(opts, val, cb, label) {
      const el = h('div', { class: 'seg', role: 'group', 'aria-label': label || 'Options' });
      const btns = opts.map((o) => { const b = h('button', { type: 'button', class: o.v === val ? 'on' : '', 'aria-pressed': o.v === val, onclick: () => { el.set(o.v); cb(o.v); } }, o.l); b._v = o.v; el.append(b); return b; });
      el.set = (v) => btns.forEach((b) => { const on = b._v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      return el;
    },
    select(opts, val, cb, label) {
      const el = h('select', { class: 'sel', 'aria-label': label || 'Select' }, opts.map((o) => h('option', { value: o.v, selected: o.v === val ? '' : null }, o.l)));
      el.addEventListener('change', () => cb(el.value)); return el;
    },
    toggle(label, val, cb) {
      const inp = h('input', { type: 'checkbox', checked: val ? '' : null }); inp.addEventListener('change', () => cb(inp.checked));
      return h('label', {}, inp, label);
    },
    controls(...c) { return h('div', { class: 'controls' }, c); },
    chips(list, cls) { return list.map((x) => h('span', { class: 'chip ' + (cls || '') }, x)); },
    tag(t, cls) { return h('span', { class: 'tag ' + (cls || '') }, t); },
    panel(title, ...c) { return h('div', { class: 'panel' }, title ? h('h4', {}, title) : null, c); },
    kv(obj) { const dl = h('dl', { class: 'kv' }); for (const k in obj) dl.append(h('dt', {}, k), h('dd', {}, obj[k])); return dl; },
  };

  /* ----- table ----- */
  function table(cols, rows, o = {}) {
    const t = h('table', { class: 't' });
    t.append(h('thead', {}, h('tr', {}, cols.map((c) => h('th', { class: c.num ? 'num' : '' }, c.l)))));
    const tb = h('tbody'); rows.forEach((r) => { const tr = h('tr', { class: r._cls || '' }, cols.map((c) => h('td', { class: c.num ? 'num' : '' }, c.f ? c.f(r) : r[c.k]))); tb.append(tr); });
    t.append(tb); return h('div', { class: 'scroll' }, t);
  }

  /* ----- charts ----- */
  function barChart(o) {
    const W = o.w || 520, H = o.h || 240, m = { l: o.horizontal ? 118 : 40, r: 18, t: 14, b: o.horizontal ? 24 : 54 };
    const { svg } = svgBox(W, H, { label: o.label || 'Bar chart' });
    const max = o.max || Math.max(...o.data.map((d) => d.v)) * 1.12;
    const gx = s('g'); svg.append(gx);
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    if (o.horizontal) {
      const bh = ih / o.data.length;
      for (let i = 0; i <= 4; i++) { const x = m.l + (iw * i) / 4; gx.append(s('line', { x1: x, x2: x, y1: m.t, y2: m.t + ih, style: 'stroke:var(--line2)' })); text(gx, x, H - 8, fmt((max * i) / 4, o.dec || 0), 'xs', { 'text-anchor': 'middle' }); }
      o.data.forEach((d, i) => { const y = m.t + i * bh; text(gx, m.l - 8, y + bh / 2 + 4, d.l, 'sm', { 'text-anchor': 'end' });
        const w = (d.v / max) * iw; gx.append(s('rect', { x: m.l, y: y + 5, width: w, height: bh - 10, rx: 2, style: `fill:${d.c || 'var(--teal)'};opacity:${d.dim ? 0.35 : 1}` }));
        text(gx, m.l + w + 5, y + bh / 2 + 4, (o.pre || '') + fmt(d.v, o.dec || 0) + (o.unit || ''), 'sm m'); });
    } else {
      const bw = iw / o.data.length;
      for (let i = 0; i <= 4; i++) { const y = m.t + ih - (ih * i) / 4; gx.append(s('line', { x1: m.l, x2: W - m.r, y1: y, y2: y, style: 'stroke:var(--line2)' })); text(gx, m.l - 6, y + 3, fmt(((o.min || 0) + (max - (o.min || 0)) * i / 4), o.dec || 0), 'xs', { 'text-anchor': 'end' }); }
      o.data.forEach((d, i) => { const x = m.l + i * bw; const hh = ((d.v - (o.min || 0)) / (max - (o.min || 0))) * ih;
        gx.append(s('rect', { x: x + bw * 0.18, y: m.t + ih - hh, width: bw * 0.64, height: hh, rx: 2, style: `fill:${d.c || 'var(--teal)'};opacity:${d.dim ? 0.35 : 1}` }));
        text(gx, x + bw / 2, m.t + ih - hh - 5, fmt(d.v, o.dec || 0) + (o.unit || ''), 'sm m', { 'text-anchor': 'middle' });
        const words = d.l.split(' '); words.forEach((wd, k) => text(gx, x + bw / 2, H - m.b + 15 + k * 12, wd, 'xs', { 'text-anchor': 'middle' })); });
    }
    return svg;
  }

  function scatter(o) {
    const W = o.w || 520, H = o.h || 300, m = { l: 52, r: 20, t: 16, b: 42 };
    const { svg } = svgBox(W, H, { label: o.label || 'Scatter plot' });
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const X = (v) => m.l + ((v - o.xmin) / (o.xmax - o.xmin)) * iw, Y = (v) => m.t + ih - ((v - o.ymin) / (o.ymax - o.ymin)) * ih;
    const g = s('g'); svg.append(g);
    for (let i = 0; i <= 4; i++) { const xv = o.xmin + ((o.xmax - o.xmin) * i) / 4, yv = o.ymin + ((o.ymax - o.ymin) * i) / 4;
      g.append(s('line', { x1: X(xv), x2: X(xv), y1: m.t, y2: m.t + ih, style: 'stroke:var(--line2)' }), s('line', { x1: m.l, x2: m.l + iw, y1: Y(yv), y2: Y(yv), style: 'stroke:var(--line2)' }));
      text(g, X(xv), H - m.b + 14, fmt(xv, o.xdec || 0), 'xs', { 'text-anchor': 'middle' }); text(g, m.l - 6, Y(yv) + 3, fmt(yv, o.ydec || 0), 'xs', { 'text-anchor': 'end' }); }
    text(g, m.l + iw / 2, H - 6, o.xlabel || '', 'sm', { 'text-anchor': 'middle' });
    const yl = text(g, 12, m.t + ih / 2, o.ylabel || '', 'sm', { 'text-anchor': 'middle', transform: `rotate(-90 12 ${m.t + ih / 2})` });
    (o.lines || []).forEach((l) => g.append(s('line', { x1: X(l.x1), y1: Y(l.y1), x2: X(l.x2), y2: Y(l.y2), style: 'stroke:var(--mute);stroke-dasharray:4 3' })));
    const pts = o.points.map((p) => { const c = s('g', { class: o.onclick ? 'clickable' : '', transform: `translate(${X(p.x)},${Y(p.y)})` });
      c.append(s('circle', { r: p.r || 6, style: `fill:${p.c || 'var(--teal)'};stroke:#fff;stroke-width:1.5;opacity:${p.dim ? 0.45 : 1}` }));
      if (p.l) text(c, 9, 4, p.l, 'sm'); if (o.onclick) c.addEventListener('click', () => o.onclick(p)); g.append(c); return c; });
    svg._pts = pts; svg._X = X; svg._Y = Y; return svg;
  }

  /* Animated ranked-row list. items: [{id, text, score}] -> positions by order array of ids */
  function rankList(items, o = {}) {
    const rh = o.rowH || 38; const el = h('div', { class: 'rows', style: { height: items.length * rh + 'px' } });
    const rows = {};
    items.forEach((it) => { const r = h('div', { class: 'rrow', style: { height: rh - 5 + 'px' } }, h('span', { class: 'rk' }), h('span', { class: 'id' }, it.id), h('span', { class: 'tx', title: it.text }, it.text), h('span', { class: 'sc' }));
      el.append(r); rows[it.id] = r; });
    el.setOrder = (order, labels = {}, cls = {}) => { order.forEach((id, i) => { const r = rows[id]; if (!r) return; r.style.transform = `translateY(${i * rh}px)`; r.firstChild.textContent = labels[id] && labels[id].rk != null ? labels[id].rk : i + 1;
      r.lastChild.textContent = labels[id] && labels[id].sc != null ? labels[id].sc : ''; r.className = 'rrow ' + (cls[id] || ''); }); Object.keys(rows).forEach((id) => { if (!order.includes(id)) { rows[id].className = 'rrow out'; rows[id].style.transform = `translateY(${order.length * rh}px)`; rows[id].lastChild.textContent = ''; } }); };
    el.rows = rows; return el;
  }

  /* Gantt-ish horizontal timeline */
  function gantt(o) {
    const W = o.w || 700, rowH = o.rowH || 30, m = { l: o.ml || 150, r: 20, t: 10, b: 30 }; const H = m.t + m.b + o.rows.length * rowH;
    const { svg } = svgBox(W, H, { label: o.label || 'Timeline' }); const g = s('g'); svg.append(g);
    const iw = W - m.l - m.r; const X = (v) => m.l + (v / o.max) * iw;
    for (let i = 0; i <= 5; i++) { const v = (o.max * i) / 5; g.append(s('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, style: 'stroke:var(--line2)' })); text(g, X(v), H - 10, fmt(v / (o.div || 1), o.dec || 0) + (o.unit || ''), 'xs', { 'text-anchor': 'middle' }); }
    const bars = o.rows.map((r, i) => { const y = m.t + i * rowH; text(g, m.l - 8, y + rowH / 2 + 4, r.l, 'sm', { 'text-anchor': 'end' });
      const rect = s('rect', { x: X(r.s), y: y + 5, width: Math.max(1.5, X(r.s + r.d) - X(r.s)), height: rowH - 10, rx: 2, style: `fill:${r.c || 'var(--teal)'};opacity:${r.dim ? 0.5 : 1}` }); g.append(rect);
      const lab = text(g, X(r.s + r.d) + 5, y + rowH / 2 + 4, r.t || '', 'sm m'); return { rect, lab, r, X }; });
    svg._bars = bars; svg._X = X; svg._g = g; svg._m = m; svg._H = H; return svg;
  }


  /* Document sheet icon: a page with a title bar, text lines and optional stamp */
  function sheet(g, o) {
    const w = o.w || 96, hh = o.h || 124; const grp = s('g', { transform: `translate(${o.x},${o.y})`, class: o.onclick ? 'clickable' : '', tabindex: o.onclick ? 0 : null, role: o.onclick ? 'button' : null, 'aria-label': o.label || o.title });
    const stroke = o.stroke || 'var(--line)';
    grp.append(s('path', { d: `M0,0 H${w - 14} L${w},14 V${hh} H0 Z`, style: `fill:#fff;stroke:${stroke};stroke-width:${o.sw || 1.2}` }), s('path', { d: `M${w - 14},0 V14 H${w}`, style: `fill:var(--bg);stroke:${stroke};stroke-width:1` }));
    grp.append(s('rect', { x: 8, y: 10, width: w - 30, height: 7, rx: 2, style: `fill:${o.accent || 'var(--ink2)'};opacity:.85` }));
    const n = o.lines || 6; for (let i = 0; i < n; i++) { const lw = (w - 18) * (i % 3 === 2 ? 0.6 : i % 2 ? 0.85 : 1); grp.append(s('rect', { x: 8, y: 26 + i * 9, width: lw, height: 4, rx: 2, style: 'fill:var(--line)' })); }
    if (o.band) grp.append(s('rect', { x: 0, y: hh - 8, width: w, height: 8, style: `fill:${o.band}` }));
    if (o.stamp) grp.append(s('g', { transform: `translate(${w / 2},${hh / 2 + 6}) rotate(-14)` }, s('rect', { x: -w * 0.42, y: -9, width: w * 0.84, height: 18, rx: 3, style: `fill:#fff;fill-opacity:.85;stroke:${o.stampColor || 'var(--red)'};stroke-width:1.6` }), s('text', { x: 0, y: 4, 'text-anchor': 'middle', style: `font-size:9px;font-weight:700;letter-spacing:.08em;fill:${o.stampColor || 'var(--red)'}` }, o.stamp)));
    if (o.title) grp.append(s('text', { x: w / 2, y: hh + 15, 'text-anchor': 'middle', class: 'sm b', style: 'font-size:10.5px' }, o.title));
    if (o.onclick) { grp.addEventListener('click', o.onclick); grp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.onclick(e); } }); }
    g.append(grp); return grp;
  }


  /* Wrapped multi-line text. Returns the <text> element. */
  function wrap(str, n) { const words = String(str).split(' '); const out = []; let cur = ''; words.forEach((w) => { if ((cur + ' ' + w).trim().length > n) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; }
  function tw(g, x, y, str, n, cls, lh, extra) { const e = s('text', { x, y, class: cls || '', ...(extra || {}) }); wrap(str, n).forEach((ln, i) => e.append(s('tspan', { x, dy: i ? (lh || 13) : 0 }, ln))); g.append(e); return e; }
  /* Rubber stamp */
  function stamp(g, x, y, w, str, color, rot) { const gr = s('g', { transform: `translate(${x},${y}) rotate(${rot == null ? -10 : rot})` }, s('rect', { x: -w / 2, y: -10, width: w, height: 20, rx: 3, style: `fill:#fff;fill-opacity:.9;stroke:${color};stroke-width:1.7` }), s('text', { x: 0, y: 4, 'text-anchor': 'middle', style: `font-size:10px;font-weight:700;letter-spacing:.07em;fill:${color}` }, str)); g.append(gr); return gr; }

  /* Compact HTML horizontal bars: rows [{l, v, c, t}] */
  function hbars(rows, o = {}) {
    const max = o.max || Math.max(...rows.map((r) => r.v)); const el = h('div', { class: 'hbars' });
    rows.forEach((r) => { const w = Math.max(r.v > 0 ? 0.6 : 0, (r.v / max) * 100); el.append(h('div', { class: 'hb' }, h('span', { class: 'hl' }, r.l), h('span', { class: 'ht' }, h('i', { style: { width: w + '%', background: r.c || 'var(--teal)' } })), h('span', { class: 'hv' }, r.t != null ? r.t : fmt(r.v, o.dec || 0) + (o.unit || '')))); });
    return el;
  }

  /* SHA-256 (hex) of a string, synchronous */
  function sha256(str) {
    let ascii = unescape(encodeURIComponent(String(str)));
    const rr = (v, a) => (v >>> a) | (v << (32 - a)); let result = ''; const words = []; const bl = ascii.length * 8;
    let hash = (sha256.h = sha256.h || []); const k = (sha256.k = sha256.k || []); let pc = k.length; const comp = {};
    for (let c = 2; pc < 64; c++) { if (!comp[c]) { for (let i = 0; i < 313; i += c) comp[i] = c; hash[pc] = (Math.pow(c, 0.5) * 4294967296) | 0; k[pc++] = (Math.pow(c, 1 / 3) * 4294967296) | 0; } }
    ascii += '\x80'; while (ascii.length % 64 - 56) ascii += '\x00';
    for (let i = 0; i < ascii.length; i++) { const j = ascii.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = (bl / Math.pow(2, 32)) | 0; words[words.length] = bl;
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, (j += 16)); const old = hash; hash = hash.slice(0, 8);
      for (let i = 0; i < 64; i++) { const w15 = w[i - 15], w2 = w[i - 2]; const a = hash[0], e = hash[4];
        const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + k[i] + (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0; }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    for (let i = 0; i < 8; i++) for (let j = 3; j + 1; j--) { const b = (hash[i] >> (j * 8)) & 255; result += (b < 16 ? 0 : '') + b.toString(16); }
    return result;
  }
  /* Tabbed section host. defs: [{id,label,beats,dur,mount(body)->{tick(t)}}] */
  function tabbed(inner, defs, start) {
    let cur = start || defs[0].id, inst = {}; const body = h('div', { class: 'tabbody' });
    const mountCur = (restart) => { const d = defs.find((x) => x.id === cur); body.innerHTML = ''; inst = d.mount(body) || {}; if (SQ.setBeats && d.beats) SQ.setBeats(d.beats, d.dur || 20); if (restart) { SQ.setT(0); if (!SQ.reduced) SQ.start(); else SQ.setT(1); } else SQ.redraw(); };
    const seg = UI.seg(defs.map((d) => ({ v: d.id, l: d.label })), cur, (v) => { cur = v; mountCur(true); }, 'Section');
    inner.append(h('div', { class: 'controls tabs' }, seg), body);
    setTimeout(() => mountCur(false), 0);
    return { tick(t) { if (inst.tick) inst.tick(t); }, go(id) { cur = id; seg.set(id); mountCur(true); } };
  }

  window.Viz = { sha256, tabbed, hbars, wrap, tw, stamp, sheet,  svgBox, node, edge, text, pathLen, KIND, col, soft, barChart, scatter, rankList, gantt, table };
  window.UI = UI;
})();
