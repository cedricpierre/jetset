# Architecture audit and CI roadmap

Audit snapshot: main `6bdb973b6a60a9d13b37b6a92c9e7d5dd14e8774` (December 30–31, 2026). Source inspection covered the core, DOM, native widget, router and store boundaries, representative UI components and guide/CI configuration, plus the test inventory and relevant test implementations. This is a static architecture review, not an exhaustive audit of every UI component or a new performance benchmark.

## Findings

| Priority | Finding | Evidence and follow-up |
| --- | --- | --- |
| P0 | Baseline CI is red. | [CI run 208](https://github.com/cedricpierre/jetset/actions/runs/52855141215) reports 184 pass, 1 fail: `serializes boolean attributes like setAttribute and removes nullish values` in `packages/dom/tests/modifiers.test.ts:435`, expected `"false"`, received null. Build/typecheck/lint steps were skipped. [Pages run 28](https://github.com/cedricpierre/jetset/actions/runs/52855141146) also failed. Historical baseline; the HTML attribute change replaces the incorrect boolean string expectation with presence assertions. |
| P1 | Native modifier contract is inconsistent. | `Field.required/disabled` and `Input.readOnly/autocomplete` eagerly call `toValue`, losing reactivity. `Button.disabled` and `Textarea.readOnly` pass booleans to generic `attr`, whose string serialization can make native boolean attributes present even for false. The HTML attribute fix centralizes presence semantics and removes the redundant native modifiers. Generic attributes and ARIA retain string serialization. Browser verification remains a separate CI proposal. |
| P1 | Package boundaries are documented but not enforced. | Core has an intentional existing runtime cycle between `reactivity.ts` and `mapping.ts`; the DOM renderer avoids a Widget runtime cycle by constructor injection. A naive zero-cycle gate will fail existing code. Baseline known cycles, forbid new cycles and cross-module boundary violations, then simplify the existing cycle only if warranted. |
| P1 | Browser behavior and JS consumers lack equivalent automated checks. | Bun tests use instrumented DOM doubles. `tsconfig.json` includes package TypeScript and a historical examples glob, not the current JS UI/example/site. Native boolean presence, focus, form behavior, navigation and MutationObserver ordering merit real-browser regression checks. Build success alone does not validate these behaviors. |
| P2 | Documentation drift. | Older wording describes only input/checkbox bindings although Select and Textarea are implemented, mentions an absent `example/tests/model.test.js`, and historical benchmark notes reference removed scripts. Use the current tree as truth; treat experiment results as historical. Correct durable facts in relevant guides when changing them. |
| P2 | Performance protection is partial. | Modifier tests already count Map/Set allocation in important static cases. List tests count writes, sibling scans, anchors and moves; preserve these deterministic contracts. No active benchmark script or performance CI gate exists. `reactivity.ts` still has per-write allocation paths (e.g. Set of changed keys); measure before redesigning. |
| P2 | Passing coverage is not an architecture gate. | CI generates coverage but sets no explicit threshold; strict TypeScript checks and Biome are valuable but do not detect public API drift or semantic duplication. Review complexity and ownership explicitly. |
| P2 | Main has no branch protection in the branch response. | Required status checks were reported as off at audit time. Consider owner-controlled required PR checks after restoring a green baseline; do not mutate repository settings without approval. |

## Already automated

`.github/workflows/ci.yml` installs Bun 1.2.15 and frozen dependencies, runs tests with coverage, builds ESM/declarations, type-checks, lints/formats and verifies the npm archive with `npm pack --dry-run`. `bun run check` is the canonical local non-formatting validation. The Pages workflow runs the full check and assembles the site on PRs; deploy is limited to authorized main events. These controls are configured, but the audited baseline is failing.

## Proposed incremental gates (not configured by this PR)

| Order | Check | Concrete acceptance criterion | Mode |
| --- | --- | --- | --- |
| 1 | Restore baseline | All existing checks pass; add a focused browser-correct boolean-modifier regression. Do not conflate fixing the test with changing its contract. | Required |
| 2 | Dependency boundaries | Inspect imports with TypeScript AST or a dev-only dependency analyzer. Enforce the diagram in architecture.md, disallow internal aggregate imports, forbid new runtime cycles; explicitly baseline the core pair. Check that the root package has zero runtime dependencies. | Required |
| 3 | Public surface | Generate a deterministic entry-point export/signature baseline from declaration output, test representative consumer imports against the packed package, and require explicit review for diffs. No snapshots of private implementation. | Required after baseline |
| 4 | Browser smoke/regression | Run a minimal real-browser fixture against the built bundle: native boolean/ARIA, writable vs derived input, select mutations, forwarded root remount, keyed reorder with focus and native RouterLink. Verify homepage/UI/example load without uncaught errors. Keep browser tooling dev-only. | Required after stable |
| 5 | Deterministic performance invariants | Keep existing operation-count and allocation tests; extend only with meaningful regression scenarios (no extra observer registration, unchanged DOM writes, retained keyed refresh). | Required |
| 6 | Dead code and duplication | Report unused private exports/dead code and significant duplicated blocks; review false positives for intentionally public types, UI catalog and tests. Start advisory; never automatically remove public exports. | Advisory |
| 7 | Performance measurement | For a hot-path PR, compare base and candidate with identical browser/runtime, warmups, multiple alternating samples and workload; separate construction, mount, update, teardown and optional heap. Use temporary harnesses unless a permanent one is approved. Do not hard-gate arbitrary wall-clock percentages on shared runners. | PR evidence / advisory |
| 8 | Coverage and complexity | Track uncovered changed branches and notable complexity changes; require justification for increases in hot-path complexity or ownership mechanisms. Tune thresholds from a green baseline rather than invent targets. | Advisory |

Use a single CI entry where practical; avoid duplicating expensive jobs solely to create impressive metrics. Introduce checks one at a time, prove they catch a real violation, and make them required only after false positives are understood. Branch protection and new dev tooling require separate maintainer approval.

## Validation report expectation

Each PR should record the base commit, relevant checks and their actual results, API/architecture implications, browser verification if relevant, any performance evidence and known failures or risks. For a documentation-only change, check links and changed paths; report the existing CI failure honestly rather than editing runtime code or marking validation green.
