# Anti-patterns

These are concrete review prompts, not syntax bans. Examples are illustrative; existing code that violates a principle is a follow-up candidate, not permission to refactor unrelated files.

| Avoid | Prefer | Why |
| --- | --- | --- |
| Storing each modifier in a separate collection and replaying everything in `applyModifiers()` | One `this.bind()` lifecycle, with specialized writer/reset helpers | One owner for subscription creation, replacement and cleanup |
| `new Map()` and `new Set()` on every Widget | Lazy storage; weak metadata keyed by owner where useful | Most static/native widgets need neither allocation |
| Two DOM references that can drift, or hidden mount state | One root reference and explicit mounted flag | Clear lifecycle and forwarding semantics |
| Calling `toValue(value)` during registration of a reactive modifier | Pass the ref/getter to `bind` or evaluate a transformed value in a getter | Avoid losing dependencies and turning live inputs into snapshots |
| Mutating derived refs or installing listeners that write into them | `isWritableReactive` through the existing binding path | Derived refs are read-only |
| Rebuilding an entire list or using random row keys | Stable identifier + retained entry; occurrence handling for unkeyed duplicates | Keep native identity, focus and captured field refs |
| Assuming equal keys mean the underlying object is unchanged | Rebind compatible plain records; recreate incompatible content | Prevent stale callbacks and displayed data |
| Comment anchors around every stable widget/text row | Native node/range identity; anchors where boundaries are dynamic | Less unnecessary DOM |
| Reading state from child hooks inside a parent rendering effect | Existing untracked mount/dispose boundary | Avoid accidental parent subscriptions |
| Triggering a fresh render loop for every change | Direct DOM updates from fine-grained bindings | Jetset's core model |
| Treating all boolean HTML/ARIA modifiers identically | Respect native presence semantics for HTML boolean properties and string semantics for generic attributes/ARIA; establish contract before changes | `disabled="false"` still disables a native control |
| A catch that swallows errors, a non-null assertion, or a test removed to make CI green | Correct ownership/types, regressions and explicit error reporting | Failures remain visible |
| Runtime imports through `packages/index.ts` from internal source | Directional local module imports | Prevent accidental coupling and publication of internals |
| New dependencies, framework-style wrapper components or styling defaults in the core | Native APIs and composition in the appropriate layer | Keep the zero-dependency core portable and minimal |
| “Faster than React” from one synthetic run | Controlled, reproducible comparative measurements and limitations | No unsupported performance claims |

## Watch for implicit costs

A WeakMap does not itself unsubscribe a watcher; a WeakRef does not eliminate the need for deterministic lifecycle cleanup. A helper is not free just because it reduces lines. A generic abstraction with many switches can be harder to maintain than a small specialized writer. A specialized fast path must not silently diverge from edge-case semantics. Use existing regression tests and source inspection together.
