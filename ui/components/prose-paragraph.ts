import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseParagraph extends Box {
  constructor(content: Content) {
    super(content, 'p')
    this.class(ui.tw.typography.p)
  }
}
