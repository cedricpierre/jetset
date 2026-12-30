import { Box } from '../../dist/index.js'
import { ui } from './theme.js'

const icons = {
  check: '✓',
  close: '×',
  plus: '+',
  arrow: '→',
  search: '⌕',
  sparkle: '✦',
  info: 'i',
  warning: '!',
  loading: '◌',
}

export class Icon extends Box {
  constructor(name, { label = '', size = '1em' } = {}) {
    super(icons[name] ?? name, 'span')
    this.attr('aria-hidden', label ? 'false' : 'true')
    if (label) this.attr('aria-label', label)
    this.class([
      ui.tw.icon.base,
      size === '1em' ? '' : (ui.tw.icon.sizes[size] ?? ''),
    ])
  }
}
