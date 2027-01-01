import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageAside extends Box {
  constructor(content: Content) {
    super(content, 'aside')
    this.class(ui.tw.page.aside)
  }
}
