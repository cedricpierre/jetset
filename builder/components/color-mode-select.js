import { Select } from './select.js'

export class ColorModeSelect extends Select {
  constructor(value = 'dark', onChange) {
    super(
      'color-mode',
      [
        [
          'Light',
          'light',
        ],
        [
          'Dark',
          'dark',
        ],
        [
          'System',
          'system',
        ],
      ],
      value,
    )
    this.attr('aria-label', 'Color mode')
    if (onChange) this.on('change', (event) => onChange(event.target.value))
  }
}
