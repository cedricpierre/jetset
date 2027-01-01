import type { Value } from '../../dist/index.js'
import { Select } from './select.js'

export class ColorModeSelect extends Select {
  constructor(value: Value<string> = 'dark', onChange?: (mode: string) => void) {
    super(
      'color-mode',
      [
        ['Light', 'light'],
        ['Dark', 'dark'],
        ['System', 'system'],
      ],
      value,
    )
    this.attr('aria-label', 'Color mode')
    if (onChange)
      this.on('change', () => {
        if (this.element) onChange(this.element.value)
      })
  }
}
