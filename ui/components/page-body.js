import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageBody extends Box {
  constructor(content) {
    super(content, 'article')
    this.class(ui.tw.page.body)
  }
}
