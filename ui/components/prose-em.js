import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseEm extends Box {
  constructor(content) {
    super(content, 'em')
    this.class(ui.tw.typography.p)
  }
}
