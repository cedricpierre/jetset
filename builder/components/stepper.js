import { Box } from '../../dist/index.js'
import { designTokens, ui } from './theme.js'

export class Stepper extends Box {
  constructor(steps, active = 0) {
    super(
      steps.map((step, index) =>
        new Box(
          [
            new Box(String(index + 1), 'span').style({
              display: 'grid',
              placeItems: 'center',
              width: '1.75rem',
              height: '1.75rem',
              borderRadius: designTokens.radius.pill,
              backgroundColor:
                index <= active ? designTokens.color.primary : designTokens.color.raised,
              color: index <= active ? designTokens.color.black : designTokens.color.muted,
            }),
            new Box(step, 'span').style(ui.text.label),
          ],
          'li',
        ).style({
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          color: index === active ? designTokens.color.text : designTokens.color.muted,
        }),
      ),
      'ol',
    )
    this.style({
      display: 'flex',
      flexWrap: 'wrap',
      gap: '1rem',
      padding: '0',
      listStyle: 'none',
    })
  }
}
