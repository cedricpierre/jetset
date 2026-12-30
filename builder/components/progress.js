import { Progress as NativeProgress } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Progress extends NativeProgress {
  constructor(value, { max = 100, label = 'Progress' } = {}) {
    super(value)
    this.max(max)
    this.attr('aria-label', label)
    this.style({
      width: '100%',
      height: '0.55rem',
      accentColor: designTokens.color.primary,
    })
  }
}
