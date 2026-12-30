import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Breadcrumb extends Box {
  constructor(items = []) {
    super(
      items.flatMap((item, index) => [
        ...(index
          ? [
              new Box('/', 'span').style({
                color: designTokens.color.faint,
              }),
            ]
          : []),
        new Box(item.label, item.href && index < items.length - 1 ? 'a' : 'span')
          .attr(item.href ? 'href' : 'aria-current', item.href ?? 'page')
          .style({
            ...ui.navigation.item,
            padding: '0.25rem 0.4rem',
          }),
      ]),
      'nav',
    )
    this.attr('aria-label', 'Breadcrumb')
    this.style({
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '0.25rem',
    })
  }
}
