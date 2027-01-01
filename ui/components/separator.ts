import { Box, toValue, type Value } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({
    orientation = 'horizontal',
  }: { orientation?: Value<keyof typeof ui.tw.separator> } = {}) {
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
