import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Drawer extends Box {
  constructor(content, { side = 'right', open = false } = {}) {
    super(content, 'aside')
    const closed = () => !toValue(open)
    this.attr('aria-hidden', closed)
    this.attr('inert', closed)
    this.class([
      ui.tw.overlay.drawer,
      () => (toValue(side) === 'left' ? 'left-0 rounded-r-large' : 'right-0 rounded-l-large'),
      () =>
        toValue(open)
          ? 'translate-x-0'
          : toValue(side) === 'left'
            ? '-translate-x-full'
            : 'translate-x-full',
      'transition-transform',
    ])
  }
}
