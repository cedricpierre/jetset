import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Drawer extends Box {
  constructor(content, { side = 'right', open = false } = {}) {
    super(content, 'aside')
    const closed = isReactive(open) || typeof open === 'function' ? () => !toValue(open) : !open
    this.attr('aria-hidden', closed)
    this.attr('inert', closed)
    this.class([
      ui.tw.overlay.drawer,
      isReactive(side) || typeof side === 'function'
        ? () => (toValue(side) === 'left' ? 'left-0 rounded-r-large' : 'right-0 rounded-l-large')
        : side === 'left'
          ? 'left-0 rounded-r-large'
          : 'right-0 rounded-l-large',
      isReactive(open) ||
      typeof open === 'function' ||
      isReactive(side) ||
      typeof side === 'function'
        ? () =>
            toValue(open)
              ? 'translate-x-0'
              : toValue(side) === 'left'
                ? '-translate-x-full'
                : 'translate-x-full'
        : open
          ? 'translate-x-0'
          : side === 'left'
            ? '-translate-x-full'
            : 'translate-x-full',
      'transition-transform',
    ])
  }
}
