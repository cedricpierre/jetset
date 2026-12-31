import { Box } from '../../dist/index.js'
import { mapOption } from './options.js'
import { ui } from './theme.js'

export class Stepper extends Box {
  constructor(steps, active = 0, { orientation = 'horizontal', label = 'Progress steps' } = {}) {
    super(
      steps.map((step, index) =>
        new Box(
          [
            new Box(
              mapOption(active, (value) => (index < value ? '✓' : String(index + 1))),
              'span',
            ).class([
              ui.tw.stepper.indicator,
              mapOption(active, (value) => (index <= value ? ui.tw.stepper.active : '')),
            ]),
            new Box(step, 'span').class(ui.tw.text.label),
          ],
          'li',
        )
          .attr(
            'aria-current',
            mapOption(active, (value) => (index === value ? 'step' : null)),
          )
          .class([
            ui.tw.stepper.item,
            mapOption(active, (value) => (index === value ? ui.tw.stepper.current : '')),
          ]),
      ),
      'ol',
    )
    this.attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.class([
      ui.tw.stepper.base,
      mapOption(orientation, (value) => (value === 'vertical' ? 'flex-col' : 'flex-row')),
    ])
  }
}
