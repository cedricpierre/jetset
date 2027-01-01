import type { Value } from '../../dist/index.js'
import { Select, type SelectOption } from './select.js'

export class LocaleSelect extends Select {
  constructor(
    value: Value<string>,
    locales: readonly SelectOption[],
    onChange?: (locale: string) => void,
  ) {
    super('locale', locales, value)
    this.attr('aria-label', 'Language')
    if (onChange)
      this.on('change', () => {
        if (this.element) onChange(this.element.value)
      })
  }
}
