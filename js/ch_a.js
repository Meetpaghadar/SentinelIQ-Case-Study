/* Cover + Chapters 1–3 */
(function () {
  'use strict';
  const { h, seg, ease, lerp, fmt } = SQ; const V = Viz; const A = SQ.add; const B = K.B; const R = SQ.REAL;
  const evi = (title, o) => Object.assign({ title }, o);

  /* ================= OVERVIEW ================= */
  const PRINC = [
    ['Context before cleverness', 'The model is already capable. What it lacks inside a company is the company itself: which document is current, who may see it, what evidence a decision rests on. SentinelIQ’s job is to supply that governed context, and to decide, per question, which knowledge, representation, strategy and evidence fit the task.', 'jev', 'Jev and adaptive retrieval'],
    ['One knowledge service, many consumers', 'Sources stay where they are; a single governed layer makes them queryable through one interface. A copilot, an agent and a review dashboard get the same permissions, the same versions and the same proof, instead of each rebuilding retrieval its own way.', 'anatomy', 'The five planes'],
    ['Every kind of knowledge, one contract', 'Enterprise questions are about text, but also about dates, counts and relationships. Semantic search, temporal resolution, graph traversal and structured queries sit behind one planner and return one evidence format.', 'beyond', 'Beyond vector search'],
    ['Knowledge connected to decisions', 'The value is not an answer on a screen; it is a decision that can be defended. Entities, policies, systems and owners are linked, security rules travel with the data, and multi-step investigations end in a reviewable report.', 'agentic', 'Bounded investigation'],
    ['Trust is engineered, then measured', 'Registry identity, authorization, an evidence gate, telemetry and an audit trail make the system answerable to the people who rely on it, and every claim here is tied to a benchmark or labelled as a proposal.', 'evidence', 'The evidence engine'],
  ];
  const USE = [
    ['Finance', '“Which expense and approval policy applied to a claim dated March 2025?”', 'Policies change by date; the old edition must still answer old cases.', 'Registry lifecycle, temporal retrieval', 'registry'],
    ['Legal and contracts', '“Which agreements renew this quarter, and what are their termination terms?”', 'Needs dates and counts across many documents, with exact clause citations.', 'Structured and temporal retrieval, evidence with page and version', 'beyond'],
    ['Engineering', '“Which services depend on the payment gateway, and who owns them?”', 'Answers live in relationships across runbooks, design notes and postmortems.', 'Graph traversal, hybrid retrieval', 'beyond'],
    ['People and HR', '“What is the current leave policy for contractors in this region?”', 'Regional editions, and some documents must stay restricted by role.', 'Authorization scope, model policy by classification', 'authz'],
    ['Operations', '“What is the current procedure for vendor onboarding at site B?”', 'Procedures are revised often; a stale answer causes real errors.', 'Versioned registry, exact cache with freshness checks', 'memory'],
    ['Security and IT', '“Is MFA mandatory for remote administrators, and since when?”', 'A confident wrong answer is a control failure.', 'Evidence release gate; abstains when unsupported', 'evidence'],
    ['Risk, audit and compliance', '“Which open findings affect the audited system, and who owns them?”', 'Requires joining findings, systems and owners across sources.', 'Bounded multi-step investigation', 'agentic'],
    ['Shared AI platform', 'Copilots, agents and dashboards that all need the same governed context.', 'Each team rebuilds retrieval and permissions differently.', 'One service with scope, model policy, telemetry and audit', 'engineering'],
  ];
  A({
    id: 'cover', custom: true, title: 'Beyond Retrieval', nav: 'Overview',
    render(page) {
      page.classList.add('cover');
      const b = R.ablation[0];
      page.append(h('div', { class: 'crumb' }, 'Overview · an interactive engineering case study'),
        h('h1', {}, 'Beyond Retrieval'),
        h('h2', {}, 'Engineering an Enterprise Knowledge Intelligence System'),
        h('p', { class: 'abs' }, 'SentinelIQ is an enterprise knowledge intelligence layer. It turns scattered policies, records and relationships into governed, current, evidence-backed context that people, applications and AI agents can act on, and it declines to answer when the proof is missing. Twelve chapters follow one investigation, Apex Financial audit AUD-2026-014.'),
        h('div', { class: 'go' }, h('button', { class: 'btn primary', onclick: () => SQ.go('anatomy') }, 'Start the tour →')));
      page.append(h('div', { class: 'sect-title' }, 'Our architectural philosophy: organisational context as infrastructure'),
        h('p', { class: 'lede2' }, 'SentinelIQ is not a chat interface over documents. It is the layer that turns an organisation’s scattered knowledge into governed context that people, applications and AI agents can rely on. Five principles shape every chapter.'),
        h('div', { class: 'casegrid' }, PRINC.map((c, i) => h('div', { class: 'casecard' }, h('small', {}, 'Principle ' + (i + 1)), h('b', { style: { fontFamily: 'var(--serif)', fontWeight: 500, fontSize: '18px', margin: '4px 0' } }, c[0]), h('p', {}, c[1]), h('div', { class: 'cf' }, h('button', { class: 'link', onclick: () => SQ.go(c[2]) }, 'See: ' + c[3] + ' →'))))));
      page.append(h('div', { class: 'sect-title' }, 'Where it fits in an organisation'),
        h('div', { class: 'fitrow' },
          h('div', { class: 'fitcol' }, h('small', {}, 'Systems of record'), h('ul', {}, ['Policy and document repositories', 'Audit, risk and GRC records', 'Operational databases', 'Ticketing and case systems'].map((x) => h('li', {}, x)))),
          h('div', { class: 'fitarrow' }, '→'),
          h('div', { class: 'fitcol' }, h('small', {}, 'Enterprise data infrastructure'), h('ul', {}, ['Data warehouse and lake', 'Content and storage platforms', 'Identity and access management', 'Integration pipelines and connectors (proposed)'].map((x) => h('li', {}, x)))),
          h('div', { class: 'fitarrow' }, '→'),
          h('div', { class: 'fitcol core' }, h('small', {}, 'SentinelIQ: governed knowledge service'), h('ul', {}, ['Registry: versions and lifecycle', 'Authorization and model policy', 'Adaptive retrieval across strategies', 'Evidence and release gate, audit'].map((x) => h('li', {}, x)))),
          h('div', { class: 'fitarrow' }, '→'),
          h('div', { class: 'fitcol' }, h('small', {}, 'Consumers'), h('ul', {}, ['Copilots and chat interfaces', 'Agents and audit workflows', 'Review queues and dashboards', 'Any application via an API'].map((x) => h('li', {}, x))))));
      page.append(h('div', { class: 'sect-title' }, 'Where it is useful across the enterprise'), h('div', { class: 'usegrid' }, USE.map((u) => h('button', { class: 'usecard', onclick: () => SQ.go(u[4]) }, h('b', {}, u[0]), h('p', { class: 'q' }, u[1]), h('p', {}, h('i', {}, 'What makes it hard: '), u[2]), h('p', {}, h('i', {}, 'What answers it: '), u[3])))));
      page.append(h('div', { class: 'tilegrid', style: { marginTop: '26px' } },
        h('div', { class: 'tile' }, h('b', {}, '21 → 28 / 30'), h('span', {}, 'routing decisions correct: first deterministic rules vs Jev')),
        h('div', { class: 'tile' }, h('b', {}, '26.7% → 100%'), h('span', {}, 'release-decision accuracy; unsafe releases 22 → 0')),
        h('div', { class: 'tile' }, h('b', {}, '84.09%'), h('span', {}, `${b.passed} of ${b.total} questions answered correctly by hybrid retrieval; four query-rewriting variants all scored lower`)),
        h('div', { class: 'tile' }, h('b', {}, '288×'), h('span', {}, 'faster repeat answers from the exact cache: 9.8 s to 34 ms'))));
      const grid = h('div', { class: 'chapgrid' });
      SQ.chapters.filter((c) => !c.custom).forEach((c) => grid.append(h('button', { class: 'chapcard', onclick: () => SQ.go(c.id) }, h('small', {}, String(c.num).padStart(2, '0')), h('b', {}, c.title), h('span', {}, c.hook))));
      page.append(h('div', { class: 'sect-title' }, 'The twelve chapters'), grid);
    },
  });

  /* ================= 1. ANATOMY ================= */
  const PLANES = [
    { n: 'Data plane', s: 'what the system knows', c: ['Source files', 'Canonical Knowledge Registry', 'Multimodal Document Intelligence', 'Hierarchical chunks', 'Dense embeddings', 'Sparse index', 'Graph relations', 'Structured tables'] },
    { n: 'Decision intelligence', s: 'what to do with a question', c: ['Jev router', 'Deterministic analysis (advisory)', 'Fallback guards', 'Query plan'] },
    { n: 'Retrieval & reasoning', s: 'finding and connecting', c: ['Adaptive multi-strategy retrieval', 'Hybrid + rank fusion', 'Temporal', 'Graph', 'SQL', 'Bounded investigation'] },
    { n: 'Evidence & trust', s: 'proof before answers', c: ['Canonical Evidence Engine', 'Citation validator', 'Jev semantic verification', 'Corrective retrieval', 'Release policy'] },
    { n: 'Enterprise control', s: 'who, which model, what record', c: ['Authorization & AI sovereignty', 'Model execution policy', 'Audit trail', 'Telemetry', 'Exact cache', 'Conversation memory'] },
  ];
  const WHO = [
    { n: 'Jev', t: 'Decides and verifies', li: ['Routes each question to fast, normal, deep, temporal, graph or sql', 'Semantic verification of each claim: supported, partially supported, conflicting, insufficient', 'Returns a label plus confidence; never writes the answer'] },
    { n: 'OpenAI', t: 'Embeds, writes, and (historically) reranks', li: ['Embeddings for chunks and queries (1536-dim)', 'Answer generation from numbered evidence', 'The LLM reranker used in the measured baseline'] },
    { n: 'SentinelIQ', t: 'Owns control and release', li: ['Authorization scope and model-execution policy', 'Orchestration of strategies and budgets', 'Evidence identity validation and citation checks', 'The final decision to release, qualify or abstain'] },
  ];
  const WHOSTEPS = [
    ['Check permission and scope', 2], ['Choose a route', 0], ['Embed the query', 1], ['Retrieve and fuse candidates', 2], ['Rerank candidates', 1], ['Validate evidence identity', 2], ['Write a candidate answer', 1], ['Verify claims against evidence', 0], ['Release, qualify or abstain', 2],
  ];
  A({
    id: 'anatomy', group: K.GROUPS[0], num: 0, title: 'Anatomy of SentinelIQ', nav: 'Anatomy of SentinelIQ', pills: ['meas', 'sim', 'prop'],
    hook: 'Five planes, three owners, one rule: no answer without proof.', dur: 18,
    lede: 'An enterprise knowledge system is not a search box with a language model on top. It is five cooperating planes, three clearly separated owners of responsibility, and a strict rule that nothing is released without proof.',
    scope: { v: 'five planes and the Jev, OpenAI and SentinelIQ division of work', p: 'multimodal, distributed-cache and advanced-ABAC mechanisms shown in later chapters' },
    beats: K.B(['Start with the five planes.', 'Every step has one accountable owner.']),
    build(inner) {
      const defs = [
        { id: 'planes', label: 'Five planes', dur: 16, beats: B(['The data plane holds what the system knows.', 'Decision intelligence chooses how to handle the question.', 'Retrieval and reasoning finds and connects evidence.', 'The evidence plane checks proof before any answer.', 'The control plane governs who, which model, and what is recorded.']),
          mount(body) {
            const rows = PLANES.map((p) => h('div', { class: 'plane' }, h('h5', {}, p.n, h('small', {}, p.s)), h('div', { class: 'cmps' }, p.c.map((c) => h('span', { class: 'cmp' }, c)))));
            body.append(...rows, K.note('<b>Knowledge infrastructure.</b> One PostgreSQL database with pgvector holds documents, versions, sections, chunks (1536-dimension vectors), conversations and audit events; the original files sit in storage referenced by path. Derived structures (lexical index, graph relations, structured tables, cache) are rebuilt from the registry, never the other way round.'));
            return { tick(t) { const k = Math.min(4, Math.floor(t * 5)); rows.forEach((r, i) => r.classList.toggle('on', i === k)); } };
          } },
        { id: 'who', label: 'Who decides what', dur: 18, beats: B(['Jev supplies decisions and semantic verification.', 'OpenAI supplies embeddings, generation and the historical reranker.', 'SentinelIQ keeps authorization, orchestration, evidence validation and release.', 'Trace one question and see the owner of every step.']),
          mount(body) {
            const cols = WHO.map((w) => h('div', { class: 'col' }, h('h4', {}, w.n), h('p', { class: 'mini2' }, h('b', {}, w.t)), h('ul', {}, w.li.map((l) => h('li', {}, l)))));
            const steps = WHOSTEPS.map(([l, o], i) => h('tr', {}, h('td', { class: 'n' }, i + 1), h('td', {}, l), h('td', {}, h('span', { class: 'pill2 ' + ['v', 'a', 'g'][o] }, WHO[o].n))));
            body.append(h('div', { class: 'who' }, cols), K.sec('One question, nine steps', h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Step'), h('th', {}, 'Owner'))), h('tbody', {}, steps))),
              K.note('The rule that follows: a model may <i>propose</i> (a label, a draft, a ranking) but only SentinelIQ code can <i>release</i>. Authorization and evidence identity are never delegated.'));
            return { tick(t) { const k = t < 0.25 ? 0 : t < 0.5 ? 1 : t < 0.75 ? 2 : -1; cols.forEach((c, i) => c.classList.toggle('on', i === k)); const s = Math.min(8, Math.floor(ease(seg(t, 0.72, 1)) * 9)); steps.forEach((r, i) => r.classList.toggle('rowhl', t > 0.72 && i === s)); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Where a baseline query spends its time', { m: 'Mean stage latency per query', b: '5,192.82 ms total (hybrid + LLM reranker + generation)', c: 'Nothing yet: this is the profile that motivates chapters 6 to 8', r: 'rerank 2,467.26 ms (47.5%) · generation 1,743.97 · sparse 555.18 · dense 415.30 · parent expansion 6.55 · fusion 0.40', n: '44 questions, single run', t: 'Means hide tail latency; no p95 was recorded', d: 'Optimise the reranker and the sequential dense/sparse pair first' }),
      evi('The two decisions that most needed a model', { m: 'Routing correctness; release-decision accuracy', b: 'Deterministic rules 23/30 (76.67%); no gate 26.7% (8/30)', c: 'Jev decides routing; Jev verifies claims behind a release gate', r: 'Routing 28/30 (93.33%); release accuracy 100% with 0 unsafe releases (22 before)', n: '30 queries; 30 evidence cases', t: 'Extra calls: ~1.5 s per routing call, ~1.4 s per semantic verification', d: 'Spend model calls on decisions, keep authorization deterministic' }),
    ],
    story: { problem: 'A plain retrieve-and-generate pipeline answers confidently from whatever it finds, including superseded, unauthorized or contradictory text.', idea: 'Split the system into five planes with one owner per decision. Models propose; SentinelIQ’s own code authorizes, validates and releases.', result: 'Each later chapter zooms into one plane and shows the numbers that justified its design.' },
    deeper: '<p><b>Invariants.</b> (1) Every retrieval is scoped by a resolved authorization scope before ranking. (2) Every evidence item carries tenant, document, version and chunk identity. (3) A released answer must be supported, citation-valid and semantically checked. (4) Derived data is a function of the registry.</p><pre class="code">release(answer) :=\n  trust == supported\n  ∧ citations.passed ∧ semantic_checked\n  ∧ candidate ≠ ∅ ∧ ¬unauthorized</pre>',
    refs: ['anth-agents', 'lewis-rag', 'gao-survey'],
  });

  /* ================= 2. REGISTRY ================= */
  const V1 = ['Policy version 3. MFA is mandatory for all payment gateway users without exception.', 'Remote administrators must connect through the corporate VPN.', 'Access reviews are performed quarterly by the Security Team.', 'Privileged sessions are recorded and retained for 12 months.'];
  A({
    id: 'registry', group: K.GROUPS[1], title: 'The Canonical Knowledge Registry', nav: 'Canonical Knowledge Registry', pills: ['meas', 'sim', 'prop'],
    hook: 'One governed source of truth: identity, version, lifecycle, derived state.', dur: 20,
    lede: 'Everything downstream (chunks, vectors, graph edges, cached answers) is a function of one registry. Get identity and lifecycle right and the rest can be rebuilt, revoked and audited.',
    scope: { v: 'versioned documents, content-hash dedupe, lifecycle statuses, ingestion job ladder, embedding reuse, revocation of chunks', p: 'complete physical deletion of graph and cache derivatives; atomic concurrent revocation' },
    beats: B(['Identity: a content hash names every version.', 'Lifecycle decides which versions may answer.', 'Ingestion is a retried, observable job.', 'Derived state must follow every registry event.']),
    build(inner) {
      const defs = [
        { id: 'ident', label: 'Identity & versions', dur: 18, beats: B(['Hash each section and the whole document.', 'Edit a section to create version 2.', 'Only the changed section is re-embedded.']),
          mount(body) {
            const ta = V1.map((x) => { const e = h('input', { class: 'k', value: x }); e.addEventListener('input', () => draw(T)); return e; });
            const out = h('div'); let T = 1;
            const docHash = (a) => Viz.sha256(a.join('\n'));
            const draw = () => {
              const cur = ta.map((e) => e.value), h1 = docHash(V1), h2 = docHash(cur); const same = h1 === h2;
              const changed = cur.map((x, i) => x !== V1[i]); const nc = changed.filter(Boolean).length;
              out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, h('th', {}, 'Section'), h('th', {}, 'SHA-256 (v2, first 12)'), h('th', {}, 'Embedding'))),
                h('tbody', {}, cur.map((x, i) => h('tr', {}, h('td', { class: 'n' }, 's' + (i + 1)), h('td', { class: 'mono' }, Viz.sha256(x).slice(0, 12)), h('td', {}, changed[i] ? h('span', { class: 'pill2 a' }, 'regenerate') : h('span', { class: 'pill2 g' }, 'reuse')))))),
                h('p', { class: 'mono', style: { marginTop: '8px' } }, 'v1 ' + h1.slice(0, 16) + '…  v2 ' + h2.slice(0, 16) + '…'),
                same ? K.note('<b>Duplicate.</b> content_hash equals the latest version’s hash, so no new version is created and no embeddings are paid for.') : K.note(`<b>Version 2 created</b> (parent_version_id = v1, status draft → active, v1 → superseded). Embeddings: <b>${4 - nc} reused</b>, <b>${nc} generated</b> (${(100 * (4 - nc) / 4).toFixed(0)}% of section embeddings saved).`));
            };
            body.append(h('p', { class: 'mini2' }, 'Edit any section of the Payment Gateway Access Control Policy to create a new version. The hash is computed live in your browser.'), ...ta, out);
            return { tick(t) { T = t; const want = t > 0.4 ? V1[1].replace('corporate VPN', 'corporate VPN or approved bastion host') : V1[1]; if (ta[1].dataset.auto !== String(t > 0.4)) { ta[1].dataset.auto = String(t > 0.4); ta[1].value = want; } draw(); } };
          } },
        { id: 'life', label: 'Lifecycle', dur: 18, beats: B(['Six statuses: draft, active, superseded, expired, revoked, archived.', 'Current questions see only active versions.', 'A dated question may see the superseded edition that applied then.']),
          mount(body) {
            const V3 = [{ v: 1, s: 'superseded', f: 2019, u: 2025 }, { v: 2, s: 'superseded', f: 2025, u: 2026 }, { v: 3, s: 'active', f: 2026, u: null }, { v: 4, s: 'draft', f: null, u: null }, { v: 'x', s: 'revoked', f: 2025.5, u: 2025.6 }];
            let mode = 'current', yr = 2025.5; const out = h('div');
            const elig = (d) => mode === 'current' ? d.s === 'active' : (d.s === 'active' || d.s === 'superseded') && d.f != null && yr >= d.f && (d.u == null || yr < d.u);
            const draw = () => { out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('thead', {}, h('tr', {}, h('th', {}, 'Version'), h('th', {}, 'Status'), h('th', {}, 'Effective'), h('th', {}, 'May answer?'))), h('tbody', {}, V3.map((d) => h('tr', { class: elig(d) ? 'rowhl' : '' }, h('td', {}, d.v === 'x' ? 'v2-bis (illustrative)' : 'Policy v' + d.v), h('td', {}, h('span', { class: 'pill2 ' + ({ active: 'g', superseded: 'a', draft: '', revoked: 'r' }[d.s]) }, d.s)), h('td', {}, d.f ? `${Math.floor(d.f)} → ${d.u ? Math.floor(d.u) : 'now'}` : '—'), h('td', {}, elig(d) ? '✓ eligible' : '✗ excluded')))))); };
            const yrS = UI.slider('As-of date', 2019, 2026.9, 0.1, yr, (x) => x.toFixed(1), (x) => { yr = x; draw(); });
            body.append(UI.seg([{ v: 'current', l: 'Current question' }, { v: 'asof', l: 'As-of question' }], mode, (v) => { mode = v; draw(); }), yrS, out, K.note('Modelled on KnowledgeSnapshot, which defaults to <code>{ACTIVE}</code>. Draft and revoked versions are never eligible; timestamps must be timezone-aware. Revoking sets status to revoked, ends the effective window and deletes that version’s chunk, parent-chunk and section rows.'));
            return { tick(t) { if (t < 0.5) { mode = 'current'; } else { mode = 'asof'; yr = lerp(2026.2, 2025.5, seg(t, 0.5, 0.9)); yrS.set(yr); } draw(); } };
          } },
        { id: 'jobs', label: 'Ingestion jobs', dur: 18, beats: B(['A job advances through the status ladder.', 'Transient failures are retried three times with doubling delay.', 'Persistent failure becomes a dead letter, not a silent gap.']),
          mount(body) {
            const ladder = ['received', 'validating', 'parsing', 'normalizing', 'enriching', 'chunking', 'indexing', 'graph_processing', 'validated', 'active'];
            let fail = -1; const lane = h('div', { class: 'lane' }), info = h('div');
            const sel = UI.select([{ v: -1, l: 'No failure' }, { v: 2, l: 'Fail while parsing' }, { v: 6, l: 'Fail while indexing' }].map((o) => ({ v: String(o.v), l: o.l })), '-1', (v) => { fail = +v; draw(T); }, 'Inject failure');
            let T = 0;
            const draw = (t) => { lane.innerHTML = ''; const k = Math.floor(t * (fail < 0 ? ladder.length : fail + 1.99) - 0.001); const stop = fail >= 0 && k >= fail;
              ladder.forEach((x, i) => lane.append(h('span', { class: 'st ' + (stop && i === fail ? 'bad' : i < k && (fail < 0 || i < fail) ? 'done' : i === k && !stop ? 'on' : '') }, x)));
              if (stop) lane.append(h('span', { class: 'st bad' }, t > 0.9 ? 'dead_letter' : 'failed'));
              const att = stop ? Math.min(3, 1 + Math.floor(seg(t, (fail + 1) / (fail + 2), 0.97) * 3)) : 0;
              info.innerHTML = ''; info.append(K.code(`retry_call(attempts=3, initial_delay=0.25 s, backoff=×2)\n  retryable: OSError, TimeoutError, ConnectionError\n  delays: 0.25 s → 0.50 s → RetryExhaustedError\n${stop ? 'attempt ' + att + ' of 3 · retry_count=' + (att - 1) : 'no failure injected'}`)); };
            body.append(sel, lane, info, K.note('Each job stores <code>parser_version</code>, <code>chunker_version</code> (hierarchical-v1) and <code>embedding_version</code> (text-embedding-3-small-v1), so any change of recipe can be traced to the rows it produced and selectively reprocessed.'));
            return { tick(t) { T = t; draw(t); } };
          } },
        { id: 'cascade', label: 'Derived state', dur: 18, beats: B(['Publish, revoke or change a permission: what must move?', 'Each store has an owner and a rule.', 'Known gaps are listed, not hidden.']),
          mount(body) {
            const stores = ['Dense vectors', 'Sparse index', 'Graph relations', 'Exact cache', 'Conversation memory'];
            const EV = {
              publish: ['add rows', 'add rows', 'rebuild edges', 'key changes (fingerprint)', 'unaffected'],
              revoke: ['delete rows ✓', 'delete rows ✓', 'delete edges · gap', 'key changes · stale entry expires (TTL 300 s)', 'unaffected; evidence re-checked'],
              perm: ['unaffected', 'unaffected', 'unaffected', 'key changes (scope in key)', 'owner check on every turn'],
            };
            const cls = (s) => (s.includes('gap') ? 'cella' : s === 'unaffected' ? 'celln' : 'cellg');
            let ev = 'publish'; const out = h('div');
            const draw = () => { out.innerHTML = ''; out.append(h('table', { class: 'hm' }, h('tr', {}, h('th', {}, 'Store'), h('th', {}, 'What happens')), stores.map((s, i) => h('tr', {}, h('th', {}, s), h('td', { class: cls(EV[ev][i]) }, EV[ev][i]))))); };
            body.append(UI.seg([{ v: 'publish', l: 'Publish new version' }, { v: 'revoke', l: 'Revoke a version' }, { v: 'perm', l: 'Change a permission' }], ev, (v) => { ev = v; draw(); }), out, K.note('<b>Validated:</b> cache invalidation and derived-data freshness pass 25/25 database checks. <b>Known gap:</b> physical deletion of graph and cache derivatives on revoke is incomplete, and revocation is not atomic under concurrent writers; both are stated limitations, not hidden ones.'));
            return { tick(t) { ev = t < 0.34 ? 'publish' : t < 0.67 ? 'revoke' : 'perm'; draw(); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Version identity and embedding reuse', { m: 'Whether an unchanged section is re-embedded', b: 'Re-embed every section on every edit', c: 'Compare content hashes per section; reuse the stored vector when equal', r: 'Counters reused_embedding_count and generated_embedding_count recorded per reprocess; the demo above shows 3 of 4 reused for a one-section edit', n: 'Mechanism verified in tests; no aggregate cost benchmark was run', t: 'A hash match requires identical bytes; a reflowed paragraph re-embeds', d: 'Hash at section level; never trust titles or filenames for identity' }),
      evi('Temporal correctness from lifecycle', { m: 'Database validation of version selection', b: 'Latest-wins retrieval ignores history', c: 'Status + effective dates in KnowledgeSnapshot', r: 'Temporal 8/8 database checks; live end-to-end 7/8 (the miss is previous-version answer generation, not version selection)', n: '8 DB cases; 8 live cases', t: 'Live generation for the “previous version” question remains unreliable', d: 'Keep selection in the registry, generation downstream of it' }),
      evi('Cache freshness as a registry property', { m: 'Authorization, invalidation and derived-data freshness', b: 'Cache key from the question text only', c: 'Key includes scope, version rows and a content fingerprint', r: '25/25 DB checks (15 authorization & invalidation + 10 derived-data freshness); fingerprint costs 25.74 ms mean (median 18.06, max 163.07)', n: '20 fingerprint runs', t: 'Fingerprint adds ~26 ms per lookup against a 34 ms warm hit', d: 'Pay the fingerprint: stale evidence is worse than a slower hit' }),
      evi('Ingestion robustness', { m: 'Retry policy for transient IO errors', b: 'Fail the job on first error', c: '3 attempts, 0.25 s then 0.5 s delays', r: 'Policy implemented and unit-tested; terminal failure is explicit (failed / dead_letter)', n: 'No fault-injection benchmark', t: 'Up to 0.75 s of added wait per failing call', d: 'Bounded retries only; never retry non-transient errors' }),
    ],
    story: { problem: 'If versions, permissions and derived copies drift apart, an answer can quote a policy that was replaced or revoked.', idea: 'Make the registry canonical: content-hash identity, explicit lifecycle, versioned recipes, and rules for every derived store.', result: 'Temporal retrieval passes 8/8 database checks and cache freshness 25/25, with gaps stated.' },
    math: [{ eq: 'id(v) = SHA-256(bytes(v))', title: 'Identity', why: 'Equal hash ⇒ duplicate; no new version row.' }, { eq: 'saved = |unchanged sections| / |sections|', title: 'Embedding reuse', why: 'Only sections whose hash differs are sent to the embedding model.' }],
    deeper: '<pre class="code">UNIQUE (tenant_id, id)                 -- Document\nUNIQUE (document_id, version_number)    -- DocumentVersion\nDocumentVersion(content_hash, parent_version_id, status,\n  effective_from, effective_until, parser_version, embedding_version)\ninvariant: derived rows ⊆ rows of versions with status ∈ eligible(mode)</pre>',
    refs: ['repo-models', 'repo-ingestion', 'pgvector'],
  });

  /* ================= 3. MULTIMODAL ================= */
  const cc = (L, size, ov) => (L <= size ? 1 : Math.ceil((L - ov) / (size - ov)));
  A({
    id: 'multimodal', group: K.GROUPS[1], title: 'Multimodal Document Intelligence', nav: 'Multimodal Document Intelligence', pills: ['meas', 'sim', 'prop'],
    hook: 'Read documents as documents: layout, tables, scans, figures, then a canonical IR.', dur: 22,
    lede: 'A policy is not a stream of characters. Tables carry meaning in their headers. Reading structure before chunking is the cheapest accuracy gain left.',
    scope: { v: 'PyMuPDF native extraction, markdown tables appended to text, hierarchical chunks 3000/300 and 900/150', p: 'layout-aware parsing, canonical document IR, multimodal embeddings, improved table extraction (all in the post-release backlog)' },
    beats: B(['Tables lose meaning when flattened.', 'One canonical IR separates parsing from everything else.', 'Chunk counts follow from the sizes.']),
    build(inner) {
      const defs = [
        { id: 'tbl', label: 'Layout & tables', dur: 18, beats: B(['A policy table as the reader sees it.', 'Flattened text drops the header from each row.', 'Structured extraction keeps header context, so the right cell answers.']),
          mount(body) {
            let st = false; const out = h('div');
            const rows = [['Payment admin', 'MFA', 'Required'], ['Remote user', 'MFA', 'Required'], ['Employee (on site)', 'SSO', 'Optional']];
            const draw = () => { out.innerHTML = ''; const q = 'Is MFA required for remote users?';
              out.append(h('div', { class: 'two' },
                h('div', { class: 'pgx' }, h('h6', {}, 'Source page'), h('table', {}, h('tr', {}, ['Role', 'Control', 'Requirement'].map((x) => h('th', {}, x))), rows.map((r) => h('tr', {}, r.map((x) => h('td', {}, x)))))),
                h('div', { class: 'pgx' }, h('h6', {}, st ? 'Structured: records with header context' : 'Flattened text'), st ? K.code(rows.map((r) => `{ role: "${r[0]}", control: "${r[1]}", requirement: "${r[2]}" }`).join('\n')) : K.code('Payment admin MFA Required Remote user MFA Required Employee (on site) SSO Optional')),
              ), h('p', { class: 'mini2' }, h('b', {}, 'Query: '), q), h('p', {}, st ? h('span', {}, 'Match: ', h('span', { class: 'mark' }, 'role = Remote user · control = MFA'), ' → Required. The cell is unambiguous and citable.') : 'The embedding sees a bag of words where “Required” and “Optional” are equally near “MFA”. A neighbouring row can win.'));
            };
            body.append(UI.seg([{ v: 'f', l: 'Flattened (today: markdown appended)' }, { v: 's', l: 'Structured (proposed)' }], 'f', (v) => { st = v === 's'; draw(); }), out);
            return { tick(t) { const n = t > 0.5; if (n !== st) { st = n; body.querySelector('.seg').firstChild; [...body.querySelectorAll('.seg button')].forEach((b, i) => { b.classList.toggle('on', i === (n ? 1 : 0)); }); draw(); } else if (!out.firstChild) draw(); } };
          } },
        { id: 'ir', label: 'Canonical document IR', dur: 18, beats: B(['Parse once into a canonical intermediate representation.', 'Chunking, embedding and indexing read the IR, never the PDF.', 'Version fields make every recipe change traceable.']),
          mount(body) {
            const ir = { document_id: 'doc_pg_policy', version_id: 'v3', parser_version: 'native+ocr', pages: [{ n: 1, blocks: [{ id: 'b1', type: 'heading', text: 'Payment Gateway Access Control Policy', bbox: [72, 80, 520, 110] }, { id: 'b2', type: 'paragraph', text: 'MFA is mandatory for all payment gateway users…', bbox: [72, 130, 520, 170] }, { id: 'b3', type: 'table', header: ['Role', 'Control', 'Requirement'], rows: 3, bbox: [72, 190, 520, 300] }, { id: 'b4', type: 'figure', caption: 'Payment flow', bbox: [72, 320, 520, 520] }] }] };
            const stages = ['parse', 'IR', 'chunk', 'embed', 'index']; const lane = h('div', { class: 'lane' }, stages.map((x) => h('span', { class: 'st' }, x)));
            body.append(lane, K.code(JSON.stringify(ir, null, 1)), K.note('<b>Contract.</b> Every block has a stable id, a type (heading, paragraph, table, figure, list), page and bbox. <b>Invariant:</b> chunk ⊆ ordered blocks of exactly one version; a chunk can always be traced back to page and region for citation. <b>Why:</b> swapping the parser (native, OCR, layout model) changes the IR producer, not the chunker, embedder or indexes.'), h('p', { class: 'mini2' }, 'Status: proposed. Today parse output feeds chunking directly and records parser_version, chunker_version and embedding_version on the version row.'));
            return { tick(t) { const k = Math.floor(t * 5.4); [...lane.children].forEach((e, i) => e.className = 'st ' + (i < k ? 'done' : i === k ? 'on' : '')); } };
          } },
        { id: 'chunk', label: 'Hierarchical chunks', dur: 14, beats: B(['Parents carry context, children carry precision.', 'Set a document length and read the counts.']),
          mount(body) {
            let L = 24000; const out = h('div');
            const draw = () => { const P = cc(L, 3000, 300); const per = cc(3000, 900, 150); const kids = P === 1 ? cc(L, 900, 150) : (P - 1) * per + cc(L - (P - 1) * 2700, 900, 150) ; out.innerHTML = ''; out.append(h('table', { class: 'tbl-sm' }, h('tbody', {}, [['Document length', fmt(L) + ' chars'], ['Parent chunks (3000 / overlap 300)', P], ['Child chunks (900 / overlap 150), approx.', kids], ['Embeddings to generate', kids + ' × 1536 dims'], ['Float32 vector storage', K.bytes(kids * 1536 * 4)]].map((r) => h('tr', {}, h('td', {}, r[0]), h('td', { class: 'n' }, r[1]))))), K.code('n(L, size, overlap) = L ≤ size ? 1 : ⌈(L − overlap) / (size − overlap)⌉\nparents = n(L, 3000, 300); children ≈ Σ over parents n(len, 900, 150)')); };
            body.append(UI.slider('Document length (characters)', 1000, 300000, 1000, L, (x) => fmt(x), (x) => { L = x; draw(); }), out, K.note('Children are retrieved; the parent is returned for context (parent expansion costs 6.55 ms on average). Counts here are analytical, from the formula, not from a corpus.'));
            return { tick(t) { L = Math.round(lerp(6000, 120000, ease(t)) / 1000) * 1000; draw(); } };
          } },
      ];
      return V.tabbed(inner, defs);
    },
    evidence: [
      evi('Structured tables (proposed)', { m: 'Planned: table-question accuracy, before and after', b: 'Markdown table appended to page text (current)', c: 'Header-preserving records (illustrative above)', r: 'No SentinelIQ measurement yet; do not read the example as a result', n: 'Planned: table subset of the 44-case benchmark', t: 'Parser complexity; table detection errors become evidence errors', d: 'Prototype behind a flag; ship only if the subset improves without regressing the 37/44 baseline' }),
      evi('Hierarchical chunking cost', { m: 'Chunk and storage arithmetic', b: 'Flat 900-character chunks', c: 'Parents 3000/300 + children 900/150', r: 'Counts and bytes follow from the formula (calculator above); parent expansion 6.55 ms mean', n: 'Analytical; parent expansion from 44 queries', t: '150-character child overlap raises child count by about 20% over no overlap', d: 'Retrieve small, answer with the parent' }),
    ],
    story: { problem: 'Text-only extraction flattens tables, ignores figures and silently returns nothing for scans.', idea: 'Read structure, route scans to OCR, understand figures with vision, and normalise everything to a canonical document IR before chunking.', result: 'The shipped base (native text, OCR trigger, tables, hierarchical chunks) is measured; the structural upgrades are specified with contracts and a planned evaluation, not claimed results.' },
    math: [{ eq: 'n(L,s,o) = ⌈(L − o)/(s − o)⌉', title: 'Chunk count', why: 'Windows of size s advance by s − o characters.' }],
    deeper: '<p>The IR is a data contract, not a model. Text, table cells and captions all become blocks with provenance, so downstream code (chunking, embedding, citation) is independent of how a block was produced.</p>',
    refs: ['docling', 'colpali', 'repo-ingestion'],
  });
})();
