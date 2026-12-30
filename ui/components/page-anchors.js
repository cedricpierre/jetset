import { Box } from '../../dist/index.js'
import { Link } from './link.js'
import { ui } from './theme.js'

export class PageAnchors extends Box {
  constructor(items) {
    super(
      items.map((item) => new Link(item.label, item.href)),
      'nav',
    )
    this.attr('aria-label', 'On this page')
    this.class(ui.tw.layout.stack)
  }
}
