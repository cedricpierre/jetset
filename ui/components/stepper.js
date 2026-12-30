import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

export class Stepper extends Box {
  constructor(steps, active = 0, { orientation = 'horizontal', label = 'Progress steps' } = {}) {
    super(
      steps.map((step, index) =>
        new Box(
          [
            new Box(index < active ? '✓' : String(index + 1), 'span').class([
              ui.tw.stepper.indicator,
              index <= active ? ui.tw.stepper.active : '',
            ]),
            new Box(step, 'span').class(ui.tw.text.label),
          ],
          'li',
        )
          .attr('aria-current', index === active ? 'step' : null)
          .class([
            ui.tw.stepper.item,
            index === active ? ui.tw.stepper.current : '',
          ]),
      ),
      'ol',
    )
    this.attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.class([
      ui.tw.stepper.base,
      orientation === 'vertical' ? 'flex-col' : 'flex-row',
    ])
  }
}
