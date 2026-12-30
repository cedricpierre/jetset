import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Drawer extends Box {
  constructor(content, { side = 'right', open = false } = {}) {
    super(content, 'aside')
    this.attr('aria-hidden', String(!open))
    this.style({
      ...ui.overlay.drawer,
      [side]: '0',
    })
  }
}
