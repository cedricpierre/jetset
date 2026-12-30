import { Box } from '../../dist/index.js'
import { designTokens } from './theme.js'

const icons = {
  check: '✓',
  close: '×',
  plus: '+',
  arrow: '→',
  search: '⌕',
  sparkle: '✦',
  info: 'i',
  warning: '!',
}

export class Icon extends Box {
  constructor(name, { label = '', size = '1em' } = {}) {
    super(icons[name] ?? name, 'span')
    this.attr('aria-hidden', label ? 'false' : 'true')
    if (label) this.attr('aria-label', label)
    this.style({
      display: 'inline-grid',
      placeItems: 'center',
      width: size,
      height: size,
      color: designTokens.color.primary,
      fontWeight: '700',
      lineHeight: '1',
    })
  }
}
