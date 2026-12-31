import { Box } from '../../dist/index.js'
import { mapOption } from './options.js'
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
      mapOption(name, (value) => (Object.hasOwn(icons, value) ? icons[value] : value)),
      'span',
    )
    this.attr(
      'aria-hidden',
      mapOption(label, (value) => !value),
    )
    this.attr('aria-label', label)
    this.class([
      ui.tw.icon.base,
      mapOption(size, (value) =>
        Object.hasOwn(ui.tw.icon.sizes, value) ? ui.tw.icon.sizes[value] : '',
      ),
    ])
  }
}
