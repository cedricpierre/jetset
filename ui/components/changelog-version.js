import { Box } from '../../dist/index.js'
import { Badge } from './badge.js'
import { ui } from './theme.js'

export class ChangelogVersion extends Box {
  constructor(version, date, content) {
    super(
      [
        new Badge(version),
        new Box(date, 'time').style(ui.text.body),
        content,
      ],
      'article',
    )
    this.style({
      display: 'grid',
      gap: '0.75rem',
      paddingBlock: '1.25rem',
      borderBottom: `1px solid ${ui.surface.base.borderColor}`,
    })
  }
}
