import { Box } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(start, end, { orientation = 'horizontal' } = {}) {
    super([
      start,
      end,
    ])
    const resolved = recipeKey(orientation, ui.tw.splitter, 'horizontal')
    this.attr('role', 'group').attr('aria-orientation', resolved)
    this.class(mapOption(resolved, (key) => ui.tw.splitter[key]))
  }
}
