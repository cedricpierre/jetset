import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageList extends Box {
  constructor(items) {
    super(
      items.map((item) => new Box(item, 'li').class(ui.tw.text.body)),
      'ul',
    )
    this.class(ui.tw.page.list)
  }
}
