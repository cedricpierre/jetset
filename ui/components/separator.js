import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({ orientation = 'horizontal' } = {}) {
    super('', 'div')
    const resolved = () => {
      const key = toValue(orientation)
      return Object.hasOwn(ui.tw.separator, key) ? key : 'horizontal'
    }
    this.attr('role', 'separator')
    this.attr('aria-orientation', resolved)
    this.class(() => ui.tw.separator[resolved()])
  }
}
