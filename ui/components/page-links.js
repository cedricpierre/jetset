import { Box } from '../../dist/index.js'
import { Link } from './link.js'
import { ui } from './theme.js'

export class PageLinks extends Box {
  constructor(items) {
    super(
      items.map((item) => new Link(item.label, item.href)),
      'nav',
    )
    this.class(ui.tw.page.links)
  }
}
