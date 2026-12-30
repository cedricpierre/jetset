import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Drawer extends Box {
  constructor(content, { side = 'right', open = false } = {}) {
    super(content, 'aside')
    this.attr('aria-hidden', String(!open))
    this.class([
      ui.tw.overlay.drawer,
      side === 'left' ? 'left-0 rounded-r-large' : 'right-0 rounded-l-large',
      open ? 'translate-x-0' : side === 'left' ? '-translate-x-full' : 'translate-x-full',
      'transition-transform',
    ])
  }
}
