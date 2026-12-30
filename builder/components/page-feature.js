import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class PageFeature extends Box {
  constructor(title, description, icon) {
    super(
      [
        new Box(icon ?? '✦', 'span').style(ui.badge.primary),
        new Box(title, 'h3').style(ui.typography.h3),
        new Box(description, 'p').style(ui.typography.p),
      ],
      'article',
    )
    this.style({
      ...ui.surface.base,
      display: 'grid',
      gap: '0.75rem',
      padding: '1.25rem',
    })
  }
}
