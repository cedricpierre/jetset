import { Box, reactive } from '../../dist/index.js'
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
  #name

  #label

  #size

  constructor(name, { label = '', size = '1em' } = {}) {
    const nameState = reactive(name)
    const labelState = reactive(label)
    const sizeState = reactive(size)
    super(() => icons[this.#name.value] ?? this.#name.value, 'span')
    this.#name = nameState
    this.#label = labelState
    this.#size = sizeState
    this.attr('aria-hidden', () => (this.#label.value ? 'false' : 'true'))
    this.attr('aria-label', this.#label)
    this.class([
      ui.tw.icon.base,
      reactive(() =>
        this.#size.value === '1em' ? '' : (ui.tw.icon.sizes[this.#size.value] ?? ''),
      ),
    ])
  }
}
