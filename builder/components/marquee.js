import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Marquee extends Box {
  constructor(items) {
    super(
      [
        ...items,
        ...items,
      ].map((item) =>
        new Box(item, 'span').style({
          flexShrink: '0',
          padding: '0.5rem 1rem',
        }),
      ),
      'div',
    )
    this.attr('aria-label', 'Scrolling content')
    this.style({
      display: 'flex',
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      color: ui.text.body.color,
    })
  }
}
