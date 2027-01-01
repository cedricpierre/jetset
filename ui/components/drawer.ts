import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export interface DrawerOptions {
  side?: Value<'left' | 'right'>
  open?: Value<boolean>
}

export class Drawer extends Box {
  constructor(content: Content, { side = 'right', open = false }: DrawerOptions = {}) {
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
