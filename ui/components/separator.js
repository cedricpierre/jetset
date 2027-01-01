import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Separator extends Box {
  constructor({ orientation = 'horizontal' } = {}) {
    super('', 'div')
    const resolved =
      isReactive(orientation) || typeof orientation === 'function'
        ? () => {
            const key = toValue(orientation)
            return Object.hasOwn(ui.tw.separator, key) ? key : 'horizontal'
          }
        : Object.hasOwn(ui.tw.separator, orientation)
          ? orientation
          : 'horizontal'
    this.attr('role', 'separator')
    this.attr('aria-orientation', resolved)
    this.class(
      typeof resolved === 'function'
        ? () => ui.tw.separator[toValue(resolved)]
        : ui.tw.separator[resolved],
    )
  }
}
