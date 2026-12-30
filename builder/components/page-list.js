import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageList extends Box {
  constructor(items) {
    super(
      items.map((item) => new Box(item, 'li').style(ui.text.body)),
      'ul',
    )
    this.style({
      display: 'grid',
      gap: '0.6rem',
      paddingInlineStart: '1.4rem',
    })
  }
}
