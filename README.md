# Beyond Retrieval: Engineering an Enterprise Knowledge Intelligence System

A static, dependency-free interactive case study of SentinelIQ (vanilla HTML/CSS/JS, no build step).
Open `index.html` through any static host, e.g. `python3 -m http.server`.

## Structure: 12 chapters

| # | Chapter |
|---|---------|
| 1 | Anatomy of SentinelIQ|
| 2 | The Canonical Knowledge Registry|
| 3 | Multimodal Document Intelligence|
| 4 | Representing Knowledge at Scale|
| 5 | Enterprise Authorization & AI Sovereignty|
| 6 | Jev: Adaptive Decision Intelligence|
| 7 | Hybrid Retrieval & Ranking Intelligence|
| 8 | Beyond Vector Search|
| 9 | Evidence Before Answers|
| 10 | Bounded Agentic Intelligence|
| 11 | Memory, Caching & Knowledge Consistency|
| 12 | Engineering Evidence: Governance, Observability & Research|

Start with the Overview (the case for fit, with sources). Each chapter: one visual with internal tabs, a player directly beneath it (autoplay, 1.25×, pause/scrub/speed),
a compact Validated/Proposed scope line, an always-visible **Engineering evidence** block
(measured · baseline · changed · result · sample · trade-off · decision), and a “Go deeper” fold (math, pseudocode, sources).

## Files
- `js/core.js` registry, playback engine, router, chapter renderer (scope, evidence, spotlight badge)
- `js/viz.js` components, SHA-256, tabbed host · `js/kit.js` shared helpers
- `js/ch_a.js` cover, ch 1–3 · `ch_b.js` ch 4–6 · `ch_c.js` ch 7–9 · `ch_d.js` ch 10–12 + Sources
- `js/data_real.js`, `js/data_real2.js` numbers read from the project’s benchmark artifacts (ablation, stages, investigation, semantic cache; 30 routing cases; 30 evidence cases)
- `js/refs.js` sources · `css/style.css`

## Honesty conventions
Badges: **Measured** (from artifacts) · **Illustration** (deterministic sample data) · **Analytical model** (arithmetic from stated assumptions) · **Proposed mechanism** (designed, not benchmarked in SentinelIQ).
Benchmarks are development benchmarks on a small synthetic corpus from different checkpoints. No model is called in the browser.
Deep links: `#c=<chapter-id>&t=<0..1>`.
