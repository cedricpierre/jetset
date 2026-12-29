# DOM-first Widget experiment

Baseline: `c9308f4eb661b0bf85eb520c466787a7517d129b`. This is a prototype, not a proposed production merge.

## Phase 1: initial DOM-first prototype

### Design

- Native widgets prepare a detached root and primitive text during construction when a document is available. The public `element` getter remains undefined until mount.
- Static string classes avoid an effect and class ownership allocation for native roots. Safe static metadata attributes (id, title, role, data-* and aria-*) are applied directly; other attributes, styles, bindings and listeners retain mount-time behavior. Modifier configuration remains available for retagging and remounts.
- Default render/onMount no longer create lifecycle scopes unless event handlers or custom hooks require one. Static text is owned directly rather than wrapped in a separate mounted/disposer object.
- Composite widgets still render at mount time, preserving subclass initialization, forwarded roots and watcher ownership.
- `.when()` retains true unmount/remount semantics; no watchers are activated while unmounted. Initially hidden native widgets do allocate a detached root, unlike the baseline.
- Custom-element tags and construction without a document fall back to creation at mount time.

### Browser benchmark

Chromium 158.0.8127.0 (headless, Linux), Bun 1.2.15 browser bundles (unminified, matching builds), 3,000 rows per scenario, 6 warmups and 24 measured iterations per version, alternating execution order. Each run constructs fresh data/widgets, mounts into a connected host, forces layout separately, checks element counts and unmounts. Medians in milliseconds; component medians do not necessarily sum to the total median. This is a warmed mount benchmark, not a cold page-load or paint benchmark.

| Scenario           | Construct before → after | Mount before → after | Total before → after | Total change | With forced layout before → after |
| ------------------ | -----------------------: | -------------------: | -------------------: | -----------: | --------------------------------: |
| static             |              0.55 → 4.65 |          4.95 → 1.65 |          5.80 → 6.60 |         +14% |                     29.70 → 24.05 |
| decorated          |             0.55 → 11.80 |         19.10 → 2.15 |        20.05 → 13.70 |         -32% |                     39.15 → 30.10 |
| nested             |              0.80 → 7.70 |         25.90 → 4.00 |        27.20 → 12.00 |         -56% |                     70.90 → 47.80 |
| reactive-keyed     |              0.40 → 0.70 |        62.70 → 58.85 |        65.25 → 62.45 |          -4% |                     87.60 → 82.10 |
| conditional        |              0.60 → 3.55 |          8.55 → 4.10 |          9.55 → 8.95 |          -6% |                     22.35 → 23.85 |
| conditional-hidden |              0.55 → 2.55 |          2.45 → 2.40 |          3.65 → 6.25 |         +71% |                       4.00 → 6.45 |
| composite          |              0.95 → 1.75 |        24.45 → 20.05 |        25.65 → 25.35 |          -1% |                     46.40 → 49.45 |

### Reproduce

From a checkout of this branch, build the baseline in a separate checkout/worktree and the candidate in the current checkout using the same Bun version:

```sh
git worktree add --detach ../jetset-baseline c9308f4eb661b0bf85eb520c466787a7517d129b
bun build ../jetset-baseline/packages/index.ts --target=browser --outfile=../baseline.js
bun build packages/index.ts --target=browser --outfile=../candidate.js
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/benchmark-widget.mjs ../baseline.js ../candidate.js
```

Set `CHROMIUM_PATH` to an existing Chromium executable if needed. No benchmark dependency is added to the package manifest.

### Verification and limitations

- Baseline: 178 tests pass. Candidate: 180 tests pass (including two new regressions), and `bun run check` passes (tests, formatting, lint, typecheck, browser and declaration builds).
- The early construction of roots can change the timing of native DOM creation and safe metadata attributes; resource attributes and custom elements are deliberately deferred. This is a compatibility-conscious incremental experiment, not yet a full DOM-first subtree renderer.
- Eager DOM creation moves work into the constructor. Bare text and initially hidden widgets regress in total construction + mounting time; composite and keyed-list gains are modest in this run. The largest gains are for static classes/metadata and nested widgets. The first run had the same qualitative direction for static/decorated/nested cases but different magnitudes; timings vary with GC/JIT and scenario order.
- The implementation adds compatibility plumbing rather than reducing source lines. Do not merge as-is solely on the benchmark. A follow-up should isolate the no-scope/static-class changes from eager creation and consider how to avoid creating hidden roots, then benchmark real applications and update workloads.

## Phase 2: static modifiers and standalone conditions

This follow-up stays on the same experimental branch, after `5672fb5b1082daacc0b2e3048780045c6ab68ef9`.

- Removed the per-widget condition, anchor and subscription. Use `when(visible, () => new Text('Visible'))` instead of `new Text('Visible').when(visible)`. Initially hidden widget factories are never called. Passing an existing instance to `when()` remains supported where identity must be preserved. Standalone `when()` retains its original evaluation semantics: a factory can run again if the conditional expression is reevaluated.
- Static strings (including those mixed with reactive class inputs), static nested arrays and fixed boolean class records require no class watcher or ownership map. A static class on a composing widget protects an identically named reactive class on its forwarded root, and vice versa. Dynamic class inputs still merge their contributions and track shared ownership.
- Dynamic classes, style declarations, attributes and the protected `bind()` method share one internal activation path using `watchValue()`. Literal values apply once; reactive values register a disposer. A single plain style object needs no merge map. Empty native content needs no child collection.
- Reactive conditional content uses a trailing insertion anchor, rather than a redundant pair of fragment boundaries. Mapped rows retain their outer range boundaries as necessary for moves.
- Native widget construction still prepares detached DOM; composite `render()` still runs at mount. The public `element` getter remains mounted-only. Static resource attributes, reactive bindings and styles are not activated in the constructor.

The full check passes with 184 tests, including regressions for no Map/Set allocation with fixed modifiers, shared static/reactive classes on forwarded roots, nested reactive class proxies and lazy conditional construction with lifecycle disposal. The README, guide, example app and quickstart are migrated. The removal of the fluent `.when()` modifier is an intentional breaking API change.

### Browser benchmark, phase 2

Same Chromium/Bun configuration and 24 measured iterations, with one additional scenario of 10,000 rows, each decorated with five fixed class calls. Conditional scenarios use the fluent modifier in the old bundles and the lazy `when()` factory in the candidate. Unmount is measured after forcing layout. Each result includes construction and mount; median component times need not sum to the median total.

**Against main (`c9308f4`)** — medians in ms, final candidate build:

| Scenario           | Construction |         Mount |          Total | Change |     With layout |       Unmount |
| ------------------ | -----------: | ------------: | -------------: | -----: | --------------: | ------------: |
| static             |  0.50 → 3.40 |   3.30 → 1.75 |    3.90 → 4.80 |   +23% |   25.25 → 22.35 |   4.05 → 3.45 |
| decorated          | 0.70 → 13.95 |  19.50 → 2.00 |  20.35 → 16.50 |   -19% |   38.60 → 35.45 |   7.15 → 4.40 |
| five-fixed-classes | 2.55 → 63.25 | 128.55 → 8.45 | 135.05 → 77.65 |   -43% | 185.25 → 148.90 | 26.35 → 19.65 |
| nested             | 1.25 → 10.00 |  25.55 → 6.05 |  30.70 → 16.15 |   -47% |   79.00 → 64.40 | 23.50 → 17.45 |
| reactive-keyed     |  0.45 → 0.30 | 95.40 → 46.05 |  95.60 → 49.00 |   -49% |  113.55 → 60.85 |  10.70 → 9.20 |
| conditional        |  0.60 → 0.35 |   8.10 → 9.30 |    8.95 → 9.65 |    +8% |   20.95 → 24.05 |   8.30 → 5.80 |
| conditional-hidden |  0.40 → 0.20 |   3.30 → 4.65 |    3.80 → 5.15 |   +36% |     4.15 → 5.45 |   1.45 → 0.80 |
| composite          |  1.65 → 1.30 | 36.90 → 14.80 |  38.45 → 15.90 |   -59% |   62.65 → 36.90 |  18.70 → 6.40 |

**Against phase 1 (`5672fb5`)** — a separate alternating run, medians in ms:

| Scenario           |  Construction |         Mount |         Total | Change |     With layout |       Unmount |
| ------------------ | ------------: | ------------: | ------------: | -----: | --------------: | ------------: |
| static             |   7.15 → 7.30 |   2.90 → 1.80 |  10.15 → 8.90 |   -12% |   44.50 → 32.30 |   6.30 → 4.85 |
| decorated          | 14.80 → 15.15 |   3.25 → 2.95 | 17.60 → 18.00 |    +2% |   47.35 → 40.25 |   5.60 → 5.95 |
| five-fixed-classes | 51.00 → 46.10 |   4.30 → 5.70 | 56.25 → 53.55 |    -5% | 108.95 → 120.95 | 12.65 → 15.00 |
| nested             |  11.25 → 9.10 |   5.70 → 4.85 | 17.55 → 14.50 |   -17% |   54.40 → 52.05 | 14.15 → 11.80 |
| reactive-keyed     |   0.55 → 0.45 | 52.30 → 47.05 | 60.00 → 47.40 |   -21% |   80.80 → 72.40 |   8.05 → 6.85 |
| conditional        |   3.05 → 0.30 |   3.50 → 7.30 |   7.35 → 7.50 |    +2% |   20.95 → 22.05 |   6.45 → 6.20 |
| conditional-hidden |   3.25 → 0.30 |   4.40 → 3.00 |   7.90 → 3.45 |   -56% |     8.10 → 3.70 |   1.25 → 1.20 |
| composite          |   1.00 → 1.20 | 15.80 → 12.85 | 16.80 → 15.00 |   -11% |   31.75 → 34.85 |   9.25 → 5.55 |

The earlier verification run (before the final empty-content fast path and private binding type adjustment, neither exercised in these workloads) showed five fixed classes at 120.80 → 56.45 ms against main (−53%), and 60.60 → 61.90 ms against phase 1 (+2%). Composites improved by 51% against main and 38% against phase 1. Hidden conditionals changed by +13% versus main and −8% versus phase 1. The magnitude varies, and some small differences change sign between runs. Phase 1 already eliminated observers for native static string classes; phase 2 extends the optimization to composites and complex fixed inputs.

The experiment still regresses bare native text construction + mount against main. Visible conditionals are near parity or slightly slower, with hidden conditionals faster than phase 1 but not main. The lazy version avoids constructing hidden widgets altogether, but still needs a conditional subscription and a DOM insertion anchor. Forced layout and unmount timings are reported separately. These are isolated synthetic measurements, not comparisons with React or Solid or real application load performance.

### Retained JavaScript heap

For the five-fixed-classes scenario, a separate measurement using five fresh Chromium pages per bundle, explicit garbage collection and the CDP `Runtime.getHeapUsage` delta before/after mounting showed:

| Version | Retained JS heap increase (MB) |
| ------- | -----------------------------: |
| main    |                          12.80 |
| phase 1 |                           3.68 |
| phase 2 |                           3.56 |

Phase 2 retains approximately 72% less JS heap than main, and 3% less than phase 1. This metric excludes native DOM memory and process memory, and is not directly comparable with browser total memory readings. Reproduce with `node scripts/benchmark-widget-memory.mjs ../baseline.js ../phase1.js ../candidate.js`.
