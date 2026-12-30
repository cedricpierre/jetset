import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Page extends Box {
  constructor(content) {
    super(content, 'main')
    this.class(ui.tw.page.root)
  }
}
