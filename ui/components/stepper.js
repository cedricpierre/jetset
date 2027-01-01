import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Stepper extends Box {
  constructor(steps, active = 0, { orientation = 'horizontal', label = 'Progress steps' } = {}) {
    super(
      steps.map((step, index) =>
        new Box(
          [
            new Box(
              isReactive(active) || typeof active === 'function'
                ? () => (index < toValue(active) ? '✓' : String(index + 1))
                : index < active
                  ? '✓'
                  : String(index + 1),
              'span',
            ).class([
              ui.tw.stepper.indicator,
              isReactive(active) || typeof active === 'function'
                ? () => (index <= toValue(active) ? ui.tw.stepper.active : '')
                : index <= active
                  ? ui.tw.stepper.active
                  : '',
            ]),
            new Box(step, 'span').class(ui.tw.text.label),
          ],
          'li',
        )
          .attr(
            'aria-current',
            isReactive(active) || typeof active === 'function'
              ? () => (index === toValue(active) ? 'step' : null)
              : index === active
                ? 'step'
                : null,
          )
          .class([
            ui.tw.stepper.item,
            isReactive(active) || typeof active === 'function'
              ? () => (index === toValue(active) ? ui.tw.stepper.current : '')
              : index === active
                ? ui.tw.stepper.current
                : '',
          ]),
      ),
      'ol',
    )
    this.attr('aria-label', label)
    this.attr('aria-orientation', orientation)
    this.class([
      ui.tw.stepper.base,
      isReactive(orientation) || typeof orientation === 'function'
        ? () => (toValue(orientation) === 'vertical' ? 'flex-col' : 'flex-row')
        : orientation === 'vertical'
          ? 'flex-col'
          : 'flex-row',
    ])
  }
}
