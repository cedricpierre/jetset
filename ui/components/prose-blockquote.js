import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseBlockquote extends Box {
  constructor(content) {
    super(content, 'blockquote')
    this.class(ui.tw.typography.blockquote)
  }
}
