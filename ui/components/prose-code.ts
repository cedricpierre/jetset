import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseCode extends Box {
  constructor(content: Content) {
    super(content, 'code')
    this.class(ui.tw.typography.code)
  }
}
