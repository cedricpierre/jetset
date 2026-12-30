import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Alert extends Box {
  constructor(title, description, { color = 'info' } = {}) {
    super(
      [
        new Box(title, 'strong').style(ui.text.label),
        new Box(description, 'p').style({
          ...ui.text.body,
          margin: '0.25rem 0 0',
        }),
      ],
      'aside',
    )
    this.style({
      display: 'block',
      padding: designTokens.space.medium,
      borderRadius: ui.surface.base.borderRadius,
      ...(ui.alert[color] ?? ui.alert.info),
    })
    this.attr('role', 'status')
  }
}
