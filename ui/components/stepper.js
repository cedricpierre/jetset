import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Stepper extends Box {
  #active

  #orientation

  #label

  constructor(steps, active = 0, { orientation = 'horizontal', label = 'Progress steps' } = {}) {
    const activeState = reactive(active)
    const orientationState = reactive(orientation)
    const labelState = reactive(label)
    super(
      steps.map((step, index) =>
        new Box(
          [
            new Box(() => (index < this.#active.value ? '✓' : String(index + 1)), 'span').class([
              ui.tw.stepper.indicator,
              () => (index <= this.#active.value ? ui.tw.stepper.active : ''),
            ]),
            new Box(step, 'span').class(ui.tw.text.label),
          ],
          'li',
        )
          .attr('aria-current', () => (index === this.#active.value ? 'step' : null))
          .class([
            ui.tw.stepper.item,
            () => (index === this.#active.value ? ui.tw.stepper.current : ''),
          ]),
      ),
      'ol',
    )
    this.#active = activeState
    this.#orientation = orientationState
    this.#label = labelState
    this.attr('aria-label', this.#label)
    this.attr('aria-orientation', this.#orientation)
    this.class([
      ui.tw.stepper.base,
      () => (this.#orientation.value === 'vertical' ? 'flex-col' : 'flex-row'),
    ])
  }
}
