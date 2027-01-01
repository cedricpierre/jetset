import { Box, isReactive, toValue } from '../../dist/index.js'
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
    super(
      isReactive(name) || typeof name === 'function'
        ? () => {
            const resolvedValue = toValue(name)
            return Object.hasOwn(icons, resolvedValue) ? icons[resolvedValue] : resolvedValue
          }
        : Object.hasOwn(icons, name)
          ? icons[name]
          : name,
      'span',
    )
    this.attr(
      'aria-hidden',
      isReactive(label) || typeof label === 'function' ? () => !toValue(label) : !label,
    )
    this.attr('aria-label', label)
    this.class([
      ui.tw.icon.base,
      isReactive(size) || typeof size === 'function'
        ? () => {
            const resolvedValue = toValue(size)
            return Object.hasOwn(ui.tw.icon.sizes, resolvedValue)
              ? ui.tw.icon.sizes[resolvedValue]
              : ''
          }
        : Object.hasOwn(ui.tw.icon.sizes, size)
          ? ui.tw.icon.sizes[size]
          : '',
    ])
  }
}
