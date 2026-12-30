import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Chart extends Box {
  constructor(values = [], { label = 'Data chart' } = {}) {
    const max = Math.max(1, ...values.map((entry) => entry.value))
    super(
      values.map((entry) =>
        new Box(
          [
            new Box('', 'span').style({
              display: 'block',
              width: '100%',
              height: `${Math.max(3, (entry.value / max) * 100)}%`,
              alignSelf: 'end',
              borderRadius: '0.35rem 0.35rem 0 0',
              backgroundColor: designTokens.color.primary,
            }),
            new Box(entry.label, 'small').style({
              color: designTokens.color.muted,
            }),
          ],
          'div',
        ).style({
          display: 'grid',
          gridTemplateRows: '1fr auto',
          alignItems: 'end',
          gap: '0.5rem',
          minWidth: '2rem',
          height: '12rem',
          textAlign: 'center',
        }),
      ),
      'div',
    )
    this.attr('role', 'img').attr('aria-label', label)
    this.style({
      ...ui.surface.base,
      display: 'flex',
      alignItems: 'stretch',
      gap: '0.75rem',
      padding: '1rem',
    })
  }
}
