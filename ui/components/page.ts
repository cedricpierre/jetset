import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class Page extends Box {
  constructor(content: Content) {
    super(content, 'main')
    this.class(ui.tw.page.root)
  }
}
