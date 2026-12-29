import type { Value } from '../../dom/src/index.js'
import { Field } from './field.js'
import type { NativeContent } from './native-content.js'
import type { Option } from './option.js'
import type { OptionGroup } from './option-group.js'

export type SelectContent = NativeContent<Option | OptionGroup>

export class Select extends Field<HTMLSelectElement> {
  private selection: string | readonly string[] | undefined
  private readonly multiple: boolean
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
    this.name(name)
    this.multiple = config?.multiple ?? false
    if (this.multiple) this.attr('multiple', true)
    if (value === undefined) return

    if (this.multiple) {
      this.bind(
        value as Value<readonly string[]>,
        (element, next) => {
          this.selection = next
          this.applySelection(element)
        },
        {
          event: 'change',
          read: (element) => Array.from(element.selectedOptions, (option) => option.value),
        },
      )
    } else {
      this.bind(
        value as Value<string>,
        (element, next) => {
          this.selection = next
          this.applySelection(element)
        },
        {
          event: 'change',
          read: (element) => element.value,
        },
      )
    }
  }

  autocomplete(value: Value<string>): this {
    return this.attr('autocomplete', value)
  }

  private applySelection(element: HTMLSelectElement): void {
    const selection = this.selection
    if (selection === undefined) return
    if (typeof selection === 'string') {
      if (element.value !== selection) element.value = selection
    } else {
      const selected = new Set(selection)
      for (const option of element.options) {
        const shouldSelect = selected.has(option.value)
        if (option.selected !== shouldSelect) option.selected = shouldSelect
      }
    }
  }

  override onMount(): void {
    const element = this.element
    if (!element || this.selection === undefined) return
    // Widget modifiers run before child mounting. Apply again once options exist.
    this.applySelection(element)
    // Browser option insertion/removal can change selection without firing change.
    // Restore the bound selection at the next mutation-observer checkpoint.
    this.observer = new MutationObserver(() => this.applySelection(element))
    this.observer.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'value',
        'selected',
      ],
    })
  }

  override onUnmount(): void {
    this.observer?.disconnect()
    this.observer = undefined
  }
}
