import { Input } from '../../dist/index.js'
import { ui } from './theme.js'

export class ColorPicker extends Input {
  constructor(name, value = '#34d399') {
    super(name, value, 'color')
    this.style({
      ...ui.field.base,
      width: '3.5rem',
      padding: '0.25rem',
      cursor: 'pointer',
    })
  }
}
