import { Progress as NativeProgress } from '../../dist/index.js'
import { ui } from './theme.js'

export class Progress extends NativeProgress {
  constructor(
    value,
    { max = 100, label = 'Progress', color = 'primary', size = 'md', indeterminate = false } = {},
  ) {
    super(value)
    this.max(max)
    this.attr('aria-label', label)
    this.attr('aria-valuemin', '0')
    this.attr('aria-valuemax', String(max))
    if (indeterminate) this.attr('value', null)
    const normalizedColor = ui.tw.progress.colors[color] ? color : 'primary'
    const normalizedSize = ui.tw.progress.sizes[size] ? size : 'md'
    this.attr('data-color', normalizedColor)
    this.attr('data-size', normalizedSize)
    this.class([
      ui.tw.progress.base,
      ui.tw.progress.sizes[normalizedSize],
      ui.tw.progress.colors[normalizedColor],
    ])
  }
}
