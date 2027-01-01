import { Box, type Content } from '../../dist/index.js'
import { ui } from './theme.js'

export class Marquee extends Box {
  constructor(items: Iterable<Content>) {
    super(
      [...items, ...items].map((item) => new Box(item, 'span').class(ui.tw.marquee.item)),
      'div',
    )
    this.attr('aria-label', 'Scrolling content')
    this.class(ui.tw.marquee.base)
  }
}
