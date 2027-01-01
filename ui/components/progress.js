import { Progress as NativeProgress, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Progress extends NativeProgress {
  constructor(
    value,
    {
      max = 100,
      min = 0,
      label = 'Progress',
      color = 'primary',
      size = 'md',
      indeterminate = false,
    } = {},
  ) {
    super(() => {
      if (toValue(indeterminate)) return undefined
      const current = toValue(value)
      return current == null ? undefined : Math.max(0, current - toValue(min))
    })
    this.attr('max', () => {
      const range = toValue(max) - toValue(min)
      return Number.isFinite(range) && range > 0 ? range : 1
    })
    this.attr('aria-label', label)
    this.data('color', color)
    this.data('size', size)
    this.class([
      ui.tw.progress.base,
      () => ui.tw.progress.sizes[toValue(size)],
      () => ui.tw.progress.colors[toValue(color)],
    ])
  }
}
