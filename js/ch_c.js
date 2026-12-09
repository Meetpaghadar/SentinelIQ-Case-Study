/* Chapters 7–9 */
(function () {
  'use strict';
  const { h, s, seg, ease, lerp, fmt } = SQ; const V = Viz; const A = SQ.add; const B = K.B; const R = SQ.REAL, Q = SQ.REAL2;
  const evi = (title, o) => Object.assign({ title }, o);
  const ST = R.stages;

  /* ================= 7. HYBRID RETRIEVAL ================= */
  const CH = { c1: 'Policy v3 · MFA mandatory', c2: 'Policy v2 · MFA for admins', c3: 'Access review procedure', c4: 'Incident response plan', c5: 'VPN requirements', c6: 'Password standard', c7: 'MFA FAQ', c8: 'AUD-2026-014 scope', c9: 'Finding F001' };
  const DENSE = ['c1', 'c7', 'c2', 'c3', 'c5', 'c9'], SPARSE = ['c8', 'c1', 'c2', 'c6', 'c4', 'c3'];
  A({
    id: 'hybrid', group: K.GROUPS[3], title: 'Hybrid Retrieval & Ranking Intelligence', nav: 'Hybrid Retrieval & Ranking', pills: ['meas', 'sim', 'calc', 'prop'],
    hook: 'Dense and sparse in parallel, fused by rank, reranked for precision, measured against alternatives.', dur: 24,
    lede: 'No single retriever wins every question. SentinelIQ fuses a dense and a sparse list by rank, expands to parent context, and reranks. Then it asks the engineering question: which of these steps earned its latency?',
    scope: { v: 'dense + sparse + reciprocal rank fusion (k = 60), parent expansion, LLM reranker, 5-configuration ablation on 44 questions', p: 'BGE cross-encoder reranker, parallel dense/sparse execution, multi-vector and multimodal retrieval (projected from measured stage latencies, not benchmarked)' },
    beats: B(['Two ranked lists, one fused order.', 'The reranker dominates latency.', 'Query rewriting did not help on this benchmark.', 'Retrieval is scored by recall, rank and gain.']),
    build(inner) {
      const defs = [
        { id: 'pipe', label: 'Pipeline & fusion', dur: 18, beats: B(['Dense and sparse each return a ranked list.', 'RRF scores each chunk by its ranks: 1/(k + rank).', 'k controls how much top ranks dominate.']),
          mount(body) {
            let k = 60; const out = h('div');
            const draw = () => { const ids = [...new Set([...DENSE, ...SPARSE])]; const sc = ids.map((id) => { const d = DENSE.indexOf(id), sp = SPARSE.indexOf(id); return { id, d, sp, v: (d >= 0 ? 1 / (k + d + 1) : 0) + (sp >= 0 ? 1 / (k + sp + 1) : 0) }; }).sort((a, b) => b.v - a.v);
              out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Fused rank', 'Chunk', 'Dense rank', 'Sparse rank', 'RRF score'].map((x, i) => h('th', { class: i > 1 ? 'n' : '' }, x)))), h('tbody', {}, sc.map((r, i) => h('tr', { class: i < 3 ? 'rowhl' : '' }, h('td', {}, i + 1), h('td', {}, CH[r.id]), h('td', { class: 'n' }, r.d >= 0 ? r.d + 1 : '—'), h('td', { class: 'n' }, r.sp >= 0 ? r.sp + 1 : '—'), h('td', { class: 'n' }, r.v.toFixed(4)))))),
                h('p', { class: 'mini2', style: { marginTop: '6px' } }, 'Order of the full pipeline: embed query → dense ∥ sparse (today sequential) → RRF → parent expansion → rerank → context → generate. “Policy v3” ranks first because both retrievers placed it high, though neither placed it first on both lists.'));
            };
            const sl = UI.slider('RRF constant k (SentinelIQ uses 60)', 1, 100, 1, k, null, (x) => { k = x; draw(); }); body.append(sl, out); draw();
            return { tick(t) { k = Math.round(lerp(1, 100, ease(t))); sl.set(k); draw(); } };
          } },
        { id: 'lat', label: 'Latency model', dur: 20, beats: B(['Measured: stages run one after another, 5,192.82 ms.', 'Run dense and sparse in parallel: save the shorter one, 415.30 ms.', 'Swap the 2,467 ms LLM reranker for a cross-encoder: assumed 300 ms.', 'Projected: 2,610.26 ms. A projection, not a measurement.']),
          mount(body) {
            let par = false, rr = 2467.26; const host = h('div'); const txt = h('div');
            const draw = () => { const dn = ST.average_dense, sp = ST.average_sparse, pe = ST.average_parent_expansion, fu = ST.average_fusion, ge = ST.average_generation;
              const rows = []; let c = 0; const add = (l, d, col, t) => { rows.push({ l, s: c, d, c: col, t: t || d.toFixed(0) + ' ms' }); };
              if (par) { rows.push({ l: 'Dense', s: 0, d: dn, c: 'var(--blue)', t: dn.toFixed(0) + ' ms' }); rows.push({ l: 'Sparse', s: 0, d: sp, c: 'var(--blue)', t: sp.toFixed(0) + ' ms' }); c = Math.max(dn, sp); } else { add('Dense', dn, 'var(--blue)'); c += dn; add('Sparse', sp, 'var(--blue)'); c += sp; }
              add('Fusion + parent', fu + pe, 'var(--slate)', (fu + pe).toFixed(1) + ' ms'); c += fu + pe; add('Rerank', rr, 'var(--amber)'); c += rr; add('Generation', ge, 'var(--violet)'); c += ge;
              const total = ST.average_total_rag - (par ? Math.min(dn, sp) : 0) - (ST.average_rerank - rr); host.innerHTML = ''; host.append(V.gantt({ rows, max: 5600, div: 1, unit: '', w: 720, ml: 120, label: 'Latency timeline' }));
              txt.innerHTML = ''; txt.append(h('p', {}, h('b', {}, `Total ${fmt(total, 2)} ms`), ` (${(100 * (1 - total / ST.average_total_rag)).toFixed(1)}% below the measured 5,192.82 ms). `, par || rr !== ST.average_rerank ? h('span', { class: 'pill2 v' }, 'projection') : h('span', { class: 'pill2 g' }, 'measured')), K.code('T = 5192.82 − (2467.26 − T_rerank) − min(T_dense, T_sparse)\n  = 5192.82 − (2467.26 − 300) − 415.30 = 2610.26 ms     (T_rerank = 300 ms assumed)'));
            };
            body.append(UI.controls(UI.toggle('Dense ∥ sparse in parallel', false, (v) => { par = v; draw(); }), UI.slider('Reranker latency (assumption)', 100, 2467.26, 1, rr, (x) => fmt(x, 0) + ' ms', (x) => { rr = x; draw(); })), host, txt); draw();
            return { tick(t) { par = t > 0.3; rr = t > 0.55 ? 300 : ST.average_rerank; const cb = body.querySelector('input[type=checkbox]'); if (cb) cb.checked = par; const sl = body.querySelector('input[type=range]'); if (sl) { sl.value = rr; sl.nextSibling.textContent = fmt(rr, 0) + ' ms'; } draw(); } };
          } },
        { id: 'abl', label: 'Ablation', dur: 18, beats: B(['Five configurations on the same 44 questions.', 'Every rewriting variant scored lower than the plain hybrid baseline.', 'And each cost more latency.']),
          mount(body) {
            const rows = R.ablation, b = rows[0]; const tb = h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Configuration', 'Correct', 'Accuracy', 'Δ vs baseline', 'Latency', 'Δ latency'].map((x, i) => h('th', { class: i > 0 ? 'n' : '' }, x)))), h('tbody', {}, rows.map((r) => h('tr', { class: r.key === 'baseline' ? 'rowhl' : '' }, h('td', {}, r.name), h('td', { class: 'n' }, r.passed + '/' + r.total), h('td', { class: 'n' }, r.acc.toFixed(2) + '%'), h('td', { class: 'n' }, r.key === 'baseline' ? '—' : (r.acc - b.acc).toFixed(2) + ' pp'), h('td', { class: 'n' }, fmt(r.lat) + ' ms'), h('td', { class: 'n' }, r.key === 'baseline' ? '—' : '+' + ((r.lat / b.lat - 1) * 100).toFixed(1) + '%')))));
            body.append(tb, V.hbars(rows.map((r) => ({ l: r.name, v: r.lat, t: fmt(r.lat) + ' ms', c: r.key === 'baseline' ? 'var(--teal)' : 'var(--amber)' })), { max: 9500 }),
              K.note('<b>Honest reading.</b> One question is 2.27 percentage points, so the gaps between rewriting variants (1–2 questions) are within what a single run on 44 questions can show. What the run does support: <i>none of the four variants beat the baseline, and all cost 14% to 80% more latency</i>. Query expansion is therefore disabled by default. Metrics are document-level; citation coverage is not claim-level.'));
            return { tick(t) { K.rev([...tb.querySelectorAll('tbody tr')], t, 0, 0.7); } };
          } },
        { id: 'met', label: 'Metrics workbench', dur: 14, beats: B(['Mark which results are relevant.', 'Recall asks how many relevant items were found.', 'MRR and nDCG reward ranking them first.']),
          mount(body) {
            const rel = [true, false, true, false, false, false]; let total = 3; const out = h('div');
            const draw = () => { const n = rel.slice(0, 5).filter(Boolean).length; const rec = n / total; const fr = rel.findIndex(Boolean); const mrr = fr < 0 ? 0 : 1 / (fr + 1); const dcg = rel.slice(0, 5).reduce((a, r, i) => a + (r ? 1 / Math.log2(i + 2) : 0), 0); const idcg = Array.from({ length: Math.min(total, 5) }, (_, i) => 1 / Math.log2(i + 2)).reduce((a, b) => a + b, 0);
              out.innerHTML = ''; out.append(V.hbars([{ l: 'Recall@5', v: rec * 100, t: rec.toFixed(3) }, { l: 'Precision@5', v: n / 5 * 100, t: (n / 5).toFixed(2) }, { l: 'MRR', v: mrr * 100, t: mrr.toFixed(3) }, { l: 'nDCG@5', v: (idcg ? dcg / idcg : 0) * 100, t: (idcg ? dcg / idcg : 0).toFixed(3) }], { max: 100 }), h('p', { class: 'mini2' }, 'Baseline measured on 44 questions: Recall@5 0.9487 · MRR 1.00 · nDCG@5 0.9603 (document level).'));
            };
            const row = h('div', { class: 'lane' }, rel.map((r, i) => h('label', { class: 'st' }, h('input', { type: 'checkbox', checked: r || null, onchange: (e) => { rel[i] = e.target.checked; draw(); } }), ' rank ' + (i + 1))));
            body.append(row, UI.slider('Relevant documents in corpus', 1, 6, 1, total, null, (x) => { total = x; draw(); }), out); draw();
            return { tick() {} };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Rewriting and expansion variants', { m: 'Accuracy and mean latency per configuration', b: 'Hybrid baseline: 37/44 (84.09%), 5,193 ms', c: 'Query rewrite · multi-query · HyDE · RAG Fusion', r: 'Rewrite 35/44 (79.55%, 5,933 ms) · multi 36/44 (81.82%, 8,428) · HyDE 35/44 (79.55%, 8,203) · RAG Fusion 35/44 (79.55%, 9,328)', n: '44 questions × 5 configs = 220 evaluations, single run', t: 'Gaps are 1–2 questions; no confidence interval', d: 'Keep the baseline; expansion off by default' }),
      evi('LLM reranker: where the time goes', { m: 'Mean stage latency', b: 'Rerank 2,467.26 ms of 5,192.82 (47.5%)', c: 'Proposed: BGE cross-encoder, assumed 300 ms', r: 'Projection 2,610.26 ms (−49.7%) with parallel dense/sparse; unmeasured quality', n: '44 queries for stage means; none for the cross-encoder', t: 'Local model must be hosted; quality may differ from the LLM reranker', d: 'Benchmark behind a flag against 37/44 and Recall@5 0.9487 before adopting' }),
      evi('Parallel dense and sparse', { m: 'Dense 415.30 ms, sparse 555.18 ms, run sequentially', b: '970.48 ms combined', c: 'Run concurrently', r: 'Projected 555.18 ms; saves 415.30 ms (8.0% of total)', n: 'Analytical from stage means', t: 'Two database connections in flight; no accuracy change expected', d: 'Cheap, correctness-neutral win: do it first' }),
      evi('Baseline resource use', { m: 'API calls and tokens', b: '—', c: '—', r: '44 embedding, 44 generation, 44 reranker calls; 62,498 input and 6,508 output tokens', n: '44 questions', t: 'Reranker calls scale with candidates; provider cost telemetry is incomplete', d: 'Track tokens per stage before optimising cost' }),
    ],
    story: { problem: 'Teams add retrievers, rewriters and rerankers because each sounds smarter, without checking which one pays for its latency.', idea: 'Fuse by rank, measure every variant against a plain baseline, and use stage timings to decide where to optimise.', result: 'The simplest configuration won on accuracy; the reranker is where almost half the latency lives.' },
    math: [{ eq: 'RRF(d) = Σ_r 1 / (k + rank_r(d)),  k = 60', title: 'Reciprocal rank fusion', why: 'Rank-only, so no score calibration is needed.' }, { eq: 'nDCG@k = DCG@k / IDCG@k,  DCG = Σ rel_i / log₂(i+1)', title: 'Ranking gain', why: 'Rewards putting relevant items first.' }, { eq: 'T = T₀ − (T_rr − T′_rr) − min(T_dense, T_sparse)', title: 'Latency projection', why: 'Parallel stages cost the maximum, not the sum.' }],
    deeper: '<pre class="code">async def retrieve(q):                      # proposed\n    qv = await embed(q)\n    dense, sparse = await gather(dense_search(qv), sparse_search(q))\n    fused = rrf(dense, sparse, k=60)\n    parents = expand_parents(fused[:N])\n    return cross_encoder_rerank(q, parents)[:top_k]   # BGE-class, benchmark first</pre><p>Multi-vector and multimodal retrieval (late-interaction, page-image embeddings) are cited research directions only.</p>',
    refs: ['rrf', 'bm25', 'nogueira-bert', 'bge', 'colpali', 'lewis-rag'],
  });

  /* ================= 8. BEYOND VECTOR SEARCH ================= */
  const VERS = [{ v: 1, f: 2019, u: 2025 }, { v: 2, f: 2025, u: 2026 }, { v: 3, f: 2026, u: null }];
  const NODES = { aud: ['Audit AUD-2026-014', 0, 115], gw: ['Payment Gateway', 210, 70], pol: ['Access Policy v3', 210, 190], pt: ['Payments Team', 420, 5], f1: ['Finding F001', 420, 85], f2: ['Finding F002', 420, 170], st: ['Security Team', 420, 250] };
  const EDGES = [['aud', 'gw', 'AUDITS'], ['aud', 'pol', 'ASSESSES'], ['gw', 'pt', 'OWNED_BY'], ['f1', 'gw', 'ASSESSES'], ['f1', 'pol', 'SUPPORTED_BY'], ['f2', 'pol', 'ASSESSES'], ['f2', 'st', 'OWNED_BY']];
  function interp(q) {
    let n = q.toLowerCase().split(/\s+/).filter(Boolean).join(' ').replace(/[ ?.]+$/, ''); let audit = null; const am = / for audit (aud-\d{4}-\d{3,12})$/.exec(n); if (am) { audit = am[1].toUpperCase(); n = n.slice(0, am.index); }
    const m = /^(how many|count|list|show) (?:(open|closed) )?(?:(critical|high|medium|low) )?(?:(overdue) )?(?:audit )?findings(?: are there| are open| are closed| are critical| by severity)?$/.exec(n); if (!m) return { err: 'Unsupported structured query' };
    let [, op, status, sev, od] = m; if (n.endsWith(' are open')) { if (status && status !== 'open') return { err: 'Conflicting status' }; status = 'open'; } else if (n.endsWith(' are closed')) { if (status && status !== 'closed') return { err: 'Conflicting status' }; status = 'closed'; } else if (n.endsWith(' are critical')) { if (sev && sev !== 'critical') return { err: 'Conflicting severity' }; sev = 'critical'; }
    if (od) { if (status === 'closed') return { err: 'Conflicting overdue status' }; status = 'open'; }
    return { op: op === 'count' || op === 'how many' ? 'count' : 'list', status, sev, od: !!od, audit };
  }
  A({
    id: 'beyond', group: K.GROUPS[3], title: 'Beyond Vector Search', nav: 'Beyond Vector Search', pills: ['meas', 'sim', 'prop'],
    hook: 'Time, relationships and records need their own retrieval strategies.', dur: 24,
    lede: 'Some questions are about when, who is connected to whom, or how many. Similarity search answers none of them reliably. SentinelIQ routes these to temporal, graph and structured strategies, each returning evidence in the same canonical form.',
    scope: { v: 'temporal version resolution, bounded graph traversal (depth 1–3), restricted structured query over audit findings; database validation 29/29 and live 17/19', p: 'corpus-wide graph communities and graph-vector hybrid ranking; broader structured vocabulary' },
    beats: B(['Time: which edition applied?', 'Graph: who is connected to what?', 'Structured: count and list records safely.', 'Pick the strategy by the shape of the question.']),
    build(inner) {
      const defs = [
        { id: 'time', label: 'Temporal', dur: 18, beats: B(['“Now” selects the active version.', '“In 2025” selects the version effective then.', '“Previous” selects the version before the current one.', '“Compare” needs both.']),
          mount(body) {
            const QS = [['Which MFA policy is current?', 'current'], ['Which MFA policy was effective in 2025?', 'asof'], ['What was the previous MFA policy?', 'prev'], ['What changed between previous and current?', 'cmp']]; let qi = 0; const out = h('div');
            const pick = (m) => ({ current: [3], asof: [2], prev: [2], cmp: [2, 3] }[m]);
            const draw = () => { const sel = pick(QS[qi][1]); out.innerHTML = ''; out.append(h('div', { class: 'lane' }, VERS.map((v) => h('div', { class: 'plane', style: { gridTemplateColumns: '1fr', borderLeftColor: sel.includes(v.v) ? 'var(--teal)' : 'var(--line)', background: sel.includes(v.v) ? 'var(--teal-soft)' : '#fff', flex: '1 1 180px' } }, h('b', {}, 'Policy v' + v.v), h('span', { class: 'mini2' }, `${v.f} → ${v.u || 'now'}`), h('span', { class: 'mini2' }, sel.includes(v.v) ? '✓ retrieved' : 'not retrieved')))), K.note(QS[qi][1] === 'prev' ? 'Version selection is solved (database checks pass). The one live failure in 8 was <b>generating</b> an answer about the previous version, not selecting it.' : 'The resolver parses dates, years, “version N”, “previous”, “current” and comparisons, then asks the registry for versions whose status and effective window qualify.')); };
            const sel = UI.select(QS.map((q, i) => ({ v: String(i), l: q[0] })), '0', (v) => { qi = +v; draw(); }, 'Question');
            body.append(sel, out); draw(); return { tick(t) { const i = Math.min(3, Math.floor(t * 4)); if (i !== qi) { qi = i; sel.value = String(i); draw(); } } };
          } },
        { id: 'graph', label: 'Graph', dur: 22, beats: B(['Start from the audit.', 'Depth 1 reaches the system and policy it audits.', 'Depth 2 reaches the owning team and findings.', 'Proposed: rank graph neighbours together with vector similarity.']),
          mount(body) {
            let depth = 1, alpha = 0.5, view = 'local', start = 'aud'; const host = h('div');
            const reach = (d) => { const seen = { [start]: 0 }; let fr = [start]; for (let i = 1; i <= d; i++) { const nx = []; EDGES.forEach(([a, b]) => { [[a, b], [b, a]].forEach(([x, y]) => { if (fr.includes(x) && !(y in seen)) { seen[y] = i; nx.push(y); } }); }); fr = nx; } return seen; };
            const drawLocal = () => { const seen = reach(depth); const { svg } = V.svgBox(560, 300, { label: 'Entity graph' }); const g = s('g'); svg.append(g); const NW = 132, NH = 34;
              const ctr = (id, side) => ({ x: NODES[id][1] + (side === 'r' ? NW : side === 'l' ? 0 : NW / 2), y: NODES[id][2] + NH / 2 });
              EDGES.forEach(([a, b, l]) => { const on = a in seen && b in seen; const fa = NODES[a][1] < NODES[b][1] ? 'r' : 'l', fb = fa === 'r' ? 'l' : 'r'; const p = ctr(a, fa), q = ctr(b, fb); const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
                g.append(s('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, style: `stroke:${on ? 'var(--teal)' : '#CFCBC0'};stroke-width:${on ? 2 : 1.2}` }), s('rect', { x: mx - 38, y: my - 8, width: 76, height: 16, rx: 8, style: `fill:#fff;stroke:${on ? 'var(--teal)' : '#E3DFD3'}` }), s('text', { x: mx, y: my + 3.5, 'text-anchor': 'middle', style: `font-size:9px;fill:${on ? 'var(--teal)' : '#8A8F94'};font-weight:600` }, l)); });
              Object.entries(NODES).forEach(([id, n]) => { const on = id in seen; g.append(s('rect', { x: n[1], y: n[2], width: NW, height: NH, rx: 6, style: `cursor:pointer;fill:${id === start ? 'var(--teal)' : on ? 'var(--teal-soft)' : '#fff'};stroke:${on ? 'var(--teal)' : '#CFCBC0'};stroke-width:${id === start ? 2 : 1}`, onclick: () => { start = id; draw(); } }), s('text', { x: n[1] + NW / 2, y: n[2] + NH / 2 + 4, 'text-anchor': 'middle', style: `font-size:11.5px;pointer-events:none;fill:${id === start ? '#fff' : on ? 'var(--ink)' : '#8A8F94'}` }, n[0])); });
              host.append(UI.slider('Traversal depth (bounded 1–3, default 2)', 1, 3, 1, depth, null, (x) => { depth = x; draw(); }), svg, h('p', { class: 'mini2' }, `Reached ${Object.keys(seen).length - 1} entities from “${NODES[start][0]}” (click any box to change the start). Entity resolution is literal: the question must name the entity the way the data does.`));
            };
            const CANDS = [['Policy v3 clause', 0.82, 1], ['Finding F001 evidence', 0.74, 1], ['Team handbook', 0.88, 0], ['Gateway runbook', 0.7, 2]];
            const drawHyb = () => { const sc = CANDS.map(([n, v, hp]) => ({ n, v, g: 1 / (1 + hp), s: alpha * (1 / (1 + hp)) + (1 - alpha) * v })).sort((a, b) => b.s - a.s);
              host.append(UI.slider('α: weight on graph proximity', 0, 1, 0.05, alpha, null, (x) => { alpha = x; draw(); }), h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Candidate', 'Vector', 'Graph 1/(1+hops)', 'Blended'].map((x, i) => h('th', { class: i ? 'n' : '' }, x)))), h('tbody', {}, sc.map((r) => h('tr', {}, h('td', {}, r.n), h('td', { class: 'n' }, r.v.toFixed(2)), h('td', { class: 'n' }, r.g.toFixed(2)), h('td', { class: 'n' }, r.s.toFixed(3)))))), K.code('score(d) = α · 1/(1 + hops(d, seeds)) + (1 − α) · sim(q, d)\ncommunities: Leiden/Louvain clusters → per-community summaries for corpus-wide questions'));
            };
            const draw = () => { host.innerHTML = ''; host.append(UI.seg([{ v: 'local', l: 'Local traversal (shipped)' }, { v: 'hyb', l: 'Corpus-wide + hybrid ranking (proposed)' }], view, (v) => { view = v; draw(); })); view === 'local' ? drawLocal() : drawHyb(); };
            body.append(host); draw();
            return { tick(t) { if (t < 0.75) { const d = t < 0.5 ? 1 : 2; if (view !== 'local' || d !== depth) { view = 'local'; depth = d; draw(); } } else { const al = Math.round(lerp(0, 1, seg(t, 0.75, 1)) * 20) / 20; if (view !== 'hyb' || al !== alpha) { view = 'hyb'; alpha = al; draw(); } } } };
          } },
        { id: 'sql', label: 'Structured', dur: 18, beats: B(['A question becomes a typed request, not free-form SQL.', 'Unsupported shapes abstain.', 'Execution is read-only, time-limited and capped.']),
          mount(body) {
            const ta = h('input', { class: 'k', value: 'How many overdue critical findings are there for audit AUD-2026-014?' }); const out = h('div');
            const EX = ['How many overdue findings', 'List critical findings by severity', 'Count closed overdue findings', 'What is the average remediation time?'];
            const draw = () => { const r = interp(ta.value); out.innerHTML = ''; if (r.err) out.append(h('p', {}, h('span', { class: 'pill2 r' }, 'abstain'), r.err + '. The restricted vocabulary refuses rather than guesses.')); else out.append(h('p', {}, h('span', { class: 'pill2 g' }, 'typed request')), K.code(`FindingQuery(operation=${r.op}, status=${r.status || 'any'}, severity=${r.sev || 'any'}, overdue=${r.od}, audit=${r.audit || 'any'})\n→ SELECT … FROM audit_findings JOIN chunks … WHERE tenant_id = :t AND <access predicates> AND <version predicates>\n   ${r.audit ? 'AND audit_code = :audit ' : ''}${r.status ? 'AND status = :status ' : ''}${r.sev ? 'AND severity = :sev ' : ''}${r.od ? 'AND due_date < current_date ' : ''}\n   ORDER BY severity, finding_code LIMIT top_k`)); };
            ta.addEventListener('input', draw);
            body.append(UI.select(EX.map((x, i) => ({ v: String(i), l: x })), '0', (v) => { ta.value = EX[+v]; draw(); }, 'Examples'), ta, out,
              V.hbars([{ l: 'Statement timeout', v: 2000, t: '2,000 ms' }, { l: 'Evidence budget', v: 20, t: 'max 20 rows' }], { max: 2000 }),
              K.note('A port of the interpreter’s grammar. <b>Guardrails:</b> read-only transaction, 2,000 ms statement timeout, row cap, tenant and access predicates always applied, evidence-linked rows only, verification threshold 0.8. Arbitrary model-written SQL is <i>not</i> executed. Limits: restricted vocabulary; empty results abstain.')); draw();
            return { tick(t) { const i = Math.min(EX.length - 1, Math.floor(t * EX.length)); if (ta.dataset.i !== String(i)) { ta.dataset.i = i; ta.value = EX[i]; draw(); } } };
          } },
        { id: 'pick', label: 'Which strategy?', dur: 16, beats: B(['The question’s shape picks the strategy.', 'Rules were weakest where shape is subtle: relationships and structured.']),
          mount(body) {
            const C = Q.routingSummary; const cats = ['temporal', 'relationship', 'structured', 'comparison', 'factual', 'investigation']; const MAP = { temporal: 'temporal', relationship: 'graph', structured: 'sql', comparison: 'hybrid (normal)', factual: 'hybrid (normal)', investigation: 'hybrid (deep) + bounded investigation' };
            body.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Question type', 'Strategy', 'Rules, revised', 'Jev'].map((x) => h('th', {}, x)))), h('tbody', {}, cats.map((c) => { const a = C.det2.categories[c], b = C.jev.categories[c]; return h('tr', {}, h('td', {}, c), h('td', {}, MAP[c]), h('td', {}, h('span', { class: 'pill2 ' + (a.accuracy === 1 ? 'g' : 'r') }, `${a.passed}/${a.total}`)), h('td', {}, h('span', { class: 'pill2 ' + (b.accuracy === 1 ? 'g' : 'a') }, `${b.passed}/${b.total}`))); }))),
              K.note('Routing correctness by category on the 30-query set. Mixed questions that need two specialised strategies at once (for example a graph question that also needs a SQL count) are not supported by the specialised path; they go to the bounded investigation of chapter 10.'));
            return { tick(t) { K.rev([...body.querySelectorAll('tbody tr')], t, 0, 0.8); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Temporal retrieval', { m: 'Database validation, then live end to end', b: 'Latest-version-only retrieval', c: 'Status + effective-window resolver', r: 'DB 8/8; live 7/8 (miss: previous-version answer generation)', n: '8 + 8 cases', t: 'Limited temporal grammar; generation about old versions is unreliable', d: 'Keep resolution deterministic; improve the generation prompt separately' }),
      evi('Graph retrieval', { m: 'Database validation, then live', b: 'Chunk similarity only', c: 'Bounded traversal depth 1–3 over AUDITS, OWNED_BY, ASSESSES, SUPPORTED_BY', r: 'DB 8/8; live 4/5, average 7,492.8 ms (miss: multi-hop semantic verification, confidence 0.43 → 0.67 after a change)', n: '8 + 5 cases', t: 'Literal entity resolution; multi-hop verification over-abstains; slowest strategy', d: 'Keep; fix verification before widening depth' }),
      evi('Structured retrieval', { m: 'Database validation, then live', b: 'Free-text answer from similar chunks', c: 'Typed finding queries, read-only, 2 s timeout, ≤20 rows', r: 'DB 13/13; live 6/6, average 5,827.8 ms', n: '13 + 6 cases', t: 'Restricted vocabulary; empty results abstain', d: 'Add vocabulary only with a matching test case' }),
      evi('Combined specialised result', { m: 'All three live', b: '—', c: '—', r: '17/19 live (89.47%); 29/29 database validation (user-reported)', n: '19 live, 29 DB', t: 'Held-out evaluation still pending', d: 'Treat as development evidence' }),
    ],
    story: { problem: '“Which policy applied in 2025?”, “which systems depend on the gateway?” and “how many findings are overdue?” are not similarity questions.', idea: 'Give time, relationships and records their own bounded retrievers, all emitting canonical evidence.', result: '17 of 19 live questions were answered correctly across three strategies, with the failures documented.' },
    math: [{ eq: 'reach(s, d) = { v : dist(s, v) ≤ d },  d ∈ {1, 2, 3}', title: 'Bounded traversal', why: 'Depth and result limits keep graph cost predictable.' }],
    deeper: '<pre class="code">version_eligible(v, q) :=\n  q.mode = current  → v.status = ACTIVE\n  q.mode = as_of(t) → v.status ∈ {ACTIVE, SUPERSEDED} ∧ v.from ≤ t < v.until\n  q.mode = previous → the version immediately before the active one\nstructured(q) := interpret(q) ∈ FindingQuery ∨ abstain</pre>',
    refs: ['edge-graphrag', 'ms-drift', 'repo-temporal', 'repo-graph', 'repo-sql'],
  });

  /* ================= 9. EVIDENCE BEFORE ANSWERS ================= */
  const EVC = Q.evidence; const ABST = 'The available sources do not provide enough information';
  const cites = (a, n) => { if (a.startsWith(ABST)) return { ok: true, why: 'canonical abstention' }; const m = [...a.matchAll(/\[(\d+)\]/g)].map((x) => +x[1]); if (!m.length) return { ok: false, why: 'missing citation' }; const bad = m.find((x) => x < 1 || x > n); if (bad != null) return { ok: false, why: `invalid number [${bad}]` }; return { ok: true, why: 'all citations in 1…' + n }; };
  A({
    id: 'evidence', group: K.GROUPS[4], title: 'Evidence Before Answers', nav: 'Evidence Before Answers', pills: ['meas', 'sim', 'prop'],
    hook: 'The Canonical Evidence Engine: normalise, authorize, verify, then release.', dur: 26,
    lede: 'A fluent answer is not an answer. The Canonical Evidence Engine turns whatever each strategy returns into one authorized, identified evidence record, then releases text only if semantic verification, structural citation checks and policy agree.',
    scope: { v: 'canonical Evidence contract, authorization and identity checks, deduplication, structural citation validation, Jev semantic verification, six trust states, one corrective retry, release policy', p: 'claim-level citation coverage metrics; calibrated verification thresholds on a held-out set' },
    beats: B(['Evidence is normalised, authorized and identified.', 'Citations are checked structurally, claims semantically.', 'A trust state decides whether text is released.']),
    build(inner) {
      const defs = [
        { id: 'pipe', label: 'The release pipeline', dur: 18, beats: B(['Normalise → assess → candidate answer.', 'Structural citation check, then claim verification.', 'Trust state, one corrective attempt, release policy.']),
          mount(body) {
            const S = ['Strategy adapters', 'Evidence.assess', 'Candidate answer', 'CitationValidator', 'Claim extraction (budget 5)', 'Jev verification (≥ 0.8)', 'Trust state', 'Corrective retry (max 1)', 'Release policy']; const lane = h('div', { class: 'lane' }, S.map((x) => h('span', { class: 'st' }, x)));
            body.append(lane, K.code('release ⇔ trust = supported ∧ release_original ∧ citations.passed ∧ semantic_checked ∧ candidate ≠ ∅\n\nunauthorized        → abstain\nconflicting         → CONFLICT answer, requires_review\nverifier failure    → “could not be reliably verified”\npartially_supported → PARTIAL answer, requires_review\notherwise           → canonical abstention'), K.note('<b>Verifier confidence is not factual accuracy.</b> It is the verifier’s own estimate of its label, used as a threshold. The benchmark measures whether the release decision was right, not whether every released sentence is true in the world.'));
            return { tick(t) { const k = Math.floor(t * (S.length + 0.5)); [...lane.children].forEach((e, i) => e.className = 'st ' + (i < k ? 'done' : i === k ? 'on' : '')); } };
          } },
        { id: 'cit', label: 'Citations vs claims', dur: 24, beats: B(['Structural check: do the [n] markers exist and fall in range?', 'Semantic check: do the cited sentences support the claim?', 'Browse all 30 benchmark cases.']),
          mount(body) {
            let cat = 'all', sel = 0; const list = h('div', { class: 'scroll', style: { maxHeight: '240px' } }), det = h('div');
            const vis = () => EVC.map((e, i) => [e, i]).filter(([e]) => cat === 'all' || e.cat === cat);
            const draw = () => { list.innerHTML = ''; list.append(h('table', { class: 'tbl-sm' }, h('tbody', {}, vis().map(([e, i]) => { const c = cites(e.a, e.evd.length); return h('tr', { class: i === sel ? 'rowhl' : '', style: { cursor: 'pointer' }, onclick: () => { sel = i; draw(); } }, h('td', {}, e.id), h('td', {}, e.cat), h('td', {}, h('span', { class: 'pill2 ' + (c.ok ? 'g' : 'r') }, c.ok ? 'structure ok' : 'structure fails')), h('td', {}, h('span', { class: 'pill2 ' + (e.pred === e.exp ? 'g' : 'r') }, e.pred))); }))));
              const e = EVC[sel], c = cites(e.a, e.evd.length); det.innerHTML = ''; det.append(h('div', { class: 'panel' }, h('h4', {}, `${e.id} · ${e.cat}`), h('p', {}, h('b', {}, 'Q: '), e.q), h('p', { class: 'mini2' }, h('b', {}, 'Evidence: '), e.evd.length ? e.evd.map((x, i) => `[${i + 1}] ${x}`).join('  ') : '(none)'), h('p', { class: 'mini2' }, h('b', {}, 'Candidate answer: '), e.a), UI.kv({ 'Structural check': c.why, 'Expected trust': e.exp, 'Jev trust': e.pred + (e.conf == null ? ' (decided without a model call)' : ' @ ' + e.conf), 'Released correctly': e.rel === e.expRel ? 'yes' : 'no', 'Decided by': e.reason })));
            };
            const cats = ['all', 'supported', 'partial', 'unsupported', 'conflicting', 'insufficient', 'citation_defect'];
            body.append(UI.select(cats.map((x) => ({ v: x, l: x })), 'all', (v) => { cat = v; sel = vis()[0][1]; draw(); }, 'Category'), h('div', { class: 'two' }, list, det), K.note('The structural validator is a live port (regex <code>\\[(\\d+)\\]</code>, numbers must lie in 1…N): it fails exactly <b>4</b> of the 30 cases, which matches the 4 the deterministic citation-only configuration blocked (detection recall 0.18 of 22 unsafe cases). The semantic verifier catches the rest: a perfectly formatted citation can still point at text that does not support the sentence.')); draw();
            return { tick(t) { const i = Math.min(EVC.length - 1, Math.floor(t * EVC.length)); if (t > 0.05 && cat === 'all' && i !== sel) { sel = i; draw(); } } };
          } },
        { id: 'corr', label: 'Corrective & release', dur: 20, beats: B(['Set a trust state and flags.', 'A correction is allowed once, and only when more retrieval could help.', 'The release rule is a conjunction: every condition must hold.']),
          mount(body) {
            const S = { trust: 'supported', cit: true, sem: true, rel: true, att: 0, orig: true }; const out = h('div');
            const retry = () => { if (S.att >= 1) return 'no retry: budget exhausted (max 1)'; if (S.trust === 'unauthorized') return 'no retry: unauthorized'; if (S.trust === 'conflicting') return 'no retry: conflict goes to review'; if (S.trust === 'supported') return 'no retry: already supported'; if (!S.rel) return 'no retry: verification unreliable'; if (!S.cit) return 'no retry: structural citation failure'; return 'retry once: more evidence may help'; };
            const release = () => { if (S.trust === 'unauthorized') return ['abstain', 'r']; if (S.trust === 'conflicting') return ['CONFLICT answer · requires_review', 'a']; if (!S.rel) return ['“could not be reliably verified”', 'a']; if (S.trust === 'supported' && S.orig && S.cit && S.sem) return ['RELEASE answer', 'g']; if (S.trust === 'partially_supported') return ['PARTIAL answer · requires_review', 'a']; return ['canonical abstention', 'r']; };
            const draw = () => { const r = release(); out.innerHTML = ''; out.append(h('p', {}, h('span', { class: 'pill2 ' + r[1] }, r[0])), h('p', { class: 'mini2' }, h('b', {}, 'Corrective policy: '), retry())); };
            const cb = (l, k) => h('label', { class: 'mini2', style: { marginRight: '14px' } }, h('input', { type: 'checkbox', checked: S[k] || null, onchange: (e) => { S[k] = e.target.checked; draw(); } }), ' ' + l);
            body.append(UI.seg(['supported', 'partially_supported', 'conflicting', 'insufficient_evidence', 'no_evidence', 'unauthorized'].map((x) => ({ v: x, l: x.replace('_', ' ') })), S.trust, (v) => { S.trust = v; draw(); }), h('div', { style: { margin: '8px 0' } }, cb('citations passed', 'cit'), cb('semantically checked', 'sem'), cb('verification reliable', 'rel'), cb('release_original', 'orig')), UI.slider('Corrective attempts already used', 0, 1, 1, 0, null, (x) => { S.att = x; draw(); }), out,
              K.note('A port of <code>CorrectiveRetrievalPolicy</code> and <code>TrustResponsePolicy</code>. In the corrective evaluation (10 cases, simulated retrieval): 3 recoverable, 3 recovered, at most 1 attempt, 0 unsafe releases, 0 API calls. Claim-level evaluation: 3/5 (60%) with 0 unsafe acceptances, which is why the claim budget stays small (default 5, max 20).')); draw();
            return { tick() {} };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Release gate', { m: 'Release-decision accuracy and unsafe releases', b: 'E0 no gate: 26.7% (8/30), 22 unsafe releases', c: 'E1 citation rules: 40%, 18 unsafe · E2 Jev semantic verification', r: 'E2: 100%, 0 unsafe, false rejections 0; trust labels 28/30; conflict recall 0.8', n: '30 fixed-evidence cases, 6 categories × 5', t: '23 external calls, ~1.4 s each; 7 low-confidence decisions; provisional 0.8 threshold', d: 'Keep the semantic gate on every released answer' }),
      evi('Structural citation validation', { m: 'Unsafe cases caught by deterministic checks', b: '—', c: 'Regex + range + abstention rule', r: '4 of 22 unsafe cases detected (recall 0.18)', n: '30 cases', t: 'Cheap and exact for format; blind to unsupported claims', d: 'Keep as a first filter, never as the only one' }),
      evi('Corrective retrieval', { m: 'Recoveries and unsafe releases', b: 'Single-pass retrieval', c: 'One corrective attempt on missing or partial evidence', r: '3 of 3 recoverable cases recovered; 0 unsafe releases; max 1 attempt', n: '10 simulated cases', t: 'A second pass adds a full retrieval round trip', d: 'Cap at one attempt' }),
      evi('Claim-level verification', { m: 'Claims judged individually', b: '—', c: 'Budgeted claim extraction (5)', r: '3/5 (60%) correct, 0 unsafe acceptances', n: '5 cases', t: 'Too small to tune; over-abstention risk', d: 'Collect a larger claim set before raising the budget' }),
    ],
    story: { problem: 'Language models write confident prose whether or not the evidence supports it, and a plausible [1] marker proves nothing.', idea: 'Make evidence a first-class, authorized, identified record and require structural and semantic proof, from separate checkers, before release.', result: 'On 30 cases the gate moved release-decision accuracy from 26.7% to 100% and unsafe releases from 22 to 0, with its two label misses disclosed.' },
    math: [{ eq: 'unsafe(E) = |{ c : should_hold(c) ∧ released(c) }|', title: 'Unsafe releases', why: 'E0 = 22, E1 = 18, E2 = 0 on the 30-case set.' }],
    deeper: '<pre class="code">assess(items, ctx):\n  for e in items: require e.tenant_id = ctx.tenant ∧ e.authorization_verified   # else raise\n  require identity(e) for document-backed methods\n  dedupe by evidence_id (same id + different payload ⇒ raise)\n  drop empty excerpts\n  return counts{received, eligible, duplicate, empty}, state ∈ {NO_EVIDENCE, INSUFFICIENT, …}</pre>',
    refs: ['repo-evidence', 'asai-self', 'yan-crag', 'liu-lost'],
  });
})();
