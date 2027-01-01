import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseBlockquote extends Box {
  constructor(content: Content) {
    super(content, 'blockquote')
    this.class(ui.tw.typography.blockquote)
  }
}
