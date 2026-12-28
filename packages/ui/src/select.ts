import type { Value } from '../../dom/src/index.js'
import { Field } from './field.js'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export class Select extends Field<HTMLSelectElement> {
  constructor(
    name: Value<string>,
    options?: readonly SelectOption[],
    value?: Value<string>,
    config?: {
      multiple?: false
    },
  )
  constructor(
    name: Value<string>,
    options: readonly SelectOption[] | undefined,
    value: Value<readonly string[]> | undefined,
    config: {
      multiple: true
    },
  )
  constructor(
    name: Value<string>,
    options: readonly SelectOption[] = [],
    value?: Value<string> | Value<readonly string[]>,
    config?: {
      multiple?: boolean
    },
  ) {
    super([], 'select')

    this.name(name)
    if (config?.multiple) this.attr('multiple', true)

    // Install options before applying the initial value binding.
    this.bind(options, (element, items) => {
      for (const item of items) {
        const option = element.ownerDocument.createElement('option')
        option.value = item.value
        option.textContent = item.label
        option.disabled = item.disabled ?? false
        element.add(option)
      }
    })
    if (value === undefined) return

    if (config?.multiple) {
      this.bind(
        value as Value<readonly string[]>,
        (element, next) => {
          const selected = new Set(next)
          for (const option of element.options) {
            const shouldSelect = selected.has(option.value)
            if (option.selected !== shouldSelect) option.selected = shouldSelect
          }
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
          element.value = next
        },
        {
          event: 'change',
          read: (element) => element.value,
        },
      )
    }
  }
}
