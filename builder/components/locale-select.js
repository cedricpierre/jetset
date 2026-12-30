import { Select } from './select.js'

export class LocaleSelect extends Select {
  constructor(value, locales, onChange) {
    super('locale', locales, value)
    this.attr('aria-label', 'Language')
    if (onChange) this.on('change', (event) => onChange(event.target.value))
  }
}
