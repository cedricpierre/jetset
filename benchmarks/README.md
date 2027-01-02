# Jetset benchmarks

This private package compares Jetset, React, Vue, Solid, Svelte and a keyed native DOM implementation in the same Chromium browser. It is inspired by the list workloads in [js-framework-benchmark](https://github.com/krausest/js-framework-benchmark). It is a separate suite with a simpler DOM structure and independent measurements; its scores are not interchangeable with that project's published results.

## Run locally

Requires Bun 1.5, Node.js 22.12+ (or 20.19+) for the Vite toolchain, and Chromium. Install the independent dependencies and Playwright's browser once:

```sh
cd benchmarks
bun install --frozen-lockfile
bunx playwright install chromium
cd ..
bun run bench
```

On Linux, Playwright may also require system libraries (`bunx playwright install --with-deps chromium`). To use a locally installed compatible Chromium binary, set `CHROMIUM_PATH`.

```sh
bun run bench --framework jetset,solid --scenario shuffle,rotate
bun run bench --size 1000 --rounds 5 --warmup 2
git fetch origin main
bun run bench --framework jetset --compare origin/main
bun run bench --framework jetset,vanilla --size 10000 --memory
bun run bench --framework jetset --compare origin/main --micro --size 1000
```

`--compare` adds a Jetset build from the exact Git revision using a temporary detached worktree. It requires the Git ref to exist locally. The current build uses the working tree; reports record its HEAD and whether it is dirty. Comparisons are meaningful only when the input API still supports the adapter. The default runs 5 warmups and 30 measured samples per framework, scenario and size (1,000 and 10,000 rows). Use a quick filtered run for iteration; keep the full run for deliberate comparisons.

## Workloads

Each adapter receives the same deterministic immutable row snapshots (unique numeric ids and string labels). Unchanged records are shared between snapshots. Adapters retain row DOM identity across moves and label changes. React uses keyed memoized items, Vue compiled keyed list template with shallow-ref snapshots, Solid keyed store reconciliation and a For loop, Svelte keyed each with raw state, and Jetset reactive mapping with id keys. Vanilla is a straightforward keyed DOM reconciler using a Map and reverse insertion. It is a reference implementation, with no claim to optimal DOM moves.

| Scenario          | Operation                 |
| ----------------- | ------------------------- |
| create            | Empty list to N rows      |
| replace           | Replace all N ids         |
| update-one        | Update the middle label   |
| update-10-percent | Update every tenth label  |
| append            | Append 1,000 rows         |
| remove-middle     | Remove one middle row     |
| swap              | Exchange two distant rows |
| shuffle           | Seeded permutation        |
| rotate            | Rotate left by 20 rows    |
| clear             | Remove all rows           |

Each sample resets and mounts the initial snapshot before timing. Identical elements, styles, viewport, input and production builds are used. Framework order rotates between rounds. Each page is brought to the foreground before measuring. Input generation, navigation, setup and verification are outside the timed interval. After the update, the harness checks every label, id, order and surviving DOM node. Failures abort the run.

## Metrics and limitations

- **Update** measures the state write through the framework's DOM flush (React uses flushSync; Vue and Svelte wait for their own tick).
- **Update + layout** also forces a layout via a bounding rectangle read. This is the primary comparison metric.
- **Frame proxy** waits for two animation frames after the layout read. It includes refresh scheduling and provides an approximate opportunity to paint; it does not measure actual compositor presentation time.
- **Memory** (optional) samples Chromium's JavaScript heap after forced garbage collection on empty, mounted and cleared states, separately from timings. Reports show differences from the empty baseline. These figures exclude native DOM, graphics memory and other browser allocations. Negative deltas can occur.
- **Median and p95** are calculated independently for each metric using interpolation. Raw samples are preserved. Run multiple full independent sessions on an idle machine before interpreting small differences. Results are specific to the workload, engine, hardware and versions.
- These are snapshot update workloads. They do not measure each library's fastest possible targeted mutation API, startup/download speed, hydration, or every application rendering pattern.

Results are stored in timestamped `benchmarks/results/` directories (ignored by Git). Open the generated `index.html` to select size and metric and compare frameworks; `results.json` contains raw measurements, environment, exact dependency versions and commit information. Keep the results locally to build a history. No automatic Pages deployment or timing-based CI threshold is enabled.

## Maintenance

```sh
cd benchmarks
bun run check
bun run build
```

Dependencies are pinned and locked inside this directory, independent of the framework package. Do not optimize benchmark adapters by changing the work they perform or calling framework internals. Preserve the existing semantic regression tests in the root project. Use `--micro` for Jetset-only batches of proxy, effect, binding and widget creation, updates and disposal. Microbenchmarks run on detached native DOM and are reported separately from rendering scenarios.
