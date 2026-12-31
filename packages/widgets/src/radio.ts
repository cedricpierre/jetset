import type { Value } from '../../dom/src/index.js'
import { Field } from './field.js'

export class Radio extends Field<HTMLInputElement> {
  /** Give a group the same name and share one selection across its options. */
  constructor(name: Value<string>, value: string, selected?: Value<string | undefined>) {
    super([], 'input')
    this.attr('type', 'radio').attr('name', name).attr('value', value)

    if (selected === undefined) return
    this.bind(
      selected,
      (element, next) => {
        const checked = element.value === next
        if (element.checked !== checked) element.checked = checked
      },
      {
        event: 'change',
        read: (element) => element.value,
        shouldRead: (element) => element.checked,
      },
    )
  }
}
