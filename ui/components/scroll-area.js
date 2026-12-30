import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ScrollArea extends Box {
  constructor(content, { maxHeight = '20rem' } = {}) {
    super(content)
    this.class(ui.tw.scrollArea)
    this.style({
      maxHeight,
    })
  }
}
