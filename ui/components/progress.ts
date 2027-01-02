import { Box, toValue, type Value, Widget } from '../../dist/index.js'
import { ui } from './theme.js'

export interface ProgressOptions {
  max?: Value<number>
  min?: Value<number>
  label?: Value<string>
  color?: Value<keyof typeof ui.tw.progress.colors>
  size?: Value<keyof typeof ui.tw.progress.sizes>
  indeterminate?: Value<boolean>
}

export class Progress extends Widget {
  constructor(
    value: Value<number>,
    {
      max = 100,
      min = 0,
      label = 'Progress',
      color = 'primary',
      size = 'md',
      indeterminate = false,
    }: ProgressOptions = {},
  ) {
    super(
      new Box()
        .attr('aria-hidden', 'true')
        .data('color', color)
        .data('size', size)
        .class([ui.tw.progress.bar, () => ui.tw.progress.colors[toValue(color)]])
        .style({
          transform: () => {
            const lower = toValue(min)
            const upper = toValue(max)
            const current = Math.min(upper, Math.max(lower, toValue(value)))
            const percent = upper > lower ? ((current - lower) / (upper - lower)) * 100 : 0
            return `translateX(-${100 - percent}%)`
          },
        }),
    )
    this.attr('role', 'progressbar')
      .attr('aria-label', label)
      .attr('aria-valuemin', min)
      .attr('aria-valuemax', max)
      .attr('aria-valuenow', () =>
        toValue(indeterminate)
          ? null
          : Math.min(toValue(max), Math.max(toValue(min), toValue(value))),
      )
      .class([ui.tw.progress.base, () => ui.tw.progress.sizes[toValue(size)]])
  }
}
