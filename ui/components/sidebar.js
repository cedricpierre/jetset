import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Sidebar extends Box {
  #width

  constructor(content, { width = '16rem' } = {}) {
    super(content, 'aside')
    this.#width = reactive(width)
    this.class([
      ui.tw.sidebar.base,
      reactive(() => ui.tw.sidebar.sizes[this.#width.value] ?? ui.tw.sidebar.sizes['16rem']),
    ])
  }
}
