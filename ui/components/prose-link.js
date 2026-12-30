import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class ProseLink extends Box {
  constructor(content, href) {
    super(content, 'a')
    this.attr('href', href)
    this.class(ui.tw.typography.link)
  }
}
