import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(start, end, { orientation = 'horizontal' } = {}) {
    super([
      start,
      end,
    ])
    this.attr('role', 'group').attr('aria-orientation', orientation)
    this.style(
      orientation === 'horizontal'
        ? {
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            gap: '1rem',
          }
        : {
            display: 'grid',
            gridTemplateRows: 'minmax(0, 1fr) minmax(0, 1fr)',
            gap: '1rem',
          },
    )
    this.style({
      color: ui.text.body.color,
    })
  }
}
