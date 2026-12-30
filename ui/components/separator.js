import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  #orientation

  constructor({ orientation = 'horizontal' } = {}) {
    super('', 'div')
    this.#orientation = reactive(orientation)
    this.attr('role', 'separator')
    this.attr('aria-orientation', this.#orientation)
    this.class(
      reactive(() => ui.tw.separator[this.#orientation.value] ?? ui.tw.separator.horizontal),
    )
  }
}
