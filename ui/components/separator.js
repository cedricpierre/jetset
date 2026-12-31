import { Box } from '../../dist/index.js'
import { mapOption, recipeKey } from './options.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({ orientation = 'horizontal' } = {}) {
    super('', 'div')
    const resolved = recipeKey(orientation, ui.tw.separator, 'horizontal')
    this.attr('role', 'separator')
    this.attr('aria-orientation', resolved)
    this.class(mapOption(resolved, (key) => ui.tw.separator[key]))
  }
}
