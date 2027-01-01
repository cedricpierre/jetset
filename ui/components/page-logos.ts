import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageLogos extends Box {
  constructor(names: readonly Content[]) {
    super(names.map((name) => new Box(name, 'span')))
    this.attr('aria-label', 'Partners')
    this.class(ui.tw.page.logos)
  }
}
