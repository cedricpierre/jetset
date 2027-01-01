import { Box, toValue } from '../../dist/index.js'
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
    super(() => {
      const resolvedValue = toValue(name)
      return Object.hasOwn(icons, resolvedValue) ? icons[resolvedValue] : resolvedValue
    }, 'span')
    this.attr('aria-hidden', () => !toValue(label))
    this.attr('aria-label', label)
    this.class([
      ui.tw.icon.base,
      () => {
        const resolvedValue = toValue(size)
        return Object.hasOwn(ui.tw.icon.sizes, resolvedValue) ? ui.tw.icon.sizes[resolvedValue] : ''
      },
    ])
  }
}
