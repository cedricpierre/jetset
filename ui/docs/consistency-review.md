# Jetset UI consistency review

Audit base: `e1ff245`. The catalog was reviewed for constructor patterns, use of native primitives, design tokens, reactive options, and accessibility. A component name in the catalog is not proof of complete behavior.

## Implemented in this branch

- Keep styled controls in UI. Use the UI Button for controls that pass visual options; the native Button only accepts content. Button now uses native composition instead of overriding render, retaining the native root on remount.
- Forward literal options and reactive references directly to native attributes. Transform options lazily only when a ref or getter requires it. This avoids creating writable proxies for fixed styling options.
- Share field recipes across Input, Textarea, Select, FileUpload, InputNumber, InputDate and InputTime. The specialized inputs keep their positional arguments and accept the common styling options.
- Normalize supported color, variant and size keys before resolving both the recipe and data attributes. Invalid keys fall back to each component's documented defaults. Only own keys of a recipe are accepted.
- Keep the checkbox's native indeterminate property reactive via the existing binding lifecycle, rather than setting it only during mount. Native change events can update writable references.
- Reuse the accordion item, native form and styled button. AuthForm submits via the native submit event, not an ordinary button click.
- Do not write to read-only derived refs in Toggle, Tabs, InputRating and Carousel. Callbacks communicate user intent; writable references update directly.

## Proposed conventions for broader review

- Keep the current constructor signatures for compatibility. For new UI controls, prefer positional content or name/value followed by one optional object; use `color`, `variant`, `size`, `disabled`, `invalid`, and `readOnly` where supported. Do not silently add an unrelated option or alias to every widget.
- Treat style options as values, reactive refs or getters. Stateful controls should explicitly distinguish writable state, read-only derived state and callbacks. Do not pretend every structural option can be modified at runtime. Select's multiple mode, for example, determines the shape of the native binding; it is read once at construction and is not a live styling option.
- Compose existing UI components where their visual options are needed; use native widgets for native semantics. Keep styling in theme recipes and avoid duplicating class strings.
- Follow actual HTML and accessibility semantics rather than merely adding roles. A group or wrapper cannot substitute for an accessible interactive native element.

## Follow-up priorities (not implemented)

1. **State and identity.** Pagination and CheckboxGroup are currently snapshot-oriented; reactive lists and selected values need explicit contracts. FormField generates IDs from label text (duplicate labels collide), and labelHidden physically removes the label. Review accessible naming, required/invalid ownership, and support for composite controls before changing its API.
2. **Overlays and navigation.** Modal, Drawer, Popover, DropdownMenu, Tooltip, Tabs and Tree need a dedicated review of focus, keyboard interaction, dismissal and ARIA semantics. A role alone does not provide the expected keyboard behavior. Drawer currently uses visual transforms rather than a complete modal/focus contract.
3. **Catalog depth.** Calendar, Chart, Editor, DashboardResizeHandle, Tree, InputTags and several catalog aliases are lightweight demonstrations rather than full-featured controls. Make incomplete capabilities explicit in documentation and prioritize real use cases over adding names for parity.
4. **Public surface.** Review aliases such as UIButton/Input and catalog wrappers, then decide which names to keep before any removals. Preserve current exports in this branch. Align the documentation pages with implemented behavior, not another library's feature set.
5. **Type safety.** UI is JavaScript and is not included in the repository's TypeScript checks. Consider an incremental type-checked UI surface as a separate decision rather than converting the entire catalog in this refactor.

## Validation

The UI regression script targets the built Jetset bundle and the same small DOM-double approach used elsewhere in the repository. It validates styling metadata, reactive attribute transitions, control properties, root identity, and read-only state behavior. It is not a real-browser accessibility or layout test. No browser testing tooling or new dependency is added.
