import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({ orientation = 'horizontal' } = {}) {
    super('', 'div')
    this.attr('role', 'separator')
    this.attr('aria-orientation', orientation)
    this.style(ui.separator[orientation] ?? ui.separator.horizontal)
  }
}
