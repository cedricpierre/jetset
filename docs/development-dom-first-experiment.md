# DOM-first Widget experiment

Baseline: `c9308f4eb661b0bf85eb520c466787a7517d129b`. This is a prototype, not a proposed production merge.

## Design

- Native widgets prepare a detached root and primitive text during construction when a document is available. The public `element` getter remains undefined until mount.
- Static string classes avoid an effect and class ownership allocation for native roots. Safe static metadata attributes (id, title, role, data-* and aria-*) are applied directly; other attributes, styles, bindings and listeners retain mount-time behavior. Modifier configuration remains available for retagging and remounts.
- Default render/onMount no longer create lifecycle scopes unless event handlers or custom hooks require one. Static text is owned directly rather than wrapped in a separate mounted/disposer object.
- Composite widgets still render at mount time, preserving subclass initialization, forwarded roots and watcher ownership.
- `.when()` retains true unmount/remount semantics; no watchers are activated while unmounted. Initially hidden native widgets do allocate a detached root, unlike the baseline.
- Custom-element tags and construction without a document fall back to creation at mount time.

## Browser benchmark

Chromium 158.0.8127.0 (headless, Linux), Bun 1.2.15 browser bundles (unminified, matching builds), 3,000 rows per scenario, 6 warmups and 24 measured iterations per version, alternating execution order. Each run constructs fresh data/widgets, mounts into a connected host, forces layout separately, checks element counts and unmounts. Medians in milliseconds; component medians do not necessarily sum to the total median. This is a warmed mount benchmark, not a cold page-load or paint benchmark.

| Scenario | Construct before → after | Mount before → after | Total before → after | Total change | With forced layout before → after |
| --- | ---: | ---: | ---: | ---: | ---: |
| static | 0.55 → 4.65 | 4.95 → 1.65 | 5.80 → 6.60 | +14% | 29.70 → 24.05 |
| decorated | 0.55 → 11.80 | 19.10 → 2.15 | 20.05 → 13.70 | -32% | 39.15 → 30.10 |
| nested | 0.80 → 7.70 | 25.90 → 4.00 | 27.20 → 12.00 | -56% | 70.90 → 47.80 |
| reactive-keyed | 0.40 → 0.70 | 62.70 → 58.85 | 65.25 → 62.45 | -4% | 87.60 → 82.10 |
| conditional | 0.60 → 3.55 | 8.55 → 4.10 | 9.55 → 8.95 | -6% | 22.35 → 23.85 |
| conditional-hidden | 0.55 → 2.55 | 2.45 → 2.40 | 3.65 → 6.25 | +71% | 4.00 → 6.45 |
| composite | 0.95 → 1.75 | 24.45 → 20.05 | 25.65 → 25.35 | -1% | 46.40 → 49.45 |

## Reproduce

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

## Verification and limitations

- Baseline: 178 tests pass. Candidate: 180 tests pass (including two new regressions), and `bun run check` passes (tests, formatting, lint, typecheck, browser and declaration builds).
- The early construction of roots can change the timing of native DOM creation and safe metadata attributes; resource attributes and custom elements are deliberately deferred. This is a compatibility-conscious incremental experiment, not yet a full DOM-first subtree renderer.
- Eager DOM creation moves work into the constructor. Bare text and initially hidden widgets regress in total construction + mounting time; composite and keyed-list gains are modest in this run. The largest gains are for static classes/metadata and nested widgets. The first run had the same qualitative direction for static/decorated/nested cases but different magnitudes; timings vary with GC/JIT and scenario order.
- The implementation adds compatibility plumbing rather than reducing source lines. Do not merge as-is solely on the benchmark. A follow-up should isolate the no-scope/static-class changes from eager creation and consider how to avoid creating hidden roots, then benchmark real applications and update workloads.

