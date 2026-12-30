import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({ orientation = 'horizontal' } = {}) {
    super('', 'div')
    this.attr('role', 'separator')
    this.attr('aria-orientation', orientation)
    this.class(ui.tw.separator[orientation] ?? ui.tw.separator.horizontal)
  }
}
