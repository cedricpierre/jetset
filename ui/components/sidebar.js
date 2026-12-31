import { Box } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Sidebar extends Box {
  constructor(content, { width = '16rem' } = {}) {
    super(content, 'aside')
    const resolved = recipeKey(width, ui.tw.sidebar.sizes, '16rem')
    this.class([
      ui.tw.sidebar.base,
      mapOption(resolved, (key) => ui.tw.sidebar.sizes[key]),
    ])
  }
}
