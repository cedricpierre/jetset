# Engineering principles

The goal is code that is easy to understand, change and run efficiently—not simply code that passes tests. Use the [architecture](architecture.md) as the current map and the [decision record](decisions.md) for established constraints.

## Design priorities

1. **Correctness and explicit ownership.** Every effect, native listener, observer, mounted node and cached entry must have a clear lifetime. Explain who creates and releases it, including replacement, remount, exception and reentrant callbacks.
2. **One mechanism per concern.** First look for `reactive`, `watchValue`, `batch`, `this.bind()`, the content renderer and existing mapping hooks. Extend a shared primitive only when the new behavior belongs there. Do not duplicate its lifecycle or scheduling in another module.
3. **Keep the common case small.** A widget with no reactive modifiers should not need observer collections, extra DOM nodes or a modifier registry. Avoid allocating fields, closures, arrays, maps or sets on hot paths without a use. A necessary collection is not inherently bad; do not trade clarity for speculative savings.
4. **Prefer native semantics.** Native elements, events, CSS properties and browser navigation are the implementation, not merely a rendering target. Avoid wrappers, synthetic events and custom behavior that duplicate the platform. Keep styled components in UI.
5. **Explicit APIs.** Use meaningful names such as identifier, binding and scope, and use the same terminology across tests and docs. Favor simple signatures, fluent native widgets, strong types and ordinary JavaScript composition. Avoid aliases and options without a concrete use case. Preserve existing behavior unless a breaking decision is approved.
6. **Minimum coherent change.** Remove obsolete machinery when replacing it. Do not increase the number of mechanisms or code paths merely to avoid changing an internal helper. Evaluate new abstractions by the concrete duplication/complexity they remove, not by line count.
7. **Measured optimization.** Correctness comes first. Compare against the same baseline with equivalent work; report both improvements and regressions, construction/update/teardown separately, allocations or retained heap when relevant, and uncertainty. Use the maintainer-approved, isolated [benchmark suite](../benchmarks/README.md) for controlled comparisons. Never cite historical results as measurements of a new change.

## Review checklist

Before marking a change ready, answer the following for the affected subsystem:

- What existing primitive was reused and why? What would be the simpler alternative?
- Did a new public API, branch, cache, storage layer or dependency become necessary? What is its benefit and cost?
- What new allocations happen for an ordinary widget, a static modifier or a reactive update?
- Are node identity, insertion order, focus/selection where applicable, subscription disposal and state on remount preserved?
- Does the change accept literals, reactive references and getters, including readonly references? Are unchanged inputs forwarded directly, transformations expressed as inline getters, and component-owned mutable state kept separate?
- Are key uniqueness, duplicate occurrences, immutable replacement and sparse arrays handled where applicable?
- Are equality, batching, dependency switching, cycles and exceptions preserved where applicable?
- Are tests checking invariants and native behavior, not merely an expected implementation detail? Are failures demonstrated and then fixed?
- Is the change consistent with the public entry, documentation and examples? Did we avoid unrelated formatting/refactors?

A review should give concrete source references, counterexamples and alternatives for meaningful issues. A second review, when requested, must challenge necessity and architecture rather than merely confirm the tests. This is a review responsibility, not a requirement to use a particular agent or tool.

## Keeping decisions current

Do not turn every local code review comment into a permanent rule. Record a maintainer decision when it constrains future designs across features or changes a public contract. Update the existing decision in place, mark superseded designs explicitly and link the implementing PR/test when known. Historical measurements belong in development notes. If a preference has not been approved, identify it as a proposal; do not silently make it mandatory.
