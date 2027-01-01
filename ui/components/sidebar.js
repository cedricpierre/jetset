import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Sidebar extends Box {
  constructor(content, { width = '16rem' } = {}) {
    super(content, 'aside')
    const resolved =
      isReactive(width) || typeof width === 'function'
        ? () => {
            const key = toValue(width)
            return Object.hasOwn(ui.tw.sidebar.sizes, key) ? key : '16rem'
          }
        : Object.hasOwn(ui.tw.sidebar.sizes, width)
          ? width
          : '16rem'
    this.class([
      ui.tw.sidebar.base,
      typeof resolved === 'function'
        ? () => ui.tw.sidebar.sizes[toValue(resolved)]
        : ui.tw.sidebar.sizes[resolved],
    ])
  }
}
