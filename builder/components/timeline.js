import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Timeline extends Box {
  constructor(items = []) {
    super(
      items.map(({ title, description, time }) =>
        new Box(
          [
            new Box(time ?? '', 'time').style({
              color: designTokens.color.faint,
              fontSize: '0.75rem',
            }),
            new Box(title, 'strong').style(ui.text.label),
            new Box(description, 'p').style(ui.typography.p),
          ],
          'li',
        ).style({
          display: 'grid',
          gap: '0.25rem',
          padding: '0 0 1.25rem 1rem',
          borderLeft: `1px solid ${designTokens.color.line}`,
        }),
      ),
      'ol',
    )
    this.style({
      margin: '0',
      padding: '0',
      listStyle: 'none',
    })
  }
}
