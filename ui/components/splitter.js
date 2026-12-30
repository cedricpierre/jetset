import { Box, reactive } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  #orientation

  constructor(start, end, { orientation = 'horizontal' } = {}) {
    super([
      start,
      end,
    ])
    this.#orientation = reactive(orientation)
    this.attr('role', 'group').attr('aria-orientation', this.#orientation)
    this.class(
      reactive(() =>
        this.#orientation.value === 'horizontal'
          ? ui.tw.splitter.horizontal
          : ui.tw.splitter.vertical,
      ),
    )
  }
}
