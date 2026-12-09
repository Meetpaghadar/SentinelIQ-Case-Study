/* Chapters 10–12 + Sources */
(function () {
  'use strict';
  const { h, s, seg, ease, lerp, fmt } = SQ; const V = Viz; const A = SQ.add; const B = K.B; const R = SQ.REAL, Q = SQ.REAL2;
  const evi = (title, o) => Object.assign({ title }, o);
  const INV = R.investigation;
  const FIND = [['F001', 'critical', 'Payments Team', '2026-11-27'], ['F002', 'high', 'Security Team', '2026-12-02'], ['F003', 'high', 'Payments Team', '2026-12-17']];

  /* ================= 10. BOUNDED AGENTIC ================= */
  A({
    id: 'agentic', group: K.GROUPS[4], title: 'Bounded Agentic Intelligence', nav: 'Bounded Agentic Intelligence', pills: ['meas', 'sim', 'prop'],
    hook: 'Multi-step investigation with hard limits, inherited authorization and human review.', dur: 24,
    lede: 'Some questions need several strategies in sequence. SentinelIQ’s investigation is an agent with the autonomy removed where it is dangerous: a fixed step cap, a time budget, no dynamic tools, no arbitrary SQL, no writes, and the caller’s own permissions at every step.',
    scope: { v: 'investigation workflow: ≤ 4 steps, 60 s cooperative budget, routing validation 4/4, each step verified; audit via correlation IDs in PostgreSQL', p: 'tamper-evident (hash-chained) audit; automatic ticket creation for review' },
    beats: B(['Four steps, four strategies, one report.', 'Budgets bound the work and what can go wrong.', 'Every step runs as the caller and is audited.', 'Anything incomplete goes to a human.']),
    build(inner) {
      const defs = [
        { id: 'run', label: 'Plan & run', dur: 22, beats: B(['Step 1 · hybrid search: the current policy.', 'Step 2 · temporal: the policy that applied in 2025.', 'Step 3 · graph: the audited system and its owner.', 'Step 4 · SQL: open findings. Report assembled.']),
          mount(body) {
            const secs = INV.steps.map((st) => h('div', { class: 'pgx', style: { marginBottom: '8px' } }, h('h6', {}, st.id + ' · ' + st.title, h('span', { class: 'pill2 v', style: { marginLeft: '8px' } }, st.strategy)), h('p', { class: 'mini2', html: st.answer.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') }), h('p', { class: 'mini2' }, h('span', { class: 'pill2 g' }, st.trust + ' @ ' + st.conf), `${st.citations.length} citation${st.citations.length > 1 ? 's' : ''} · ${fmt(st.latency, 0)} ms · ${st.vcalls} verification call`)));
            const sum = h('p', { class: 'mini2' }, `Total: ${INV.steps.filter((x) => x.status === 'supported').length} of 4 steps supported · ${INV.citations} citations · mean verification confidence ${INV.mean_conf} · workflow ${fmt(INV.workflow, 1)} ms (client ${fmt(INV.client)} ms) · routing calls 0 · verification calls 4 · corrective attempts 0 · extra synthesis calls 0.`);
            body.append(...secs, sum, K.sec('Open findings returned by step 4', h('table', { class: 'tbl-sm' }, h('tbody', {}, FIND.map((f) => h('tr', {}, f.map((x) => h('td', {}, x))))))));
            return { tick(t) { K.rev(secs, t, 0, 0.9); } };
          } },
        { id: 'budget', label: 'Budgets & failure', dur: 20, beats: B(['A plan longer than 4 steps is rejected before it runs.', 'The time budget is checked before each step, not during it.', 'So the last step can overshoot; incomplete work is flagged.']),
          mount(body) {
            let n = 4, d = 10; const out = h('div');
            const draw = () => { if (n > 4) { out.innerHTML = ''; out.append(h('p', {}, h('span', { class: 'pill2 r' }, 'rejected'), 'ValueError: plan has more than MAX_STEPS = 4 steps. Nothing executes.')); return; }
              let el = 0; const rows = []; for (let i = 0; i < n; i++) { if (el >= 60) { rows.push({ l: 'Step ' + (i + 1) + ' (skipped)', s: el, d: 0.01, c: 'var(--red)', t: 'budget exhausted' }); continue; } rows.push({ l: 'Step ' + (i + 1), s: el, d, c: el + d > 60 ? 'var(--amber)' : 'var(--teal)', t: `${el}–${el + d} s` + (el + d > 60 ? ' overshoot' : '') }); el += d; }
              const incomplete = rows.some((r) => r.t === 'budget exhausted'); out.innerHTML = ''; out.append(V.gantt({ rows, max: Math.max(70, el), div: 1, unit: ' s', w: 720, ml: 120 }), h('p', {}, h('span', { class: 'pill2 ' + (incomplete ? 'a' : 'g') }, incomplete ? 'status ≠ complete → requires_review' : 'complete'), `Elapsed ${el} s against a 60 s budget${el > 60 ? ' (overshoot ' + (el - 60) + ' s, because the check runs before a step starts)' : ''}.`));
            };
            body.append(UI.controls(UI.slider('Plan length (steps)', 1, 6, 1, n, null, (x) => { n = x; draw(); }), UI.slider('Seconds per step (simulated)', 2, 40, 1, d, null, (x) => { d = x; draw(); })), out, K.note('The measured Apex investigation used 17.3 s of the 60 s budget. Budgets are <i>cooperative</i>: they cannot interrupt a running model call.')); draw();
            return { tick(t) { n = Math.min(6, 1 + Math.floor(t * 6)); d = t > 0.5 ? 25 : 10; draw(); } };
          } },
        { id: 'audit', label: 'Authorization & audit', dur: 20, beats: B(['Each step inherits the caller’s authorization context.', 'Each step is audited under one correlation ID.', 'Proposed: chain the audit hashes so tampering is detectable.']),
          mount(body) {
            const EVS = ['investigation.started', 'step I01 hybrid', 'step I02 temporal', 'step I03 graph', 'step I04 sql', 'report.released']; let tamper = false; const out = h('div');
            const draw = () => { out.innerHTML = ''; let ok = true; let chain = '0'.repeat(8); const tb = h('tbody'); EVS.forEach((e, i) => { const txt = tamper && i === 2 ? 'step I02 temporal (edited)' : e; const stored = V.sha256(chain + '|corr-7f3a|' + e).slice(0, 8); const check = V.sha256(chain + '|corr-7f3a|' + txt).slice(0, 8); const good = check === stored; if (!good) ok = false; tb.append(h('tr', { class: ok ? '' : 'rowhl' }, h('td', {}, i + 1), h('td', {}, txt), h('td', { class: 'mono' }, stored), h('td', {}, good && ok ? h('span', { class: 'pill2 g' }, 'valid') : h('span', { class: 'pill2 r' }, 'broken')))); chain = stored; });
              out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['#', 'Event', 'hash(prev + event)', 'Chain'].map((x) => h('th', {}, x)))), tb), K.note(tamper ? 'Editing one event invalidates it and every later link; the edit is detectable.' : 'Each row’s hash covers the previous hash, so history cannot be rewritten silently.')); };
            body.append(UI.toggle('Tamper with event 3', false, (v) => { tamper = v; draw(); }), out, K.sec('What the agent cannot do', h('ul', { class: 'mini2' }, ['Dynamic tool execution: false', 'Arbitrary SQL: false', 'External writes: false', 'Additional synthesis calls: 0', 'Steps run under the caller’s AuthorizationContext and need knowledge:query', 'Plan > 4 steps raises ValueError'].map((x) => h('li', {}, x)))), K.note('<b>Today:</b> events are recorded with a correlation ID in a PostgreSQL <code>audit_events</code> table, which is <i>not tamper-proof</i>. The hash chain above is the proposed tamper-resistant design from the post-release backlog (SHA-256 is computed live).')); draw();
            return { tick(t) { const n = t > 0.7; if (n !== tamper) { tamper = n; const c = body.querySelector('input[type=checkbox]'); if (c) c.checked = n; draw(); } } };
          } },
        { id: 'review', label: 'Human review', dur: 14, beats: B(['A complete, supported report needs no review.', 'Anything else is routed to a person with the evidence attached.']),
          mount(body) {
            let st = 'complete'; const out = h('div'); const SC = { complete: ['4/4 supported', 'No review needed', 'g'], partial: ['3/4 supported, 1 partially supported', 'requires_review: attach step evidence and verifier labels', 'a'], timeout: ['2/4 run, budget exhausted', 'requires_review: incomplete investigation', 'a'], conflict: ['conflicting evidence at step 2', 'requires_review: show both versions', 'r'] };
            const draw = () => { const c = SC[st]; out.innerHTML = ''; out.append(h('p', {}, h('span', { class: 'pill2 ' + c[2] }, c[1])), h('p', { class: 'mini2' }, c[0]), K.note('Rule: <code>requires_review = status ≠ complete</code>. Ticket creation is simulated here; automatic ticketing is not implemented.')); };
            body.append(UI.seg([{ v: 'complete', l: 'Complete' }, { v: 'partial', l: 'Partial' }, { v: 'timeout', l: 'Budget exhausted' }, { v: 'conflict', l: 'Conflict' }], st, (v) => { st = v; draw(); }), out); draw();
            return { tick(t) { const ks = Object.keys(SC); const n = ks[Math.min(3, Math.floor(t * 4))]; if (n !== st) { st = n; body.querySelectorAll('.seg button').forEach((b, i) => b.classList.toggle('on', ks[i] === n)); draw(); } } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Apex Financial investigation', { m: 'Supported steps, citations, verification confidence, latency', b: 'Four separate questions asked by hand', c: 'One bounded workflow: hybrid → temporal → graph → SQL', r: '4/4 supported · 7 citations · mean confidence 0.9575 · workflow 17,291.7 ms (client 19,988 ms) · 0 routing calls, 4 verification calls', n: '1 investigation, 4 steps', t: 'Step latencies 8,592.84 / 3,681.19 / 2,465.71 / 2,551.84 ms; first step slowest', d: 'Cap at 4 steps; revisit only with a longer-running worked example' }),
      evi('Routing validation inside the agent', { m: 'Plan steps routed to the intended strategy', b: '—', c: 'Planner validation', r: '4/4', n: '4 steps', t: 'Tiny sample', d: 'Extend with multi-audit investigations' }),
      evi('Autonomy limits', { m: 'Static properties', b: 'Open-ended tool-using agent', c: 'No dynamic tools, no arbitrary SQL, no external writes, 0 extra synthesis calls', r: 'All four verified in the workflow tests; budgets are cooperative and can overshoot', n: 'Code-level', t: 'Less flexible than a general agent; cannot interrupt a running call', d: 'Prefer bounded determinism for compliance work' }),
    ],
    story: { problem: 'Open-ended agents can loop, wander, write, and widen their own access.', idea: 'Keep the useful part, multi-step composition across strategies, and fix the plan length, time, tools and permissions in advance.', result: 'The Apex investigation completed 4/4 steps with 7 citations in 17.3 s, and anything incomplete is routed to a person.' },
    deeper: '<pre class="code">investigate(q, ctx):\n  plan = planner(q); assert len(plan) ≤ 4\n  for step in plan:\n      if elapsed ≥ 60 s: status = incomplete; break          # cooperative check\n      run step under ctx (needs knowledge:query)\n      record_audit(correlation_id, step)\n  requires_review = status ≠ complete</pre>',
    refs: ['anth-agents', 'anth-multi', 'openai-data-agent', 'repo-agent'],
  });

  /* ================= 11. MEMORY, CACHING, CONSISTENCY ================= */
  const SC = R.semcache;
  A({
    id: 'memory', group: K.GROUPS[5], title: 'Memory, Caching & Knowledge Consistency', nav: 'Memory, Caching & Consistency', pills: ['meas', 'sim', 'calc', 'prop'],
    hook: 'Fast answers that are never stale, never shared across scopes, never invented.', dur: 24,
    lede: 'Remembering a conversation and reusing an answer are the two most tempting shortcuts in an AI system, and the two most dangerous. This chapter shows how each is kept consistent with the registry, and why one popular shortcut was evaluated and rejected.',
    scope: { v: 'conversation memory (24 h TTL, owner-scoped), exact-query cache (in-process LRU, public-only, fingerprinted key), semantic answer reuse evaluated and rejected', p: 'distributed Redis cache; long-term preference memory' },
    beats: B(['Memory is scoped to its owner and expires.', 'The cache key proves freshness.', 'Exact cache: 288× on repeats.', 'Semantic reuse was evaluated and rejected.', 'Scaling out needs a shared cache: modelled, not built.']),
    build(inner) {
      const defs = [
        { id: 'mem', label: 'Conversation memory', dur: 18, beats: B(['A conversation belongs to one tenant and user.', 'It expires 24 hours after the last update.', 'Memory frames follow-ups; it is never evidence.']),
          mount(body) {
            let hr = 2, who = 'ana'; const out = h('div'); const CV = [{ o: 'ana', age: 1, t: 'MFA follow-ups' }, { o: 'ana', age: 20, t: 'Audit scope chat' }, { o: 'ben', age: 3, t: 'Finding triage' }, { o: 'ana', age: 30, t: 'Old thread' }];
            const draw = () => { out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Conversation', 'Owner', 'Age (h)', 'Visible to ' + who + '?'].map((x) => h('th', {}, x)))), h('tbody', {}, CV.map((c) => { const age = c.age + hr, vis = c.o === who && age < 24; return h('tr', { class: vis ? 'rowhl' : '' }, h('td', {}, c.t), h('td', {}, c.o), h('td', { class: 'n' }, age), h('td', {}, vis ? '✓' : c.o !== who ? '✗ other owner' : '✗ expired (expires_at ≤ now)')); }))), K.note('Rule: owned by (tenant, user) <b>and</b> <code>expires_at &gt; now</code>. Concurrent updates raise <code>MemoryConflict</code>. Validation: 10/10 database checks, 0 extra model calls for memory; one live follow-up first failed at verification confidence 0.71 and was recovered.<br><b>Proposed long-term preference memory:</b> an explicit, user-visible store (preferred answer format, usual audit scope), kept apart from conversation memory, deletable by the user, never used as evidence and never able to widen authorization.')); };
            body.append(UI.controls(UI.slider('Hours elapsed', 0, 30, 1, hr, null, (x) => { hr = x; draw(); }), UI.seg([{ v: 'ana', l: 'Ana' }, { v: 'ben', l: 'Ben' }], who, (v) => { who = v; draw(); })), out); draw();
            return { tick(t) { hr = Math.round(lerp(0, 30, t)); const sl = body.querySelector('input[type=range]'); if (sl) { sl.value = hr; sl.nextSibling.textContent = hr; } draw(); } };
          } },
        { id: 'fp', label: 'Fingerprints', dur: 20, beats: B(['The key hashes scope, document rows, version rows and a content fingerprint.', 'Edit a chunk: only the fingerprint notices.', 'Remove it from the key and a stale answer would be served.']),
          mount(body) {
            const S = { q: 'what is the current mfa policy', scope: 'public/analyst', ver: 3, chunk: 'MFA is mandatory for all users.', perm: 'knowledge:query' }; const use = { scope: true, rows: true, fp: true }; const out = h('div'); let base = null;
            const key = (st) => V.sha256(JSON.stringify([st.q, use.scope ? [st.scope, st.perm] : 0, use.rows ? ['doc-D7', 'v' + st.ver, 'active'] : 0, use.fp ? V.sha256(st.chunk) : 0]));
            const draw = () => { const k = key(S); if (base == null) base = k; const stale = k === base; out.innerHTML = ''; out.append(h('p', { class: 'mono' }, 'key = ' + k.slice(0, 32) + '…'), h('p', {}, k === base ? h('span', { class: 'pill2 a' }, 'same key as before') : h('span', { class: 'pill2 g' }, 'new key → cache miss → fresh answer')), h('p', { class: 'mini2' }, 'Current chunk text: “' + S.chunk + '”'));
            };
            const mut = (l, f) => h('button', { class: 'btn sm', onclick: () => { base = key(S); f(); draw(); } }, l);
            body.append(UI.controls(...Object.entries({ scope: 'authorization scope', rows: 'document + version rows', fp: 'content fingerprint' }).map(([k, l]) => UI.toggle(l, true, (v) => { use[k] = v; base = null; draw(); }))), h('div', { class: 'lane' }, mut('Edit a chunk', () => { S.chunk = S.chunk.includes('optional') ? 'MFA is mandatory for all users.' : 'MFA is optional for contractors.'; }), mut('Publish version', () => { S.ver++; }), mut('Change permission', () => { S.perm = S.perm === 'knowledge:query' ? 'knowledge:query+audit' : 'knowledge:query'; })), out,
              K.note('Each button records the key before the change, then shows whether the key moved. <b>Try:</b> untick “content fingerprint”, then edit a chunk: the key does not move, so an old answer would be served for new content. The shipped fingerprint is a SHA-256 over serialized section, parent-chunk and chunk rows (embeddings included) and costs <b>25.74 ms</b> on average (median 18.06, min 15.61, max 163.07; 20 runs). Caching is disabled whenever any row is non-public.')); draw();
            return { tick() {} };
          } },
        { id: 'exact', label: 'Exact cache', dur: 16, beats: B(['The first request pays the full pipeline: 9,798 ms.', 'Repeats cost 30–37 ms.', 'That is 288× faster, with no model call at all.']),
          mount(body) {
            const W = [36, 36, 30, 31, 37], m = W.reduce((a, b) => a + b) / W.length;
            body.append(V.hbars([{ l: 'Cold (full pipeline)', v: 9798, t: '9,798 ms', c: 'var(--amber)' }, ...W.map((w, i) => ({ l: 'Warm hit ' + (i + 1), v: w, t: w + ' ms', c: 'var(--teal)' }))], { max: 9798 }),
              h('p', {}, `Mean warm ${m} ms → speedup ${(9798 / m).toFixed(2)}× · latency reduction ${((1 - m / 9798) * 100).toFixed(2)}% · 5/5 hits · warm routing calls 0 · warm verification calls 0.`),
              h('table', { class: 'tbl-sm' }, h('tbody', {}, [['Store', 'Bounded in-process LRU, 128 entries, TTL 300 s'], ['Eligibility', 'public rows only; default off; needs Jev and cache enabled; semantic_answer_reuse = false'], ['Key', 'question + authorization scope + registry rows + content fingerprint'], ['Validation', '25/25 DB checks (15 authorization & invalidation, 10 derived-data freshness)']].map((r) => h('tr', {}, r.map((x) => h('td', {}, x)))))),
              K.note('<b>What this measured:</b> the local in-process cache. It did <i>not</i> measure Redis. A single-process cache is a stated limitation.'));
            return { tick(t) { K.rev([...body.querySelectorAll('.hb')], t, 0, 0.8); } };
          } },
        { id: 'sem', label: 'Semantic cache (rejected)', dur: 22, beats: B(['Idea: reuse an answer when a new question is “close enough”.', 'At 0.92 it is safe on these pairs but finds only 2 of 10 true paraphrases.', 'Lower the threshold and wrong answers appear.', 'Decision: do not enable semantic answer reuse.']),
          mount(body) {
            let th = 0.92; const out = h('div');
            const draw = () => { let tp = 0, fp = 0, tn = 0, fn = 0; SC.forEach((p) => { const hit = p.sim >= th; if (hit && p.eq) tp++; else if (hit) fp++; else if (p.eq) fn++; else tn++; });
              const prec = tp + fp ? (100 * tp / (tp + fp)).toFixed(0) + '%' : '—', rec = (100 * tp / (tp + fn)).toFixed(0) + '%';
              out.innerHTML = ''; out.append(h('table', { class: 'hm' }, h('tr', {}, h('th', {}), h('th', {}, 'same meaning'), h('th', {}, 'different meaning')), h('tr', {}, h('th', {}, 'cache hit'), h('td', { class: 'cellg' }, 'TP ' + tp), h('td', { class: fp ? 'cellr' : 'celln' }, 'FP ' + fp)), h('tr', {}, h('th', {}, 'cache miss'), h('td', { class: 'cella' }, 'FN ' + fn), h('td', { class: 'celln' }, 'TN ' + tn))), h('p', {}, `Threshold ${th.toFixed(2)} · precision ${prec} · recall ${rec} · ${fp} wrong answer${fp === 1 ? '' : 's'} would be served.`),
                h('div', { class: 'scroll', style: { maxHeight: '180px' } }, h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Pair', 'Cosine', 'Truly same?', 'At threshold'].map((x) => h('th', {}, x)))), h('tbody', {}, [...SC].sort((a, b) => b.sim - a.sim).map((p) => h('tr', { class: p.sim >= th && !p.eq ? 'rowhl' : '' }, h('td', {}, p.a + ' ↔ ' + p.b), h('td', { class: 'n' }, p.sim.toFixed(4)), h('td', {}, p.eq ? 'yes' : 'no'), h('td', {}, p.sim >= th ? (p.eq ? '✓ safe hit' : '✗ WRONG hit') : 'miss')))))));
            };
            const sl = UI.slider('Cosine threshold', 0.8, 0.98, 0.005, th, (x) => x.toFixed(3), (x) => { th = x; draw(); }); body.append(sl, out, K.note('<b>Decision: evaluated and rejected.</b> 20 labelled pairs (10 development, 10 held-out). At 0.92 each split gave TP 1, FP 0, TN 5, FN 4: precision 100% but recall 20%; combined TP 2, FN 8, FP 0, TN 10. Lowering to 0.90 admits 2 wrong answers, e.g. “mandatory vs optional MFA” (0.9141) and “permitted vs prohibited” (0.9053), which differ in meaning. Only the exact cache ships. A small sample, but the failure is structural: opposite statements are neighbours in embedding space.')); draw();
            return { tick(t) { th = t < 0.4 ? 0.92 : Math.round(lerp(0.92, 0.88, seg(t, 0.4, 0.8)) * 200) / 200; sl.set(th); draw(); } };
          } },
        { id: 'redis', label: 'Distributed cache', dur: 18, beats: B(['With several API replicas, each has its own cache.', 'A shared Redis cache turns many first-misses into one.', 'It costs a network round trip on every hit.']),
          mount(body) {
            let R_ = 4, n = 8, rtt = 1.5; const out = h('div');
            const draw = () => { const miss = R_ * (1 - Math.pow(1 - 1 / R_, n)); const hl = 1 - miss / n, hr = 1 - 1 / n; const cold = 9798, warm = 34;
              out.innerHTML = ''; out.append(V.hbars([{ l: 'Hit rate · per-replica caches', v: hl * 100, t: (hl * 100).toFixed(1) + '%', c: 'var(--amber)' }, { l: 'Hit rate · shared Redis', v: hr * 100, t: (hr * 100).toFixed(1) + '%', c: 'var(--teal)' }], { max: 100 }),
                h('p', {}, `Mean latency for ${n} identical requests: per-replica ≈ ${(((miss * cold) + (n - miss) * warm) / n / 1000).toFixed(2)} s · shared ≈ ${(((cold) + (n - 1) * (warm + rtt)) / n / 1000).toFixed(2)} s (each Redis hit adds ${rtt} ms).`),
                K.code('E[misses, local] = R · (1 − (1 − 1/R)^n)        # requests spread uniformly over R replicas\nE[misses, Redis] = 1\nhit latency, Redis ≈ 34 ms (measured local) + RTT (assumed)'));
            };
            const sR = UI.slider('API replicas', 1, 16, 1, R_, null, (x) => { R_ = x; draw(); }), sN = UI.slider('Identical requests within TTL', 2, 40, 1, n, null, (x) => { n = x; draw(); }), sT = UI.slider('Redis round trip (ms, assumption)', 0.3, 10, 0.1, rtt, null, (x) => { rtt = x; draw(); });
            body.append(UI.controls(sR, sN, sT), out); draw();
            return { tick(t) { R_ = Math.round(lerp(1, 12, ease(t))); sR.set(R_); draw(); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Exact cache', { m: 'Cold vs warm latency on the same question', b: 'Cold 9,798 ms', c: 'Exact-match in-process cache', r: 'Warm 36/36/30/31/37 ms (mean 34) · 288.18× · −99.65% · 5/5 hits · 0 routing and 0 verification calls when warm', n: '5 warm requests, 1 cold', t: 'Single process; public data only; 25.74 ms fingerprint per lookup; default off', d: 'Ship it default-off, public-only' }),
      evi('Semantic cache', { m: 'Precision/recall of reuse at cosine ≥ 0.92', b: 'Exact cache only', c: 'Reuse answers for close questions', r: 'Dev TP1 FP0 TN5 FN4; held-out the same: precision 100%, recall 20%; lower thresholds serve wrong answers (0.9141, 0.9053 are different-meaning pairs)', n: '20 labelled pairs (10 + 10)', t: 'Small, but opposite meanings embed close together', d: 'Rejected: do_not_enable_semantic_answer_reuse' }),
      evi('Freshness and authorization', { m: 'Database checks', b: 'Key from question text', c: 'Scope + rows + content fingerprint', r: '25/25 (15 + 10)', n: '25 checks', t: '~26 ms per lookup', d: 'Pay it' }),
      evi('Conversation memory', { m: 'Ownership, TTL, concurrency', b: '—', c: '24 h TTL, (tenant, user) owner, MemoryConflict', r: '10/10 DB checks; 0 additional model calls', n: '10 checks', t: 'Follow-up verification can fail (confidence 0.71, recovered)', d: 'Memory frames questions; evidence still comes from the registry' }),
      evi('Distributed cache (proposed)', { m: 'Modelled hit rate vs replicas', b: 'Per-process cache', c: 'Shared Redis cache with fingerprinted keys', r: 'Analytical only; Redis was not benchmarked', n: '—', t: 'Adds RTT to every hit; one more service to secure', d: 'Adopt only with replicas > 1' }),
    ],
    story: { problem: 'A cache that serves stale or cross-scope answers is worse than no cache; a memory that becomes evidence invents facts.', idea: 'Key every cached answer to scope, versions and content; scope memory to its owner and clock; reject shortcuts that fail on labelled data.', result: 'Repeats are 288× faster, freshness is verified 25/25, and semantic reuse stays off because 80% of paraphrases were missed and near misses flipped meaning.' },
    math: [{ eq: 'key = H(q ‖ scope ‖ rows ‖ H(content))', title: 'Cache key', why: 'Any change to scope, version or content changes the key.' }, { eq: 'speedup = 9798 / 34 = 288.18×', title: 'Warm hit', why: 'Mean of five warm requests.' }],
    deeper: '<pre class="code">eligible(request) := cache_enabled ∧ jev_enabled ∧ all(rows.classification = public)\nlookup(q) := LRU[128, ttl=300s].get(key(q, scope, rows, fingerprint))\nsemantic_answer_reuse := false   # evaluated: precision 100%, recall 20% at 0.92</pre>',
    refs: ['repo-cache', 'repo-memory', 'anth-context'],
  });

  /* ================= 12. ENGINEERING EVIDENCE ================= */
  const MECH = [
    ['Jev routing', 'Validated', '28/30 vs rules 23/30'], ['Jev semantic verification', 'Validated', '100% release accuracy, 0 unsafe (30 synthetic)'], ['Canonical Knowledge Registry', 'Validated', 'temporal DB 8/8; freshness 25/25'], ['Hybrid retrieval (dense + sparse + RRF)', 'Validated', '37/44 (84.09%)'], ['Temporal / graph / SQL', 'Validated', 'DB 29/29; live 17/19'], ['Bounded investigation', 'Validated', '4/4 supported, 7 citations'], ['Exact cache', 'Validated', '288×; 25/25'], ['Conversation memory', 'Validated', '10/10'], ['Authorization scope + model policy', 'Validated (red-team pending)', 'fail-closed; cache auth 15/15'],
    ['Semantic answer reuse', 'Evaluated, rejected', 'recall 20% at 0.92'], ['Query expansion variants', 'Evaluated, off by default', '−2.27 to −4.54 pp'],
    ['Structured tables, layout parsing, vision, canonical IR', 'Proposed', 'planned table-QA subset'], ['BGE cross-encoder + parallel retrieval', 'Proposed (projected)', '2,610.26 ms at 300 ms assumption'], ['HNSW + quantization', 'Proposed', 'no index today; analytical memory model'], ['Corpus-wide graph + graph-vector ranking', 'Proposed', 'illustrative'], ['Redis cache; preference memory', 'Proposed', 'analytical model'], ['Advanced ABAC; in-tenant models', 'Proposed', 'red-team gate'], ['Hash-chained audit', 'Proposed', 'live hash demo'],
  ];
  const DEC = [
    ['Modular monolith', 'Microservices', 'One deployable unit keeps transactions, authorization and audit in one boundary at this scale.'], ['PostgreSQL + pgvector', 'Dedicated vector DB', 'One store for rows, versions, vectors and audit keeps registry and derived data consistent; revisit at scale (chapter 4).'], ['Hybrid retrieval as default', 'Query rewriting, HyDE, RAG Fusion', 'Baseline 84.09% beat all four variants and was 14–80% faster.'], ['Query expansion off', 'On by default', 'No accuracy gain on 44 questions; large latency cost.'], ['Reject semantic answer reuse', 'Threshold-tuned semantic cache', 'Recall 20% at the safe threshold; wrong answers below it.'], ['Deterministic bounded investigations', 'Open-ended agent', 'Fixed steps, budget, tools, authorization; reviewable.'], ['Typed, restricted structured queries', 'Model-written SQL', 'Read-only, 2 s, ≤20 rows; refuses unsupported shapes.'], ['Fail closed', 'Fail open', 'Malformed policy, unverified evidence and failed verification all hold or abstain.'],
  ];
  A({
    id: 'engineering', group: K.GROUPS[5], title: 'Engineering Evidence: Governance, Observability & Research', nav: 'Engineering Evidence', pills: ['meas', 'calc', 'prop'],
    hook: 'Telemetry, experiments, decisions, and what is still unproven.', dur: 22,
    lede: 'A system is trustworthy to the extent its claims can be checked. This chapter is the audit of the audit: how the experiments were run, what resources they used, which decisions followed, and where the evidence stops.',
    scope: { v: 'tests, type checks, PostgreSQL integration, Alembic, Docker, readiness checks, ten benchmark families', p: 'held-out evaluation, production-scale load tests, cloud deployment, tamper-resistant audit' },
    beats: B(['Operate: what runs and what is recorded.', 'Observe: telemetry, calls, tokens and stage time.', 'Experiments: every benchmark, including failures.', 'Decisions: each tied to evidence.', 'Limits, stated plainly.']),
    build(inner) {
      const defs = [
        { id: 'op', label: 'Governance & audit', dur: 16, beats: B(['Every request carries a correlation ID.', 'Authorization, decisions and releases are recorded.', 'The record is useful but not yet tamper-proof.']),
          mount(body) {
            const rows = [['Identity & scope', 'AuthorizationContext (tenant, user, roles, permissions, attributes) from JWT/DB', 'Validated'], ['Decision record', 'Routing source (jev or deterministic_fallback), calls, tokens, latency stored on the plan', 'Validated'], ['Audit', 'record_audit with correlation_id into PostgreSQL audit_events', 'Validated · not tamper-proof'], ['Model governance', 'ModelExecutionAuthorizer: provider and model allowlists per classification', 'Validated'], ['Readiness', 'Docker Compose and readiness checks; Alembic migrations', 'Validated'], ['Telemetry', 'Per-request calls, tokens, stage latency, routing source, correlation ID; no p95 or cost yet', 'Validated · partial'], ['Tamper-evident audit', 'Hash-chained events (chapter 10 demo)', 'Proposed']];
            body.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Control', 'What exists', 'Status'].map((x) => h('th', {}, x)))), h('tbody', {}, rows.map((r) => h('tr', {}, h('td', {}, r[0]), h('td', {}, r[1]), h('td', {}, h('span', { class: 'pill2 ' + (r[2] === 'Proposed' ? 'a' : 'g') }, r[2])))))));
            return { tick(t) { K.rev([...body.querySelectorAll('tbody tr')], t, 0, 0.9); } };
          } },
        { id: 'obs', label: 'Observe & telemetry', dur: 18, beats: B(['Telemetry records calls, tokens and latency for each request.', 'Heavier strategies spend more of both.', 'Provider cost telemetry is still incomplete.']),
          mount(body) {
            const A_ = R.ablation; const tb = h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Configuration', 'Embed', 'Generate', 'Rerank', 'Input tokens', 'Output tokens', 'In-tokens / question'].map((x, i) => h('th', { class: i ? 'n' : '' }, x)))), h('tbody', {}, A_.map((a) => h('tr', {}, h('td', {}, a.name), h('td', { class: 'n' }, a.calls.embedding_api_calls), h('td', { class: 'n' }, a.calls.generation_calls), h('td', { class: 'n' }, a.calls.reranker_calls), h('td', { class: 'n' }, fmt(a.calls.input_tokens)), h('td', { class: 'n' }, fmt(a.calls.output_tokens)), h('td', { class: 'n' }, fmt(a.calls.input_tokens / a.total))))));
            body.append(tb, K.sec('Where one baseline query spends its time (mean, ms)', V.hbars([['Rerank', 'average_rerank'], ['Generation', 'average_generation'], ['Sparse', 'average_sparse'], ['Dense', 'average_dense'], ['Parent expansion', 'average_parent_expansion'], ['Fusion', 'average_fusion']].map(([l, k]) => ({ l, v: R.stages[k], t: fmt(R.stages[k], 2) })), { max: 2500 })), K.note('Telemetry here means the per-request counters the system records: model calls, input and output tokens, stage latency, routing source and correlation ID. Provider cost and token telemetry are incomplete (stated limitation), so this page reports counts and tokens, not currency. Averages hide tail latency; no p95 was recorded.'));
            return { tick(t) { K.rev([...body.querySelectorAll('.hb')], t, 0.2, 0.9); } };
          } },
        { id: 'exp', label: 'Experiments', dur: 22, beats: B(['Ten experiment families.', 'Sample sizes are small and said so.', 'Failures are listed with their causes.']),
          mount(body) {
            const E = [['Retrieval ablation', '44 q × 5 configs', 'Accuracy, latency, Recall@5, MRR, nDCG', 'Baseline 37/44 beats 4 variants', 'Single run; document-level labels'], ['Routing', '30 queries', 'Joint path + strategy accuracy', 'Jev 28/30 · rules 23/30', 'Failures R03, R30 are guards'], ['Evidence verification', '30 cases', 'Release accuracy, unsafe releases', '26.7% → 100%; 22 → 0', 'Synthetic; trust labels 28/30'], ['Corrective retrieval', '10 cases', 'Recovery, unsafe releases', '3/3 recovered; 0 unsafe', 'Simulated retrieval'], ['Claim verification', '5 cases', 'Claim-level accuracy', '3/5 (60%); 0 unsafe', 'Tiny'], ['Specialised retrieval', '29 DB + 19 live', 'Correct answers', 'DB 29/29; live 17/19', 'Previous-version generation; multi-hop verification'], ['Exact cache', '5 warm + 1 cold', 'Latency, calls', '288×', 'Local cache, not Redis'], ['Semantic cache', '20 pairs', 'Precision, recall', 'Rejected', 'Small'], ['Investigation', '1 case, 4 steps', 'Support, citations, latency', '4/4; 7 citations', 'Single example'], ['Memory', '10 checks', 'Ownership, TTL, conflict', '10/10', 'Live follow-up needed one recovery']];
            body.append(h('div', { class: 'scroll' }, h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Experiment', 'Sample', 'Measured', 'Result', 'Caveat'].map((x) => h('th', {}, x)))), h('tbody', {}, E.map((r) => h('tr', {}, r.map((x) => h('td', {}, x))))))));
            return { tick(t) { K.rev([...body.querySelectorAll('tbody tr')], t, 0, 0.9); } };
          } },
        { id: 'dec', label: 'Decisions', dur: 18, beats: B(['Eight decisions, each with the alternative and the evidence.']),
          mount(body) {
            body.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Decision', 'Rejected alternative', 'Why'].map((x) => h('th', {}, x)))), h('tbody', {}, DEC.map((r) => h('tr', {}, r.map((x, i) => h('td', {}, i === 0 ? h('b', {}, x) : x)))))));
            return { tick(t) { K.rev([...body.querySelectorAll('tbody tr')], t, 0, 0.9); } };
          } },
        { id: 'limits', label: 'Validation & limits', dur: 20, beats: B(['What is validated.', 'What is only proposed.', 'What is missing.']),
          mount(body) {
            const st = (x) => (x.startsWith('Validated') ? 'g' : x.startsWith('Proposed') ? 'a' : 'r');
            body.append(h('p', { class: 'mini2' }, 'Engineering validation: 652 tests (as reported by the project owner), Ruff, Pyright, PostgreSQL integration tests, Alembic migrations, Docker build, readiness checks. A GitHub Actions workflow is configured; its execution has not yet been verified.'),
              h('div', { class: 'scroll', style: { maxHeight: '300px' } }, h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, ['Mechanism', 'Status', 'Evidence'].map((x) => h('th', {}, x)))), h('tbody', {}, MECH.map((r) => h('tr', {}, h('td', {}, r[0]), h('td', {}, h('span', { class: 'pill2 ' + st(r[1]) }, r[1])), h('td', {}, r[2])))))),
              K.sec('Stated limitations', h('ul', { class: 'mini2' }, ['No independent held-out evaluation; small benchmarks', 'Limited temporal and conversational grammar; literal graph entity resolution; restricted SQL vocabulary', 'Single-process cache; no atomic concurrent revocation; physical derived-data deletion incomplete', 'Pattern-based injection detection is incomplete; cross-tenant red-teaming and read-only DB credentials pending; audit not tamper-proof', 'Provider cost and token telemetry incomplete; no production-scale load test', 'The reference implementation is not production-certified'].map((x) => h('li', {}, x)))));
            return { tick() {} };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Experimental discipline', { m: 'Whether claims trace to artifacts', b: 'Informal “it works” claims', c: 'Every figure comes from a stored artifact; projections are labelled with assumptions', r: '10 experiment families; three decisions taken from the data (query expansion off, semantic reuse rejected, verification gate added)', n: 'See table', t: 'Small samples throughout', d: 'Next: a held-out evaluation set and a CI-executed benchmark run' }),
      evi('Observability and telemetry coverage', { m: 'What telemetry is recorded per request', b: 'Answer text only', c: 'Routing source, calls, tokens, latency, correlation ID, audit events', r: 'Per-stage latency and call counts available for all benchmark runs', n: '44-question runs', t: 'No p95; cost telemetry incomplete', d: 'Add percentile latency and provider cost before scaling' }),
    ],
    story: { problem: 'AI projects often ship claims, not evidence.', idea: 'Store every benchmark, keep samples and caveats beside the results, record the decisions, and mark what is only proposed.', result: 'Nine mechanisms validated, two evaluated and rejected, and seven proposals clearly labelled with the evidence they still need.' },
    deeper: '<p>Every figure in this chapter comes from a stored benchmark artifact; projections state their assumptions.</p>',
    refs: ['repo-bench', 'repo-deploy', 'anth-ctx-retr'],
  });

})();
