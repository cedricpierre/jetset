import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseEm extends Box {
  constructor(content: Content) {
    super(content, 'em')
    this.class(ui.tw.typography.p)
  }
}
