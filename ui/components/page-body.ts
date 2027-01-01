import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageBody extends Box {
  constructor(content: Content) {
    super(content, 'article')
    this.class(ui.tw.page.body)
  }
}
