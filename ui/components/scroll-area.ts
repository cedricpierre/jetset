import { Box, type Content, type Style } from '../../dist/index.js'
import { ui } from './theme.js'

export class ScrollArea extends Box {
  constructor(content: Content, { maxHeight = '20rem' }: { maxHeight?: Style['maxHeight'] } = {}) {
    super(content)
    this.class(ui.tw.scrollArea)
    this.style({
      maxHeight,
    })
  }
}
