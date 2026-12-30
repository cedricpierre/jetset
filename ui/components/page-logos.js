import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageLogos extends Box {
  constructor(names) {
    super(names.map((name) => new Box(name, 'span')))
    this.attr('aria-label', 'Partners')
    this.class(ui.tw.page.logos)
  }
}
