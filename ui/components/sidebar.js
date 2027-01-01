import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Sidebar extends Box {
  constructor(content, { width = '16rem' } = {}) {
    super(content, 'aside')
    this.class([
      ui.tw.sidebar.base,
      () => {
        const key = toValue(width)
        return ui.tw.sidebar.sizes[Object.hasOwn(ui.tw.sidebar.sizes, key) ? key : '16rem']
      },
    ])
  }
}
