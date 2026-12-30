import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Sidebar extends Box {
  constructor(content, { width = '16rem' } = {}) {
    super(content, 'aside')
    this.class([
      ui.tw.sidebar.base,
      ui.tw.sidebar.sizes[width] ?? ui.tw.sidebar.sizes['16rem'],
    ])
  }
}
