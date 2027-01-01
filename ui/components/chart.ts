import { Box, type Content, reactive, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Chart extends Box {
  constructor(
    values: Value<readonly { label: Content; value: Value<number> }[]> = [],
    { label = 'Data chart' }: { label?: Value<string> } = {},
  ) {
    const max = reactive(() => Math.max(1, ...toValue(values).map((entry) => toValue(entry.value))))
    super(
      reactive(() => toValue(values)).map((entry) =>
        new Box(
          [
            new Box('', 'span')
              .attr('aria-hidden', 'true')
              .class(ui.tw.chart.bar)
              .style({
                height: () =>
                  `${Math.max(0, Math.min(100, (toValue(toValue(entry.value)) / max.value) * 100))}%`,
              }),
            new Box([entry.label, () => `: ${toValue(toValue(entry.value))}`], 'small').class(
              ui.tw.chart.label,
            ),
          ],
          'div',
        )
          .attr('role', 'listitem')
          .class(ui.tw.chart.column),
      ),
      'div',
    )
    this.attr('role', 'list').attr('aria-label', label)
    this.class(ui.tw.chart.base)
  }
}
