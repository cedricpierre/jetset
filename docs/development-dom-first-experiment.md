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

## Phase 3: one root and one binding registry

This follow-up builds on phase 2 (`63604b6`). Native and composite widgets now store one root reference (`node`) plus an explicit `mounted` flag. The same detached root is used on the first mount, `element` still exposes only mounted roots, and unmount releases the reference. Retagging and remount preserve configured modifiers.

`class()`, `style()`, `attr()` and custom property bindings all register through `bind()`. There are no separate class, style or attribute arrays or a modifier-specific `applyModifiers()` pass. The registry preserves class/style/attribute/property precedence, drops overridden style declarations, retains one-way/two-way binding behavior, and merges successive fixed class strings into one replayable entry. Literal bindings do not subscribe. Safe static metadata is prepared eagerly and replays only when an earlier binding can overwrite the same attribute. Class getter descriptors are recognized as dynamic without evaluating them during registration. Shared dynamic classes continue to use reference counting; independently registered dynamic class inputs can have independent subscriptions.

Plain style declarations are collected at registration rather than mount; use reactive references/getters for values that change afterward. The internal registry requires ordering, replay and replacement metadata, so this is a simplification of widget state and execution paths, not a reduction in total source lines. The known conditional remount-on-unchanged-predicate and exception rollback issues from the audit are not addressed in this phase.

The full check passes with 189 tests, five more than phase 2. New regressions cover the single-root and single-registry state, accessor classes, style override and attribute order on remount, shared dynamic class ownership and coalescing of fixed class bindings.

### Browser benchmark, phase 3

Final build compared against phase 2 (`63604b6`) in the same Chromium configuration. Medians in milliseconds:

| Scenario | Construction | Mount | Total | Change | With layout | Unmount |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| static | 2.80 → 3.50 | 1.35 → 1.60 | 4.30 → 5.70 | +33% | 20.65 → 18.95 | 3.35 → 3.85 |
| decorated | 11.90 → 12.65 | 1.60 → 1.75 | 13.95 → 14.85 | +6% | 28.75 → 27.50 | 4.65 → 5.65 |
| five-fixed-classes | 52.75 → 67.00 | 7.05 → 7.25 | 62.15 → 75.85 | +22% | 124.05 → 136.50 | 17.95 → 19.20 |
| nested | 13.20 → 13.50 | 5.05 → 6.40 | 19.00 → 18.85 | -1% | 66.95 → 75.00 | 16.05 → 18.75 |
| reactive-keyed | 0.45 → 0.95 | 61.65 → 57.00 | 65.40 → 60.30 | -8% | 87.65 → 83.20 | 8.65 → 9.00 |
| conditional | 0.35 → 0.30 | 8.45 → 8.05 | 9.20 → 8.25 | -10% | 22.45 → 21.65 | 6.15 → 7.65 |
| conditional-hidden | 0.50 → 0.45 | 2.90 → 3.50 | 3.55 → 4.20 | +18% | 3.95 → 4.55 | 1.25 → 1.50 |
| composite | 1.65 → 1.20 | 12.95 → 16.95 | 15.05 → 18.30 | +22% | 33.35 → 33.25 | 6.80 → 8.05 |

Several scenarios fluctuate between runs. The previous run with the same registry but a different static-text cleanup path measured five fixed classes at 67.85 → 68.00 ms; the final run is 62.15 → 75.85 ms. This phase is an architectural experiment, not a confirmed across-the-board speedup. Fixed-class bindings still have zero subscriptions, but the replayable generic registry has a nonzero cost.

The separate retained JavaScript heap measurement for 10,000 widgets with five fixed classes was 3.56 → 4.28 MB (+20% compared with phase 2; still approximately 67% below the earlier main measurement of 12.80 MB). An initial one-closure-per-binding implementation retained 8.23 MB, so the final registry uses compact descriptors, coalesces fixed classes and allocates its first entry directly. Native DOM and process memory are not included.

## Phase 4: permanent native elements and direct literal modifiers

This phase intentionally simplifies the contract following phase 3 (`572020d`).

- Tags are fixed in the constructor: `new Box(content, 'section')`. The fluent `.tag()` method is removed, and the guide, examples, builder, site and table header implementation are migrated.
- Native widgets create one detached element and retain it across unmount/remount. The public `element` getter remains mounted-only. Native primitive text stays with its root; reactive children and subscriptions are disposed and recreated as needed.
- Static native classes, styles, attributes and property bindings write directly through `bind()`. They allocate no binding registry and are not replayed. Native widgets constructed without a document defer their static writes once until first mount. Resource attributes such as `src` can now trigger browser work earlier.
- The remaining lazy binding list stores activators and their stop functions; reactive bindings activate on mount and dispose on unmount. An attribute or style declaration replaces any previous binding for the same property. The former phase sorting is removed: literal writes are immediate, reactive writes run at mount and when dependencies change. Mixing shorthand/longhand CSS or overriding related DOM properties with different binding types can therefore differ from the old precedence.
- Composites are the deliberate exception: `render()` still runs on each mount so router outlets and render-scoped watchers work as before. They apply deferred modifiers to the rendered root. A newly returned widget may supply a different root; returning the same native widget reuses its DOM. A forwarded root is treated as part of the composite: persistent static DOM changes may remain if that root is subsequently reused independently.
- Dynamic class ownership is released on unmount, preventing stale counts on retained native roots.

The removed binding order/mode/options, replay storage, retagging and DOM cleanup code reduce `widget.ts` from 849 to 753 lines (96 lines, 11.3%). There are eight instance fields instead of nine; static native widgets have no retained `bindings`. The known `when()` predicate reevaluation and mount failure rollback issues remain separate work.

The full check passes with 192 tests. The new and adapted tests verify direct literal writes without a binding registry or remount replay, native/forwarded root reuse, no-document construction, reactive replacement while mounted, and cleanup during conditional unmount.

### Browser benchmark, phase 4

Construction + mounting, forced layout and teardown, measured in the same Chromium configuration. Each comparison alternates the respective two bundles; the candidate medians from different runs need not match.

**Against phase 3 (`572020d`)** — medians in milliseconds:

| Scenario | Construction | Mount | Total | Change | With layout | Unmount |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| static | 3.10 → 3.60 | 0.95 → 1.45 | 4.15 → 5.00 | +20% | 21.00 → 19.95 | 3.60 → 3.00 |
| decorated | 15.30 → 15.40 | 1.65 → 1.60 | 17.30 → 16.95 | -2% | 35.25 → 34.35 | 4.80 → 4.15 |
| five-fixed-classes | 64.65 → 59.30 | 7.50 → 6.95 | 75.85 → 69.60 | -8% | 132.20 → 131.25 | 18.30 → 14.65 |
| nested | 10.90 → 10.30 | 5.20 → 5.80 | 16.15 → 15.45 | -4% | 62.20 → 54.45 | 12.85 → 11.25 |
| reactive-keyed | 0.50 → 0.45 | 50.20 → 77.60 | 53.35 → 86.50 | +62% | 71.50 → 102.95 | 9.00 → 8.95 |
| conditional | 0.30 → 0.65 | 8.15 → 9.75 | 8.60 → 11.05 | +28% | 25.60 → 26.70 | 6.95 → 4.50 |
| conditional-hidden | 0.30 → 0.30 | 1.95 → 2.75 | 2.20 → 3.20 | +45% | 2.40 → 3.35 | 0.85 → 0.80 |
| composite | 1.00 → 1.00 | 11.45 → 12.20 | 12.55 → 13.15 | +5% | 26.90 → 27.25 | 5.60 → 5.75 |

**Against main (`c9308f4`)** — medians in milliseconds:

| Scenario | Construction | Mount | Total | Change | With layout | Unmount |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| static | 0.75 → 4.50 | 6.70 → 2.05 | 7.35 → 6.95 | -5% | 26.65 → 26.00 | 7.15 → 4.25 |
| decorated | 0.90 → 10.65 | 16.15 → 1.50 | 19.65 → 12.85 | -35% | 38.50 → 26.25 | 6.60 → 3.70 |
| five-fixed-classes | 2.55 → 57.85 | 85.35 → 4.70 | 92.90 → 63.90 | -31% | 143.00 → 113.50 | 25.70 → 11.80 |
| nested | 0.95 → 7.35 | 19.60 → 4.05 | 20.30 → 11.65 | -43% | 55.00 → 44.50 | 17.40 → 9.85 |
| reactive-keyed | 0.70 → 0.40 | 82.60 → 59.50 | 86.35 → 65.25 | -24% | 101.95 → 81.60 | 12.65 → 10.00 |
| conditional | 0.70 → 0.50 | 9.30 → 9.40 | 10.70 → 10.10 | -6% | 26.95 → 28.95 | 8.05 → 7.30 |
| conditional-hidden | 0.70 → 0.30 | 3.05 → 3.85 | 3.95 → 4.10 | +4% | 4.35 → 4.45 | 1.35 → 1.10 |
| composite | 1.15 → 1.30 | 24.60 → 12.35 | 25.80 → 13.60 | -47% | 42.40 → 28.10 | 13.60 → 5.90 |

### Retained JavaScript heap, phase 4

Five fresh Chromium pages per bundle, explicit garbage collection, 10,000 rows with five literal classes each:

| Version | Retained JS heap increase (MB) |
| ------- | -----------------------------: |
| main    |                          12.80 |
| Phase 3 |                           4.28 |
| Phase 4 |                           2.27 |

Phase 4 retains about 47% less JS heap than phase 3 and 82% less than main. This measurement excludes native DOM and total browser process memory. The native widget's binding list is absent in this scenario.

A second phase 3 comparison measured five literal classes at 56.40 → 47.50 ms (−16%), nested widgets at 13.90 → 9.45 ms (−32%), and reactive keyed lists at 57.80 → 57.10 ms (−1%, versus +62% in the first run). Bare text changed from 4.80 to 7.70 ms (+60%), visible conditions from 7.95 to 10.10 ms (+27%), hidden conditions from 5.00 to 6.40 ms (+28%), and composites from 15.15 to 15.50 ms (+2%). These synthetic runs have substantial JIT/GC variance; the literal-heavy memory improvement is reproducible and the timing gains on fixed-class and nested workloads recur, but the condition and bare-text regressions against phase 3 remain. No claims are made about React or Solid performance.

## Phase 5 — Rewrite the Widget class

Replaced the full class implementation on the existing experimental branch. The class now has seven instance fields: content, tag name, one DOM reference, a mounted flag, a mounted child, and two lazily allocated arrays for bindings and events. A forwarded composite root uses the same mounted-child disposal contract as native content; there is no separate root-widget field.

- One mount path handles native and composite roots. One release path handles normal teardown and failed initial mounts.
- All class, style and attribute modifiers continue to use `bind()`. Native literals are applied directly and retained neither as bindings nor as subscriptions. Shared dynamic classes still use ownership counts.
- Event handlers use one lazy array instead of nested maps. Callback identity, duplicate registration, native event context and lifecycle-scoped watchers are preserved.
- Watch scopes track whether they have been closed, without allocating a wrapper object when entering a managed callback.
- If a child or mount hook fails, mounted siblings and the failed root are disposed, and the same widgets can be mounted again. This is intentionally different from phase 4's partially mounted parent on failure.

The complete `widget.ts` decreases from 753 to 731 formatted lines (22 fewer); the class itself decreases from 327 to 305 lines, without moving class methods into another file. No public API changes relative to phase 4. The standalone `when()` factory is unchanged; redundant branch factory reevaluation remains separate work.

Verification: 194 tests passed, including rollback/retry and event watcher disposal regressions. Formatting, linting, TypeScript checking and build all passed.

### Preliminary browser benchmark, phase 5

Compared with phase 4 (`53747d2`), 8 measured alternating iterations, 2 warm-ups, on headless Chromium 140. The available browser did not provide valid text layout, so the local harness skipped the layout measurement; DOM counts and complete teardown were still asserted. These timings are preliminary (another benchmark process was active) and should not be used as evidence of a performance improvement.

| Scenario           | Construction (ms) |      Mount (ms) |      Total (ms) | Change | Unmount (ms) |
| ------------------ | ----------------: | --------------: | --------------: | -----: | -----------: |
| static             |       5.45 → 5.00 |     1.50 → 3.30 |     7.30 → 8.70 |   +19% |  1.05 → 1.20 |
| decorated          |     24.25 → 28.05 |     1.95 → 2.20 |   27.25 → 30.25 |   +11% |  2.10 → 1.70 |
| five-fixed-classes |    86.55 → 113.20 |    8.05 → 12.00 | 104.40 → 122.55 |   +17% |  7.00 → 7.50 |
| nested             |     14.75 → 15.10 |    8.90 → 11.20 |   23.40 → 27.00 |   +15% |  5.05 → 5.80 |
| reactive-keyed     |       0.50 → 0.85 | 138.35 → 106.40 | 138.90 → 112.50 |   -19% | 10.25 → 9.60 |
| conditional        |       0.65 → 0.65 |   19.65 → 16.85 |   20.50 → 17.85 |   -13% |  4.15 → 6.65 |
| conditional-hidden |       0.60 → 0.55 |     4.80 → 6.50 |     5.50 → 7.80 |   +42% |  1.75 → 2.05 |
| composite          |       3.90 → 3.55 |   25.75 → 38.45 |   29.00 → 43.50 |   +50% | 5.65 → 10.85 |

The rewrite is a code-quality experiment and is not yet a validated performance optimization. Do not merge based on these results.

## Phase 6 — Direct mounted children and binding activation

Ordinary mounted widgets now serve directly as their own disposal handles. The internal `MountedChild` union is either a Widget or a disposable content fragment; only keyed rows need the range object. A composite retains its rendered widget directly, rather than a separate object plus an unmount closure. It does not remove a root that has already been detached. A child that unmounts its parent during initial mounting is also disposed.

Binding activators receive the resolved element directly. Literal modifiers are written without passing through `watchValue`; existing native roots never retain a literal binding. Composite literals replay on the newly rendered root. Only bindings that produce a stop function are registered for cleanup. Lifecycle hooks are passed directly into the scope helper. Single-token fixed classes skip token splitting and visitor closure allocation, while maintaining shared class ownership and HTML whitespace semantics.

No public or protected API changes relative to phase 5. The instance field count remains seven. The formatted file increases from 731 to 754 lines (+23); the class itself increases from 305 to 312 lines. This is a reduction in runtime allocations and lifecycle indirection, not a reduction in source lines. `when()` itself is unchanged.

The full check passed: 198 tests, formatting, lint, type checking and build. Four additional tests cover direct composite ownership and exactly-once removal, parent unmount during child mounting, binding replacement/replay, and static class token handling.

### Browser benchmark, phase 6

Compared with phase 5 (`b080a7b`), using 24 alternating measurements and 6 warm-ups on Chromium 140, 3,000 rows per scenario except 10,000 rows with five fixed classes each. The benchmark now supports `JETSET_BENCH_LAYOUT=0`, used here because the available headless browser cannot lay out text reliably. The DOM node count and complete teardown are still checked; no layout metric is reported. Times are medians, in milliseconds.

| Scenario           |    Construction |           Mount |           Total | Change |       Unmount |
| ------------------ | --------------: | --------------: | --------------: | -----: | ------------: |
| static             |     7.30 → 7.25 |     1.85 → 1.30 |    10.20 → 8.90 |   -13% |   0.80 → 0.80 |
| decorated          |   19.95 → 17.30 |     2.00 → 1.95 |   22.50 → 19.20 |   -15% |   1.60 → 2.35 |
| five-fixed-classes | 201.25 → 142.80 |   11.60 → 13.55 | 232.80 → 156.60 |   -33% | 15.70 → 11.00 |
| nested             |   23.85 → 21.25 |    12.00 → 8.50 |   36.25 → 31.00 |   -14% |   8.95 → 8.45 |
| reactive-keyed     |     0.55 → 0.70 | 168.40 → 120.85 | 169.70 → 121.40 |   -28% |   6.35 → 9.95 |
| conditional        |     0.50 → 0.45 |    9.70 → 12.10 |   10.30 → 12.45 |   +21% |   3.65 → 3.65 |
| conditional-hidden |     0.40 → 0.40 |     3.95 → 4.20 |     4.35 → 4.70 |    +8% |   2.15 → 2.10 |
| composite          |     3.65 → 2.80 |   38.40 → 26.00 |   41.25 → 28.90 |   -30% |   9.70 → 7.05 |

Six of eight construction + mounting scenarios improved in this run. Visible/hidden conditional rendering worsened and reactive-keyed teardown also increased. These synthetic timings do not establish end-to-end rendering or cross-framework superiority.

The retained JS heap benchmark timed out during explicit garbage collection in this Chromium environment; no memory figure is claimed for phase 6.

## Phase 7 — Reactive content and text

The parent effect tracks the source and array structure. Child mounting and disposal run through the core's existing internal `untracked` helper. A child hook reading a reactive value no longer makes the parent rebuild its subtree when that value changes. The two regression tests for lifecycle reads and nested arrays failed on phase 6. The third test checks text identity, equivalent serialized values, cleanup and remount.

A text update compares the serialized value directly with the existing text node. The same effect can switch back to arbitrary content. Empty branches keep their insertion anchor where required and no longer create a disposable placeholder. The standalone `when()` factory and global `watchValue()` semantics remain unchanged. A predicate that reevaluates to the same boolean can still recreate a branch.

The full check passed with 201 tests. The Widget class has no new fields or methods. The file grew from 754 to 768 lines. The helper is imported internally and is not re-exported by the package entry point.

### Browser benchmark, phase 7

Compared with `0dc65b7` on headless Chromium 140. Each run uses 6 warm-ups and 24 alternating measurements. All scenarios use 3,000 rows except five fixed classes (10,000). Run with `JETSET_BENCH_LAYOUT=0` to skip layout in this environment. Numbers are medians in milliseconds. Each total includes construction and mount. Component medians need not add up to the median total. Type checking and build overlapped part of the full run.

| Scenario           |    Construction |           Mount |           Total | Change |       Unmount |
| ------------------ | --------------: | --------------: | --------------: | -----: | ------------: |
| static             |     8.90 → 9.80 |     1.70 → 1.85 |   11.25 → 11.50 |    +2% |   0.70 → 1.05 |
| reactive-text      |   21.90 → 17.85 |   27.65 → 18.25 |   50.35 → 35.85 |   -29% |   5.95 → 7.65 |
| decorated          |   20.85 → 19.80 |     2.45 → 2.05 |   23.25 → 22.35 |    -4% |   2.60 → 1.80 |
| five-fixed-classes | 122.20 → 120.75 |    8.90 → 10.15 | 136.85 → 136.85 |    +0% | 10.15 → 11.65 |
| nested             |   21.90 → 17.30 |     6.60 → 5.60 |   31.70 → 22.40 |   -29% |   6.55 → 5.45 |
| reactive-keyed     |     0.60 → 0.40 | 150.40 → 189.65 | 174.50 → 189.90 |    +9% | 11.95 → 10.00 |
| conditional        |     0.50 → 0.40 |   22.80 → 20.15 |   23.90 → 20.95 |   -12% |   7.55 → 7.15 |
| conditional-hidden |     0.40 → 0.50 |    10.85 → 7.80 |    11.95 → 8.65 |   -28% |   2.65 → 2.25 |
| composite          |     3.85 → 5.50 |   33.35 → 37.20 |   38.20 → 41.20 |    +8% |   9.85 → 9.45 |

Two isolated follow-up runs used the same sample counts. The second reversed the bundle order. Construction + mounting medians in milliseconds were as follows.

| Scenario           | First targeted run | Reversed order |
| ------------------ | -----------------: | -------------: |
| reactive-text      |      42.90 → 59.10 |  30.75 → 35.40 |
| conditional        |      25.15 → 27.10 |  14.80 → 13.45 |
| conditional-hidden |        9.65 → 8.60 |    4.45 → 4.40 |

A separate update test changed one shared reference ten times across 3,000 mounted text widgets and checked the final text and teardown. The median for all ten changes was 85.50 → 88.10 ms. The initial text improvement did not reproduce. Both targeted runs showed slower construction + mounting for text. The reliable result here is the removal of unintended lifecycle dependencies. Timings exclude layout and paint.

## Phase 8 — Reactive effects and scheduling

The scheduler drains the live pending Set in a single pass. Each effect stores the last flush ID and run count for cycle detection, replacing the per-flush Map. An array and cursor replace the effect's dependency Set. Each run retains the matching prefix of dependencies, disconnects the suffix on a mismatch and trims unused entries on exit, including exceptions. Subscriber sets still deduplicate repeated reads. The primitive Proxy path and public API are unchanged. The tradeoff is three numeric fields per effect. No heap savings were measured.

The full check passed with 205 tests. New tests exercise reordered and shortened dependency lists, cleanup after exceptions, cancellation and rescheduling during a flush, and self-disposal.

### Chromium 140 measurements against phase 7 (1ad4ced)

For ten synchronous changes to one shared reference with 3,000 mounted Text widgets, the median time in milliseconds across 24 alternating samples after six warm-ups was 63.05 → 27.60, 56.20 → 23.70 and 61.90 → 21.60. Run `node scripts/benchmark-reactivity.mjs baseline.js candidate.js` with two browser bundles. The timer excludes construction, teardown, layout and paint. The script checks final text and teardown. Two separate propagation tests with 10,000 effects sharing one source and no DOM measured 33.50 → 3.80 and 25.50 → 2.30 ms per write (31 measured samples).

Targeted construction + mount medians for 3,000 rows, in milliseconds, using the widget benchmark with layout disabled and bundle order reversed in the second run. Verification work overlapped part of the second run.

| Scenario            |         Run 1 |         Run 2 |
| ------------------- | ------------: | ------------: |
| Reactive text       | 25.05 → 24.55 | 36.15 → 37.55 |
| Conditional visible | 18.10 → 11.40 | 30.35 → 28.90 |
| Conditional hidden  |   2.90 → 2.10 |   8.05 → 9.25 |

The improvement is consistent for repeated updates. Initial reactive text mounting shows no reliable gain. Reactive text teardown took longer in both runs (1.90 → 2.85 and 4.85 → 5.85 ms).
