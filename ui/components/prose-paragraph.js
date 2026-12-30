import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseParagraph extends Box {
  constructor(content) {
    super(content, 'p')
    this.class(ui.tw.typography.p)
  }
}
