import { Box } from '../../dist/index.js'
import { Link, type LinkItem } from './link.js'
import { ui } from './theme.js'

export class PageAnchors extends Box {
  constructor(items: readonly LinkItem[]) {
    super(
      items.map((item) => new Link(item.label, item.href)),
      'nav',
    )
    this.attr('aria-label', 'On this page')
    this.class(ui.tw.layout.stack)
  }
}
