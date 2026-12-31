import { Box } from '../../dist/index.js'
import { combineOptions, mapOption } from './options.js'
import { ui } from './theme.js'

export class Drawer extends Box {
  constructor(content, { side = 'right', open = false } = {}) {
    super(content, 'aside')
    const closed = mapOption(open, (value) => !value)
    this.attr('aria-hidden', closed)
    this.attr('inert', closed)
    this.class([
      ui.tw.overlay.drawer,
      mapOption(side, (value) =>
        value === 'left' ? 'left-0 rounded-r-large' : 'right-0 rounded-l-large',
      ),
      combineOptions(open, side, (visible, value) =>
        visible ? 'translate-x-0' : value === 'left' ? '-translate-x-full' : 'translate-x-full',
      ),
      'transition-transform',
    ])
  }
}
