import type { Value } from '../../dom/src/index.js'
import type { Box } from './box.js'
import { Field } from './field.js'
import type { NativeContent } from './native-content.js'
import type { OptionGroup } from './option-group.js'

export type SelectContent = NativeContent<Box | OptionGroup>

export class Select extends Field<HTMLSelectElement> {
  private syncSelection: ((element: HTMLSelectElement) => void) | undefined
  private observer: MutationObserver | undefined

  constructor(
    name: Value<string>,
    options?: SelectContent,
    value?: Value<string>,
    config?: {
      multiple?: false
    },
  )
  constructor(
    name: Value<string>,
    options: SelectContent,
    value: Value<readonly string[]> | undefined,
    config: {
      multiple: true
    },
  )
  constructor(
    name: Value<string>,
    options: SelectContent = [],
    value?: Value<string> | Value<readonly string[]>,
    config?: {
      multiple?: boolean
    },
  ) {
    super(options, 'select')
    this.attr('name', name)
    if (config?.multiple) this.attr('multiple', true)
    if (value === undefined) return

    if (config?.multiple) {
      this.bindSelection(
        value as Value<readonly string[]>,
        (element, next) => {
          if (next === undefined) return
          const selected = new Set(next)
          for (const option of element.options) {
            const shouldSelect = selected.has(option.value)
            if (option.selected !== shouldSelect) option.selected = shouldSelect
          }
        },
        (element) => Array.from(element.selectedOptions, (option) => option.value),
      )
    } else {
      this.bindSelection(
        value as Value<string>,
        (element, next) => {
          if (next !== undefined && element.value !== next) element.value = next
        },
        (element) => element.value,
      )
    }
  }

  protected bindSelection<T>(
    value: Value<T>,
    write: (element: HTMLSelectElement, value: T) => void,
    read: (element: HTMLSelectElement) => NoInfer<T>,
  ): void {
    let selection: T
    this.syncSelection = (element) => write(element, selection)
    this.bind(
      value,
      (element, next) => {
        selection = next
        write(element, next)
      },
      { event: 'change', read },
    )
  }

  override onMount(): void {
    const element = this.element
    if (!element || !this.syncSelection) return
    // Widget modifiers run before child mounting. Apply again once options exist.
    this.syncSelection(element)
    // Browser option insertion/removal can change selection without firing change.
    // Restore the bound selection at the next mutation-observer checkpoint.
    this.observer = new MutationObserver(() => this.syncSelection?.(element))
    this.observer.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['value', 'selected'],
    })
  }

  override onUnmount(): void {
    this.observer?.disconnect()
    this.observer = undefined
  }
}
