import { Input } from '../../dist/index.js'
import { designTokens } from './theme.js'

export class Slider extends Input {
  constructor(name, value, { min = 0, max = 100, step = 1 } = {}) {
    super(name, value, 'range')
    this.attr('min', String(min)).attr('max', String(max)).attr('step', String(step))
    this.style({
      width: '100%',
      accentColor: designTokens.color.primary,
      cursor: 'pointer',
    })
  }
}
