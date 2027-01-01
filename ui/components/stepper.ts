import { Box, type Content, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Stepper extends Box {
  constructor(
    steps: readonly Content[],
    active: Value<number> = 0,
    {
      orientation = 'horizontal',
      label = 'Progress steps',
    }: { orientation?: Value<'horizontal' | 'vertical'>; label?: Value<string> } = {},
  ) {
    super(
      steps.map((step, index) =>
        new Box(
          [
            new Box(() => (index < toValue(active) ? '✓' : String(index + 1)), 'span').class([
              ui.tw.stepper.indicator,
              () => (index <= toValue(active) ? ui.tw.stepper.active : ''),
            ]),
            new Box(step, 'span').class(ui.tw.text.label),
          ],
          'li',
        )
          .attr('aria-current', () => (index === toValue(active) ? 'step' : null))
          .class([
            ui.tw.stepper.item,
            () => (index === toValue(active) ? ui.tw.stepper.current : ''),
          ]),
      ),
      'ol',
    )
    this.attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.class([
      ui.tw.stepper.base,
      () => (toValue(orientation) === 'vertical' ? 'flex-col' : 'flex-row'),
    ])
  }
}
