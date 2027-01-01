# Widget modifier value contract

This document defines acceptance rules for `Widget.attr()`, `Widget.data()` and `Widget.style()`. Treat this as a testable contract, not permission to change public signatures without review.

1. **Consumer-owned reactivity.** The caller chooses literal, reactive reference, readonly derived reference or getter; the modifier must not choose a different reactivity model.
2. **No implicit `reactive()`.** Do not create a reactive reference in these modifiers or their adapters, whether for literals, getters or existing refs.
3. **Preserve source identity.** Forward references and getters to `this.bind()` unchanged whenever no transformation is required. Never clone or rewrap a provided reactive reference.
4. **One binding mechanism.** Reuse `this.bind()` and its existing lifecycle, rather than adding watchers, effects, listener collections or a second registration mechanism.
5. **Explicit source types.** Support appropriate `string`, `number`, `boolean`, `null`, `undefined`, `Reactive<T>`, `Readonly<Reactive<T>>` and `() => T` inputs. Respect the CSS property typing and native HTML semantics. Functions used as values are zero-argument getters, not event callbacks.
6. **Static inputs stay static.** A literal applies without subscribing or allocating an observer. The caller must explicitly supply a reactive source or getter for subsequent updates.
7. **Reactive sources stay reactive.** Track relevant dependencies; a derived readonly ref needs no writeback. Switching getter dependencies stops observing inactive branches.
8. **Deterministic replacement.** The most recent declaration for the same attribute, dataset key or CSS property wins. Previous subscriptions must be disposed, including when a literal replaces a reactive source before or after mount.
9. **Lifecycle correctness.** A disconnected widget stops updating its old element; reattachment rebinds to current sources. Preserve stable native-root identity and forwarded-widget behavior.
10. **Minimal allocations and DOM writes.** Avoid redundant writes and avoid retained bindings for literals when the native element already exists. Do not trade correctness for speculative micro-optimizations.
11. **Serialization stays native.** HTML boolean attributes use presence when supplied a boolean, ordinary attributes stringify booleans, `null`/`undefined` remove attributes; dataset values follow the existing dataset contract; CSS values follow native property and custom-property behavior.
12. **Validate observable behavior.** Test combinations of value kinds, getter invocation, identity, updates, replacement, cleanup and mount/remount, plus compile-time acceptance and rejection of invalid CSS values. Verify with a real browser when possible; simulated DOM is not a substitute.

## Intended API

```ts
const disabled = reactive(false)
const count = reactive(10)

new Box()
  .attr('title', 'Hello')
  .attr('disabled', disabled)
  .attr('aria-label', () => `Count: ${count.value}`)
  .data('count', count)
  .data('active', () => !disabled.value)
  .style({
    color: 'red',
    opacity: () => (disabled.value ? 0.5 : 1),
    '--count': count,
  })
```

All value-source observation belongs to Jetset's existing binding machinery. A literal does not become reactive simply because it is passed to a modifier.
