import { Progress as NativeProgress } from '../../dist/index.js'
import { combineOptions, mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Progress extends NativeProgress {
  constructor(
    value,
    { max = 100, label = 'Progress', color = 'primary', size = 'md', indeterminate = false } = {},
  ) {
    super(combineOptions(value, indeterminate, (amount, pending) => (pending ? null : amount)))
    const resolvedColor = recipeKey(color, ui.tw.progress.colors, 'primary')
    const resolvedSize = recipeKey(size, ui.tw.progress.sizes, 'md')
    this.attr('max', max)
    this.attr('aria-label', label)
    this.attr('aria-valuemin', 0)
    this.attr('aria-valuemax', max)
    this.attr('data-color', resolvedColor)
    this.attr('data-size', resolvedSize)
    this.class([
      ui.tw.progress.base,
      mapOption(resolvedSize, (key) => ui.tw.progress.sizes[key]),
      mapOption(resolvedColor, (key) => ui.tw.progress.colors[key]),
    ])
  }
}
