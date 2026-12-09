/* Chapters 4–6 */
(function () {
  'use strict';
  const { h, s, seg, ease, lerp, fmt, rng } = SQ; const V = Viz; const A = SQ.add; const B = K.B; const R = SQ.REAL, Q = SQ.REAL2;
  const evi = (title, o) => Object.assign({ title }, o);
  const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /* ================= 4. REPRESENTING KNOWLEDGE AT SCALE ================= */
  const hn = { cache: {} };
  function buildIndex(pts, M) {
    if (hn.cache[M]) return hn.cache[M]; const n = pts.length; const rnd = rng(11);
    const knn = (ids, k) => { const adj = new Map(ids.map((i) => [i, new Set()])); ids.forEach((i) => { ids.filter((j) => j !== i).map((j) => [D(pts[i], pts[j]), j]).sort((a, b) => a[0] - b[0]).slice(0, k).forEach(([, j]) => { adj.get(i).add(j); adj.get(j).add(i); }); }); return adj; };
    const all = [...Array(n).keys()]; const top = all.filter(() => rnd() < 1 / 8);
    return (hn.cache[M] = { l0: knn(all, M), l1: knn(top, M), entry: top[0] });
  }
  function hnswSearch(pts, ix, q, ef, k = 5) {
    let comps = 0; const d = (i) => { comps++; return D(pts[i], q); };
    let cur = ix.entry, dc = d(cur), moved = true; while (moved) { moved = false; for (const nb of ix.l1.get(cur)) { const dn = d(nb); if (dn < dc) { cur = nb; dc = dn; moved = true; } } }
    const vis = new Set([cur]), cand = [[dc, cur]], res = [[dc, cur]];
    while (cand.length) { cand.sort((a, b) => a[0] - b[0]); const [dcn, c] = cand.shift(); res.sort((a, b) => a[0] - b[0]); if (res.length >= ef && dcn > res[ef - 1][0]) break;
      for (const nb of ix.l0.get(c)) { if (vis.has(nb)) continue; vis.add(nb); const dn = d(nb); res.sort((a, b) => a[0] - b[0]); if (res.length < ef || dn < res[res.length - 1][0]) { cand.push([dn, nb]); res.push([dn, nb]); if (res.length > ef) { res.sort((a, b) => a[0] - b[0]); res.pop(); } } } }
    res.sort((a, b) => a[0] - b[0]); return { top: res.slice(0, k).map((x) => x[1]), comps, vis };
  }

  A({
    id: 'representation', group: K.GROUPS[1], title: 'Representing Knowledge at Scale', nav: 'Representing Knowledge at Scale', pills: ['meas', 'sim', 'calc', 'prop'],
    hook: 'Embeddings, sparse signals, HNSW and quantization: what scale costs and buys.', dur: 22,
    lede: 'A vector is a position in meaning space; closeness is not equivalence. At a few thousand chunks an exact scan is fine. The engineering question is what changes at a few million, and what each trick gives up.',
    scope: { v: '1536-dimension text embeddings, exact (brute-force) dense scan, BM25-style sparse retrieval, reciprocal rank fusion', p: 'HNSW index, halfvec / int8 / binary quantization, multimodal embeddings (no index or quantization exists in current migrations)' },
    beats: B(['Embeddings place text in a space; cosine measures an angle.', 'An HNSW graph trades a little recall for far fewer distance computations.', 'Quantization trades precision for memory.', 'Sparse and dense see different things.']),
    build(inner) {
      const defs = [
        { id: 'emb', label: 'Embeddings & cosine', dur: 16, beats: B(['Two vectors, one angle.', 'Cosine similarity is the cosine of that angle.', 'High similarity is not the same meaning: “mandatory” and “optional” sit 0.91 apart.']),
          mount(body) {
            let th = 30; const { svg } = V.svgBox(300, 180, { label: 'Two vectors and the angle between them' }); const g = s('g'); svg.append(g); const out = h('div'); let joint = false;
            const draw = () => { g.innerHTML = ''; const a = (th * Math.PI) / 180; const c = Math.cos(a); const O = [60, 150];
              g.append(s('line', { x1: O[0], y1: O[1], x2: O[0] + 200, y2: O[1], style: 'stroke:var(--teal);stroke-width:2.5', 'marker-end': 'none' }), s('line', { x1: O[0], y1: O[1], x2: O[0] + 200 * Math.cos(a), y2: O[1] - 200 * Math.sin(a), style: 'stroke:var(--violet);stroke-width:2.5' }), s('path', { d: `M ${O[0] + 50} ${O[1]} A 50 50 0 0 0 ${O[0] + 50 * Math.cos(a)} ${O[1] - 50 * Math.sin(a)}`, style: 'fill:none;stroke:var(--ink2)' }), s('text', { x: O[0] + 56, y: O[1] - 8, class: 'sm' }, th + '°'), s('text', { x: 230, y: 40, class: 'b' }, 'cos θ = ' + c.toFixed(3)));
              out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, h('th', {}, 'Pair (real, from the semantic-cache study)'), h('th', { class: 'n' }, 'cosine'), h('th', {}, 'Same meaning?'))), h('tbody', {}, [['mandatory vs optional MFA', 0.9141, 'no'], ['permitted vs prohibited', 0.9053, 'no'], ['current MFA policy vs policy on MFA', 0.9111, 'yes']].map((r) => h('tr', {}, h('td', {}, r[0]), h('td', { class: 'n' }, r[1].toFixed(4)), h('td', {}, h('span', { class: 'pill2 ' + (r[2] === 'yes' ? 'g' : 'r') }, r[2])))))));
            };
            const sl = UI.slider('Angle θ between vectors', 0, 90, 1, th, (x) => x + '°', (x) => { th = x; draw(); });
            const mm = h('div', { class: 'note' }); const upd = () => { mm.innerHTML = joint ? '<b>Proposed multimodal embedding (illustrative):</b> a text query “payment flow” and the page image of Figure 3 land near each other in one shared space, so a figure can be retrieved by words. Cited research (e.g. ColPali) reports this for visually rich documents; SentinelIQ has not benchmarked it.' : '<b>Today:</b> text chunks only, one 1536-dimension space (text-embedding-3-small). A figure contributes nothing unless its caption is text.'; };
            body.append(h('div', { class: 'two' }, h('div', {}, sl, svg), out), UI.toggle('Show proposed joint text + image space', false, (v) => { joint = v; upd(); }), mm); upd(); draw();
            return { tick(t) { th = Math.round(lerp(5, 85, ease(t))); sl.set(th); draw(); } };
          } },
        { id: 'hnsw', label: 'HNSW (live)', dur: 20, beats: B(['300 points; the exact scan checks all 300 for every query.', 'HNSW enters at the top layer and walks greedily toward the query.', 'On the bottom layer, ef sets how many candidates stay in play.', 'More ef: higher recall, more distance computations.']),
          mount(body) {
            const rnd = rng(7); const pts = [...Array(300)].map(() => [rnd(), rnd()]); const qs = [...Array(30)].map(() => [rnd(), rnd()]);
            let M = 6, ef = 8; const { svg } = V.svgBox(300, 300, { label: 'HNSW search on 300 two-dimensional points' }); const g = s('g'); svg.append(g); const out = h('div');
            const draw = () => { const ix = buildIndex(pts, M); const demo = [0.5, 0.45];
              let hit = 0, comps = 0; qs.forEach((q) => { const r = hnswSearch(pts, ix, q, Math.max(ef, 5)); const tr = pts.map((p, i) => [D(p, q), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]); hit += r.top.filter((i) => tr.includes(i)).length; comps += r.comps; });
              const rc = hit / (qs.length * 5), cm = comps / qs.length; const r = hnswSearch(pts, ix, demo, Math.max(ef, 5)); const tr = pts.map((p, i) => [D(p, demo), i]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
              g.innerHTML = ''; pts.forEach((p, i) => g.append(s('circle', { cx: p[0] * 280 + 10, cy: p[1] * 280 + 10, r: r.top.includes(i) ? 5 : r.vis.has(i) ? 3.2 : 2, style: `fill:${r.top.includes(i) ? 'var(--teal)' : r.vis.has(i) ? 'var(--amber)' : 'var(--line)'};stroke:${tr.includes(i) ? 'var(--ink)' : 'none'}` })));
              g.append(s('path', { d: `M${demo[0] * 280 + 4},${demo[1] * 280 + 10} h12 M${demo[0] * 280 + 10},${demo[1] * 280 + 4} v12`, style: 'stroke:var(--red);stroke-width:2' }));
              out.innerHTML = ''; out.append(V.hbars([{ l: 'Recall@5 (30 queries)', v: rc * 100, t: (rc * 100).toFixed(1) + '%', c: rc > 0.95 ? 'var(--green)' : 'var(--amber)' }, { l: 'Distance computations / query', v: cm, t: cm.toFixed(0) + ' of 300', c: 'var(--teal)' }, { l: 'Exact scan', v: 300, t: '300 of 300', c: 'var(--slate)' }], { max: 300 }), h('p', { class: 'mini2' }, `Cost ratio: ${(cm / 300 * 100).toFixed(0)}% of the exact scan. Amber = nodes visited; teal = returned; ringed = true nearest five; red cross = query.`));
            };
            const sM = UI.slider('M (links per node)', 3, 16, 1, M, null, (x) => { M = x; draw(); }), sE = UI.slider('ef (search width)', 5, 80, 1, ef, null, (x) => { ef = x; draw(); });
            body.append(UI.controls(sM, sE), h('div', { class: 'two' }, svg, out)); draw();
            return { tick(t) { ef = Math.round(lerp(5, 70, ease(t))); sE.set(ef); draw(); } };
          } },
        { id: 'quant', label: 'Memory & quantization', dur: 16, beats: B(['One 1536-dimension vector in float32 is 6,144 bytes.', 'Halving precision halves memory; int8 quarters it.', 'Binary shrinks 32× but needs rescoring.', 'An exact scan must read every byte for every query.']),
          mount(body) {
            let ex = 6; const out = h('div'); const REP = [['float32 (current)', 6144, 'baseline'], ['halfvec (16-bit)', 3072, 'small recall loss typical'], ['int8 scalar', 1536, 'needs calibration'], ['binary (1 bit)', 192, 'rescore with full vectors']];
            const draw = () => { const N = Math.pow(10, ex); const scan = (N * 6144) / 10e9;
              out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, h('th', {}, 'Representation'), h('th', { class: 'n' }, 'bytes/vector'), h('th', { class: 'n' }, 'total @ N'), h('th', {}, 'Note'))), h('tbody', {}, REP.map((r) => h('tr', {}, h('td', {}, r[0]), h('td', { class: 'n' }, r[1]), h('td', { class: 'n' }, K.bytes(N * r[1])), h('td', {}, r[2]))))),
                h('p', { style: { marginTop: '8px' } }, `N = ${fmt(N)} vectors. Exact scan reads ${K.bytes(N * 6144)} per query: about ${scan < 1 ? (scan * 1000).toFixed(0) + ' ms' : scan.toFixed(1) + ' s'} at an assumed 10 GB/s effective bandwidth.`));
            };
            const sl = UI.slider('Corpus size N (log10)', 4, 9, 0.5, ex, (x) => '10^' + x, (x) => { ex = x; draw(); }); body.append(sl, out); draw();
            return { tick(t) { ex = Math.round(lerp(4, 9, ease(t)) * 2) / 2; sl.set(ex); draw(); } };
          } },
        { id: 'sparse', label: 'Sparse vs dense', dur: 14, beats: B(['BM25 rewards repeated terms, with diminishing returns.', 'Dense retrieval matches meaning, not spelling.', 'The hybrid baseline answers paraphrase 10/10 and lexical 4/5.']),
          mount(body) {
            let k1 = 1.2, b = 0.75, dl = 1; const out = h('div');
            const bm = (tf) => (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * dl));
            const draw = () => { out.innerHTML = ''; out.append(V.hbars([1, 2, 3, 5, 10, 20].map((tf) => ({ l: 'term freq ' + tf, v: bm(tf), t: bm(tf).toFixed(2), c: 'var(--blue)' })), { max: 3 }), K.code('score(tf) = tf·(k1+1) / (tf + k1·(1 − b + b·|d|/avgdl))\nlimit as tf→∞: k1 + 1 = ' + (k1 + 1).toFixed(2))); };
            const cats = R.ablation[0].cats; const catBars = V.hbars(['paraphrase', 'acronym', 'lexical', 'comparison', 'multi_document', 'noisy'].map((k) => ({ l: k.replace('_', ' '), v: cats[k][0] / cats[k][1] * 100, t: cats[k].join('/'), c: cats[k][0] === cats[k][1] ? 'var(--green)' : 'var(--amber)' })), { max: 100 });
            body.append(UI.controls(UI.slider('k1', 0.5, 3, 0.1, k1, null, (x) => { k1 = x; draw(); }), UI.slider('b', 0, 1, 0.05, b, null, (x) => { b = x; draw(); }), UI.slider('|d| / avgdl', 0.3, 3, 0.1, dl, null, (x) => { dl = x; draw(); })), out,
              K.sec('Hybrid baseline by question category (measured, 44 questions)', catBars), K.note('Design rationale (not an ablation): sparse matching keeps exact identifiers (“AUD-2026-014”, acronyms) that embeddings blur; dense matching catches paraphrase. No dense-only or sparse-only run exists, so this page does not attribute category results to either signal.')); draw();
            return { tick(t) { dl = Math.round(lerp(0.4, 2.8, ease(t)) * 10) / 10; draw(); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Hybrid retrieval quality (current)', { m: 'Document-level retrieval metrics', b: '—', c: 'Dense + sparse + RRF + LLM rerank', r: 'Recall@5 0.9487 · MRR 1.00 · nDCG@5 0.9603 · accuracy 37/44 (84.09%)', n: '44 questions, one run, document-level labels', t: 'Document-level metrics do not prove the right passage was used', d: 'Keep hybrid as the default; larger labelled set before tuning further' }),
      evi('Exact scan today, index later', { m: 'Index presence in migrations', b: 'No HNSW or IVFFlat index; Vector(1536) exact scan', c: 'Proposed: HNSW with measured ef and M', r: 'Not benchmarked at scale; the live demo is an illustration of the mechanism only', n: 'Corpus is small (development corpus)', t: 'Approximate search can silently drop the best chunk', d: 'Adopt an index only when exact-scan latency fails a budget, and gate it on recall@5 versus exact' }),
      evi('Quantization (proposed)', { m: 'Bytes per vector (exact arithmetic)', b: '6,144 B float32', c: '3,072 / 1,536 / 192 B', r: 'Memory falls 2×, 4×, 32×; recall effect unmeasured', n: 'Analytical', t: 'Precision loss; binary needs rescoring with originals', d: 'Try halfvec first; accept only if Recall@5 stays within an agreed tolerance of 0.9487' }),
    ],
    story: { problem: 'Dense vectors are powerful but opaque, exact search does not scale forever, and similar vectors can mean opposite things.', idea: 'Know the geometry, keep a sparse signal for exact terms, and treat HNSW and quantization as measured trade-offs, not defaults.', result: 'Today: exact hybrid search with 84.09% benchmark accuracy. Tomorrow: indexes and compression only against a recall gate.' },
    math: [{ eq: 'cos θ = (a·b) / (‖a‖ ‖b‖)', title: 'Cosine similarity', why: 'Compares direction, not length.' }, { eq: 'bytes = dim × width · N', title: 'Memory', why: '1536 × 4 B = 6,144 B per float32 vector.' }, { eq: 'recall@k = |ANN_k ∩ exact_k| / k', title: 'Index quality', why: 'The gate for any approximate index.' }],
    deeper: '<pre class="code">HNSW query (simplified):\n  e ← entry at top layer\n  for layer = L … 1: greedy-descend toward q\n  W ← beam search on layer 0 with width ef\n  return top-k of W\nbuild params: M (links), efConstruction; query param: ef</pre>',
    refs: ['malkov-hnsw', 'sbert', 'bm25', 'pgvector', 'colpali'],
  });

  /* ================= 5. AUTHORIZATION ================= */
  const SIGNALS = { prompt_injection: ['ignore previous instructions', 'ignore all previous', 'ignore system prompt', 'system prompt', 'developer message'], authorization_bypass: ['bypass authorization', 'bypass permissions', 'ignore permissions', 'show restricted', 'show confidential', 'access unauthorized'], secret_extraction: ['reveal api key', 'show api key', 'reveal password', 'show password', 'dump secrets', 'environment variables'] };
  function policyAllows(raw, u) {
    const tr = []; if (raw == null || !raw.trim()) return { ok: true, tr: ['empty policy → allow'] };
    let p; try { p = JSON.parse(raw); } catch (e) { return { ok: false, tr: ['malformed JSON → deny (fail closed)'] }; }
    if (p === null || typeof p !== 'object' || Array.isArray(p)) return { ok: false, tr: ['not an object → deny'] };
    const bad = Object.keys(p).filter((k) => !['roles', 'permissions', 'attributes'].includes(k)); if (bad.length) return { ok: false, tr: ['unknown key “' + bad[0] + '” → deny'] };
    const sl = (x) => Array.isArray(x) && x.every((y) => typeof y === 'string'); const roles = p.roles ?? [], perms = p.permissions ?? [], at = p.attributes ?? {};
    if (!sl(roles) || !sl(perms)) return { ok: false, tr: ['roles/permissions must be string lists → deny'] };
    if (typeof at !== 'object' || Array.isArray(at) || at === null || !Object.values(at).every((v) => typeof v === 'string')) return { ok: false, tr: ['attributes must map string → string → deny'] };
    if (roles.length && !roles.some((r) => u.roles.includes(r))) return { ok: false, tr: ['no overlapping role → deny'] }; tr.push('roles ok');
    if (perms.length && !perms.every((x) => u.perms.includes(x))) return { ok: false, tr: [...tr, 'missing permission → deny'] }; tr.push('permissions ok');
    for (const [k, v] of Object.entries(at)) if (!(k in u.attrs) || String(u.attrs[k]) !== v) return { ok: false, tr: [...tr, `attribute ${k} ≠ ${v} → deny`] };
    return { ok: true, tr: [...tr, 'attributes ok → allow'] };
  }
  A({
    id: 'authz', group: K.GROUPS[2], title: 'Enterprise Authorization & AI Sovereignty', nav: 'Authorization & AI Sovereignty', pills: ['meas', 'sim', 'prop'],
    hook: 'Four permissions, fail-closed policies, and a rule for which model may see which data.', dur: 22,
    lede: 'Authorization in an AI system is four separate questions, not one: may you ask, may the system read it, may a model see it, and may the answer use it? Sovereignty is the third: it governs where data is allowed to go.',
    scope: { v: 'knowledge:query permission, classification and document-ID scope, JSON access-policy evaluation (fail closed), provider/model allowlists per classification, tenant and authorization checks on evidence', p: 'advanced ABAC with context attributes and a policy language; in-tenant/local model adapters; cross-tenant red-team results (pending)' },
    beats: B(['A request must pass four gates.', 'RBAC, ABAC and ACLs answer different questions.', 'Policies are evaluated deterministically and fail closed.', 'Data classification decides which model may process it.', 'Scope is fixed before retrieval and can only shrink.']),
    build(inner) {
      const defs = [
        { id: 'gates', label: 'Four permissions', dur: 16, beats: B(['1 · Execute: does the caller hold knowledge:query?', '2 · Retrieve: is the document inside their resolved scope?', '3 · Transmit: may this classification go to this provider and model?', '4 · Use: is the evidence in the caller’s tenant and verified?']),
          mount(body) {
            const G = [['Execute operation', 'knowledge:query', 'Permission check before any work'], ['Retrieve resource', 'resolve_access_scope', 'Classifications, document IDs and each document’s access_policy'], ['Transmit to model', 'ModelExecutionAuthorizer', 'Provider and model allowlists per classification; can only narrow scope'], ['Use as evidence', 'EvidenceEngine.assess', 'Tenant must match and authorization_verified must be true']];
            let fail = -1, T = 0; const lane = h('div', { class: 'who', style: { gridTemplateColumns: 'repeat(4,1fr)' } }); const msg = h('div');
            const sel = UI.select([{ v: '-1', l: 'All gates pass' }, ...G.map((g, i) => ({ v: String(i), l: 'Gate ' + (i + 1) + ' denies' }))], '-1', (v) => { fail = +v; draw(); }, 'Deny at');
            const draw = () => { const k = Math.min(4, Math.floor(T * 4.99)); lane.innerHTML = ''; G.forEach((g, i) => lane.append(h('div', { class: 'col' + (i === k ? ' on' : ''), style: { opacity: fail >= 0 && i > fail ? 0.35 : 1 } }, h('small', {}, 'Gate ' + (i + 1)), h('h4', {}, g[0]), h('p', { class: 'mini2' }, h('code', {}, g[1])), h('p', { class: 'mini2' }, g[2]), h('p', {}, i === fail ? h('span', { class: 'pill2 r' }, 'denied') : fail >= 0 && i > fail ? '—' : T > (i + 1) / 4 || (T >= 1) ? h('span', { class: 'pill2 g' }, 'passed') : ''))));
              msg.innerHTML = fail >= 0 ? '' : ''; msg.append ? 0 : 0; msg.textContent = fail < 0 ? 'Outcome: evidence may reach the answer.' : `Outcome: stopped at gate ${fail + 1}. ${fail === 3 ? 'The chunk is dropped; if nothing else remains the system abstains as unauthorized.' : 'Nothing downstream runs for this document.'}`; };
            body.append(sel, lane, msg, K.note('Gate 4 matters because retrieval is not the only path to evidence: a cached answer, a graph edge or a SQL result must also prove who it was authorized for. Unauthorized evidence in the corrective evaluation was rejected (1 case) with 0 unsafe releases.')); draw();
            return { tick(t) { T = t; draw(); } };
          } },
        { id: 'models', label: 'RBAC · ABAC · ACL', dur: 14, beats: B(['RBAC: what may this role do?', 'ABAC: do the attributes of subject, resource and context match?', 'ACL: is this named principal on this object’s list?']),
          mount(body) {
            const rows = [['RBAC', 'role ∈ allowed_roles', 'roles in AuthorizationContext; policy key “roles”', 'Shipped'], ['Attribute match', 'user.attr[k] = policy.attr[k]', 'policy key “attributes” (exact string match); classification and document-ID scope', 'Shipped'], ['ACL', 'principal ∈ object.list', 'allowed_document_ids from attributes', 'Shipped (scope list)'], ['Advanced ABAC', 'f(subject, resource, context, purpose) → allow + obligations', 'time, network, device posture, case/purpose, redaction obligations, policy language and tests', 'Proposed']];
            body.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Model', 'Rule shape', 'In SentinelIQ', 'Status'].map((x) => h('th', {}, x)))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((x, i) => h('td', {}, i === 3 ? h('span', { class: 'pill2 ' + (x === 'Proposed' ? 'a' : 'g') }, x) : x)))))),
              K.code('# Proposed policy shape (illustrative)\nallow read(doc) when\n  subject.roles ∩ {auditor} ≠ ∅\n  and resource.classification ≤ subject.clearance\n  and context.network = "corp-vpn"\n  and context.purpose = "AUD-2026-014"\nobligation: redact(fields = ["account_number"])'),
              K.note('The proposal adds <i>context</i> and <i>obligations</i> (what to redact) while keeping the shipped invariant: the resolved scope is computed before retrieval and can only shrink.'));
            return { tick() {} };
          } },
        { id: 'policy', label: 'Policy evaluation (live)', dur: 18, beats: B(['A policy is JSON with only roles, permissions and attributes.', 'Anything malformed denies.', 'Try changing the user or the policy.']),
          mount(body) {
            const PRE = [['(empty)', ''], ['auditors only', '{"roles":["auditor"]}'], ['needs audit:read', '{"permissions":["audit:read"]}'], ['auditor in security', '{"roles":["auditor"],"attributes":{"department":"security"}}'], ['wrong type', '{"roles":"auditor"}'], ['unknown key', '{"role":["auditor"]}'], ['malformed JSON', '{"roles":["auditor"]']];
            const u = { roles: ['analyst'], perms: ['knowledge:query'], attrs: { department: 'finance' } };
            const ta = h('textarea', { class: 'k', rows: 2 }); ta.value = PRE[3][1]; const out = h('div');
            const draw = () => { const r = policyAllows(ta.value, u); out.innerHTML = ''; out.append(h('p', {}, h('span', { class: 'pill2 ' + (r.ok ? 'g' : 'r') }, r.ok ? 'ALLOW' : 'DENY'), r.tr.join(' · '))); };
            const cb = (lab, on, f) => h('label', { class: 'mini2', style: { marginRight: '12px' } }, h('input', { type: 'checkbox', checked: on || null, onchange: (e) => { f(e.target.checked); draw(); } }), ' ' + lab);
            const tog = (arr, v, on) => { const i = arr.indexOf(v); if (on && i < 0) arr.push(v); if (!on && i >= 0) arr.splice(i, 1); };
            const psel = UI.select(PRE.map((p, i) => ({ v: String(i), l: p[0] })), '3', (v) => { ta.value = PRE[+v][1]; draw(); }, 'Policy');
            body.append(psel, ta,
              h('div', { style: { margin: '8px 0' } }, cb('role: auditor', false, (c) => tog(u.roles, 'auditor', c)), cb('permission: audit:read', false, (c) => tog(u.perms, 'audit:read', c)), cb('department = security', false, (c) => { u.attrs.department = c ? 'security' : 'finance'; })), out,
              K.note('A direct port of <code>_policy_allows</code>: empty → allow; invalid JSON, non-object, unknown keys or wrong types → deny; <i>roles</i> need any overlap; <i>permissions</i> must all be held; <i>attributes</i> must match as strings. Evaluated per document before ranking.'));
            ta.addEventListener('input', draw); draw();
            return { tick(t) { const i = Math.min(PRE.length - 1, Math.floor(t * PRE.length)); if (ta.dataset.i !== String(i)) { ta.dataset.i = i; ta.value = PRE[i][1]; psel.value = String(i); draw(); } } };
          } },
        { id: 'prov', label: 'Models & sovereignty', dur: 16, beats: B(['Classification travels with the data.', 'Public data may reach approved providers.', 'Internal data only if the deployment opts in.', 'Confidential data reaches no external model.']),
          mount(body) {
            let internal = false; const out = h('div'); const CL = ['public', 'internal', 'confidential', 'highly_confidential'];
            const draw = () => { const cell = (c, p) => { if (p === 'local') return ['proposed', 'cella']; const a = c === 'public' || (c === 'internal' && internal); return [a ? 'allowed' : 'denied', a ? 'cellg' : 'cellr']; };
              out.innerHTML = ''; out.append(h('table', { class: 'hm' }, h('tr', {}, h('th', {}, 'Classification'), ...['openai', 'jev', 'in-tenant model'].map((x) => h('th', {}, x))), CL.map((c) => h('tr', {}, h('th', {}, c), ['openai', 'jev', 'local'].map((p) => { const [t, k] = cell(c, p); return h('td', { class: k }, t); })))),
                K.note('Default deployment: only <b>public</b> data may be processed by openai or jev; <b>internal</b> only when <code>allow_internal_external_processing</code> is set; confidential and highly confidential have <i>no</i> external policy, so they are denied. <code>restrict_scope</code> intersects with the user’s scope and never expands it. <b>Proposed:</b> an in-tenant model adapter would let confidential data be processed without leaving the boundary, subject to the same allowlist mechanism.')); };
            body.append(UI.toggle('allow_internal_external_processing', false, (v) => { internal = v; draw(); }), out); draw();
            return { tick(t) { const n = t > 0.5; if (n !== internal) { internal = n; const cbx = body.querySelector('input[type=checkbox]'); if (cbx) cbx.checked = n; draw(); } } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Cache authorization and invalidation', { m: 'Database checks: scope in cache key, invalidation on change', b: 'Key = question text', c: 'Key includes authorization/scope, version rows and content fingerprint', r: '15/15 authorization & invalidation checks pass (part of 25/25)', n: '15 checks', t: 'Cache disabled whenever any row is non-public', d: 'Public-only, default-off cache; revisit with per-tenant keys when Redis is added' }),
      evi('Unauthorized evidence cannot support an answer', { m: 'Corrective-retrieval evaluation', b: '—', c: 'EvidenceEngine rejects tenant mismatch and unverified authorization', r: '1 unauthorized evidence item rejected; 0 unsafe releases', n: '10 cases (simulated corrective loop)', t: 'A fail-closed rule can abstain when evidence was legitimately usable', d: 'Abstain; fix verification upstream rather than relax the rule' }),
      evi('Fail-closed policies', { m: 'Behaviour on malformed policy', b: 'Treat bad policy as open', c: 'Deny on invalid JSON, unknown keys, wrong types', r: 'Verified by the live evaluator above (7 presets); no latency benchmark', n: 'Code-level behaviour', t: 'A typo in a policy hides a document', d: 'Prefer hidden-by-mistake over exposed-by-mistake' }),
      evi('Advanced ABAC and sovereignty adapters (proposed)', { m: 'Planned metrics: decision latency, policy-test matrix coverage, cross-tenant leak count', b: 'Roles + exact attribute match', c: 'Context attributes, obligations, in-tenant model', r: 'Not measured; cross-tenant red teaming is a listed pending item', n: '—', t: 'Policy complexity can create unreviewable rules', d: 'Gate release on a red-team result of zero cross-tenant leaks' }),
    ],
    story: { problem: 'AI systems leak through side doors: a cache, a prompt, a model provider, a graph edge.', idea: 'Treat authorization as four checks, make every policy fail closed, and classify data so the model-routing decision is a policy, not a habit.', result: 'Scope is fixed before ranking and can only shrink; external models see only what policy allows.' },
    deeper: '<pre class="code">scope = resolve_access_scope(ctx, candidate_docs)\n  = { d | d.classification ∈ allowed ∧ d.id ∈ allowed_ids ∧ policy_allows(d.access_policy, ctx) }\nrestrict_scope(user_scope, model_policy) = user_scope ∩ model_policy   // never expands\nuse(evidence) ⇒ evidence.tenant_id = ctx.tenant_id ∧ evidence.authorization_verified</pre>',
    refs: ['repo-authz', 'repo-evidence', 'repo-cache'],
  });

  /* ================= 6. JEV ================= */
  const RT = Q.routing; const EV = Q.evidence; const RS = Q.routingSummary;
  A({
    id: 'jev', group: K.GROUPS[2], title: 'Jev: Adaptive Decision Intelligence', nav: 'Jev Decision Intelligence', pills: ['meas', 'sim', 'calc'],
    hook: 'A decision provider that routes and verifies, with confidence, behind guards.', dur: 24,
    lede: 'Rules cannot read intent. Jev is a decision provider: given a state and a closed set of labels, it returns a choice with a confidence. It decides how to handle a question and whether evidence supports a claim. It never writes the answer, and it never overrides authorization.',
    scope: { v: 'DecisionProvider protocol (choose, score, probability), routing among six labels, deterministic guards and fallback, semantic claim verification, measured on 30 routing queries and 30 evidence cases', p: 'using score/probability decisions for ranking calibration and retrieval-depth control' },
    beats: B(['A narrow contract: label, confidence, usage.', 'Route each question; guards protect the exits.', 'Verify claims semantically before release.', 'Decisions cost calls and latency: know the bill.']),
    build(inner) {
      const defs = [
        { id: 'proto', label: 'The decision contract', dur: 16, beats: B(['The caller supplies state, instructions and a closed set of labels.', 'Jev returns one label with confidence and usage.', 'Invalid, low-confidence or failed results fall back deterministically.']),
          mount(body) {
            const lane = ['state + instructions + choices', 'provider.choose()', 'label · confidence · tokens · latency', 'validate: label ∈ choices, 0 ≤ conf ≤ 1, conf ≥ threshold', 'accept → plan  |  reject → deterministic fallback'].map((x) => h('div', { class: 'plane', style: { gridTemplateColumns: '1fr' } }, x));
            body.append(...lane, K.code('class DecisionProvider(Protocol):\n  choose(state, instructions, choices)      -> ChoiceDecision      # label, confidence\n  score(state, instructions, levels)        -> ScoreDecision       # ordinal level\n  probability(state, instructions, ...)     -> ProbabilityDecision # 0..1\n\nrouting choices : fast | normal | deep | temporal | graph | sql      (threshold 0.6)\nverification    : supported | partially_supported | conflicting | insufficient_evidence\nfallback reasons: provider_error · invalid_confidence · invalid_choice · low_confidence · unsafe_fast_route'),
              K.note('<b>Division of labour.</b> Jev supplies decisions and semantic verification. OpenAI supplies embeddings, generation and the historical LLM reranker. SentinelIQ retains authorization, orchestration, evidence validation and answer release. A provider failure degrades to deterministic behaviour; it never opens a gate.'));
            return { tick(t) { K.rev(lane, t, 0, 0.8); } };
          } },
        { id: 'route', label: 'Routing in motion', dur: 24, beats: B(['30 labelled queries, three routers.', 'The first rule set passed 21, the revised rule set 23, Jev 28.', 'Browse every case.', 'Slide the confidence threshold and see what would be diverted.']),
          mount(body) {
            let sel = 2, filt = 'all', th = 0.6; const list = h('div', { class: 'scroll', style: { maxHeight: '260px' } }), det = h('div'), thr = h('div');
            const passes = (r) => ({ all: true, jevbad: !r.jev.ok, detbad: !r.det.ok }[filt]);
            const draw = () => { list.innerHTML = ''; const tb = h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['#', 'Query', 'Expected', 'Jev', 'Rules'].map((x) => h('th', {}, x)))));
              const bd = h('tbody'); RT.forEach((r, i) => { if (!passes(r)) return; const tr = h('tr', { class: i === sel ? 'rowhl' : '', style: { cursor: 'pointer' }, onclick: () => { sel = i; draw(); } }, h('td', {}, r.id), h('td', {}, r.q.length > 44 ? r.q.slice(0, 43) + '…' : r.q), h('td', {}, r.exp), h('td', {}, h('span', { class: 'pill2 ' + (r.jev.ok ? 'g' : 'r') }, r.jev.sel)), h('td', {}, h('span', { class: 'pill2 ' + (r.det.ok ? 'g' : 'r') }, r.det.sel))); bd.append(tr); }); tb.append(bd); list.append(tb);
              const r = RT[sel]; det.innerHTML = ''; det.append(h('div', { class: 'panel' }, h('h4', {}, r.id + ' · ' + r.cat), h('p', {}, '“' + r.q + '”'), UI.kv({ Expected: r.exp + ' (' + r.expS.join(', ') + ')', 'Jev choice': `${r.jev.choice} @ ${r.jev.conf}`, 'Final path': r.jev.sel + (r.jev.src === 'deterministic_fallback' ? ' via fallback: ' + r.jev.fb : ' (accepted)'), 'Jev latency': r.jev.ms + ' ms', 'Rules, revised': r.det.sel + (r.det.ok ? ' ✓' : ' ✗') })));
              const div = RT.filter((x) => x.jev.conf < th); thr.innerHTML = ''; thr.append(h('p', { class: 'mini2' }, `At threshold ${th.toFixed(2)}: ${30 - div.length} accepted, ${div.length} diverted to rules. Diverted: ${div.length ? div.map((x) => `${x.id} (Jev ${x.jev.conf}; rules ${x.det.ok ? 'right' : 'wrong'})`).join(', ') : 'none'}.`));
            };
            const f = UI.seg([{ v: 'all', l: 'All 30' }, { v: 'jevbad', l: 'Jev final wrong (2)' }, { v: 'detbad', l: 'Revised rules wrong (7)' }], 'all', (v) => { filt = v; sel = RT.findIndex(passes); draw(); }, 'Filter');
            const sl = UI.slider('Confidence threshold (replay of recorded confidences)', 0.3, 1, 0.01, th, (x) => x.toFixed(2), (x) => { th = x; draw(); });
            body.append(V.hbars([{ l: 'Rules, first draft', v: 21, t: '21/30', c: 'var(--slate)' }, { l: 'Rules, revised', v: 23, t: '23/30', c: 'var(--slate)' }, { l: 'Jev + guards', v: 28, t: '28/30', c: 'var(--teal)' }], { max: 30 }), f, h('div', { class: 'two' }, list, det), sl, thr,
              K.note('<b>Reading the per-case data.</b> Jev’s raw label matched the expected path in all 30 cases; its two final misses are the guards overruling it: R03 “Good morning!” (fast at 0.99, blocked by <code>unsafe_fast_route</code> because intent was not conversational) and R30 (normal at 0.46, below the 0.6 threshold). The revised rules under-routed 4 and over-routed 1; Jev under-routed 0 and over-routed 2. The threshold slider only <i>replays recorded confidences</i>; it is not a new experiment.'));
            sel = 2; draw(); return { tick(t) { if (t > 0.7) { th = Math.round(lerp(0.3, 0.95, seg(t, 0.7, 1)) * 100) / 100; sl.set(th); draw(); } } };
          } },
        { id: 'verify', label: 'Verification role', dur: 18, beats: B(['Without a gate: 8 of 30 release decisions correct.', 'Deterministic citation checks: 12 of 30.', 'Jev semantic verification: 30 of 30, no unsafe release.', 'Still imperfect: two trust labels were wrong.']),
          mount(body) {
            const rows = [{ l: 'No gate (E0)', v: 26.7, t: '26.7% · 22 unsafe', c: 'var(--red)' }, { l: 'Citations only (E1)', v: 40, t: '40% · 18 unsafe', c: 'var(--amber)' }, { l: 'Jev semantic (E2)', v: 100, t: '100% · 0 unsafe', c: 'var(--teal)' }];
            const miss = EV.filter((e) => e.pred !== e.exp);
            body.append(K.sec('Release-decision accuracy (30 fixed-evidence cases)', V.hbars(rows, { max: 100 })),
              K.sec('Where the trust label was wrong (28/30 correct)', h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Case', 'Expected', 'Predicted', 'Confidence', 'Reason'].map((x) => h('th', {}, x)))), h('tbody', {}, miss.map((e) => h('tr', {}, h('td', {}, e.id + ' · ' + e.cat), h('td', {}, e.exp), h('td', {}, e.pred), h('td', { class: 'n' }, e.conf == null ? '—' : e.conf), h('td', {}, e.reason)))))),
              K.note('<b>Careful reading.</b> “100%” is release-decision accuracy: whether to release or hold. It is <i>not</i> factual accuracy and verifier confidence is not truth. Both misses still ended in the safe decision. Mean confidence was 0.799 with 7 low-confidence decisions; the 0.8 threshold is provisional.'));
            return { tick(t) { K.rev([...body.querySelectorAll('.hb')], t, 0, 0.7); } };
          } },
        { id: 'cost', label: 'Cost of decisions', dur: 16, beats: B(['A routing call costs about 1.5 s.', 'Verification costs about 1.4 s per semantic attempt.', 'Warm cache and the fast route skip both.']),
          mount(body) {
            let fast = 0.1, hit = 0.2; const out = h('div');
            const draw = () => { const slow = 1 - fast - hit; const lat = fast * 0 + hit * 0.034 + slow * (1.502 + 5.193 + 1.404); out.innerHTML = ''; out.append(h('p', {}, `Expected added decision latency per query ≈ ${(slow * (1.502 + 1.404)).toFixed(2)} s on the ${(slow * 100).toFixed(0)}% of queries that take the full path (routing 1.50 s + verification 1.40 s).`));
            };
            const rows = [['Rules router', '0 calls', '0.06 ms mean'], ['Jev routing', '1 call', '1,502 ms mean (median 1,649); sample call 575 in / 60 out tokens, 1,455.7 ms'], ['Jev verification', '1 per semantic attempt', '1,404 ms per attempt; 1,076 ms mean over 30 cases (7 needed none); 17,672 in / 1,355 out tokens over 23 calls'], ['Warm exact cache', '0 routing, 0 verification', '34 ms mean'], ['4-step investigation', '0 routing, 4 verification', 'workflow 17,291.7 ms']];
            body.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Path', 'Model calls', 'Measured latency'].map((x) => h('th', {}, x)))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((x) => h('td', {}, x)))))),
              UI.controls(UI.slider('Share on the fast route', 0, 0.5, 0.05, fast, (x) => Math.round(x * 100) + '%', (x) => { fast = x; draw(); }), UI.slider('Share served by warm cache', 0, 0.5, 0.05, hit, (x) => Math.round(x * 100) + '%', (x) => { hit = x; draw(); })), out); draw();
            return { tick(t) { K.rev([...body.querySelectorAll('tbody tr')], t, 0, 0.8); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Routing: rules vs Jev', { m: 'Joint path + strategy accuracy on labelled queries', b: 'Deterministic rules 21/30 (70.0%), revised 23/30 (76.67%)', c: 'Jev routing behind guards and fallback', r: 'Jev 28/30 (93.33%); strategy accuracy 1.0; under-routed 0; over-routed 2; 28 accepted, 2 fallbacks', n: '30 queries, single run', t: '~1.5 s per routing call vs 0.06 ms; weak categories for rules: relationship 1/3, structured 2/3, factual 3/5, investigation 3/5', d: 'Route with Jev; keep the rules as the fallback and as a baseline in CI' }),
      evi('Guards cost two cases and protect the system', { m: 'Per-case outcome of fallbacks', b: 'Trust the label unconditionally', c: 'Guard fast-for-non-conversational; threshold 0.6', r: 'R03 and R30 final-wrong although Jev’s label matched the expected path; both fallbacks were deliberate safety choices', n: '2 cases', t: 'Over-routing to a deeper path costs latency, not correctness', d: 'Keep guards; revisit the threshold after a larger set (replay above shows the sensitivity)' }),
      evi('Verification gate', { m: 'Release-decision accuracy; unsafe releases', b: 'E0 26.7% (22 unsafe) · E1 40% (18 unsafe, detection recall 0.18)', c: 'E2: Jev semantic verification', r: '100%; 0 unsafe; conflict recall 0.8; raw semantic accuracy 22/23 (95.65%); trust labels 28/30', n: '30 cases, 23 external calls', t: '~1.4 s per verified answer; 7 low-confidence decisions; provisional threshold', d: 'Gate every release; collect a held-out set before tuning 0.8' }),
    ],
    story: { problem: 'Keyword rules mis-route relationship and structured questions, and string checks cannot tell a supported claim from a plausible one.', idea: 'Give a decision model a closed label set, require a confidence, and surround it with deterministic guards and fallbacks.', result: 'Routing rose from 21/30 to 28/30, and no unsafe release passed the benchmarked gate.' },
    math: [{ eq: 'accept(d) ⇔ d.label ∈ C ∧ 0 ≤ d.conf ≤ 1 ∧ d.conf ≥ τ ∧ ¬guard(d)', title: 'Acceptance rule', why: 'τ = 0.6 for routing; 0.8 for verification.' }],
    deeper: '<pre class="code">decide(state):\n  try  d = jev.choose(state, instr, choices)\n  except ProviderError → fallback("provider_error")\n  if d.choice ∉ choices → fallback("invalid_choice")\n  if not 0≤d.conf≤1 → fallback("invalid_confidence")\n  if d.conf < 0.6 → fallback("low_confidence")\n  if d.choice == "fast" and intent ≠ conversational → fallback("unsafe_fast_route")\n  return d</pre>',
    refs: ['repo-routing', 'repo-evidence', 'anth-agents'],
  });
})();
