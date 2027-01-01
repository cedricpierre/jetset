import { Box, type Content, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Chart extends Box {
  constructor(
    values: readonly { label: Content; value: number }[] = [],
    { label = 'Data chart' }: { label?: Value<string> } = {},
  ) {
    const max = Math.max(1, ...values.map((entry) => entry.value))
    super(
      values.map((entry) =>
        new Box(
          [
            new Box('', 'span').class([
              ui.tw.chart.bar,
              ui.tw.chart.heights[
                Math.max(0, Math.min(9, Math.ceil((entry.value / max) * 10) - 1))
              ],
            ]),
            new Box(entry.label, 'small').class(ui.tw.chart.label),
          ],
          'div',
        ).class(ui.tw.chart.column),
      ),
      'div',
    )
    this.attr('role', 'img').attr('aria-label', label)
    this.class(ui.tw.chart.base)
  }
}
