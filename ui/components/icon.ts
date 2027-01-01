import { Box, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

const icons: Readonly<Record<string, string>> = {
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
  constructor(
    name: Value<string>,
    {
      label = '',
      size = 'md',
    }: { label?: Value<string>; size?: Value<keyof typeof ui.tw.icon.sizes> } = {},
  ) {
    super(() => icons[toValue(name)], 'span')
    this.attr('aria-hidden', () => !toValue(label))
    this.attr('aria-label', label)
    this.class([ui.tw.icon.base, () => ui.tw.icon.sizes[toValue(size)]])
  }
}
