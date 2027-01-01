import { Box, isReactive, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(start, end, { orientation = 'horizontal' } = {}) {
    super([start, end])
    const resolved =
      isReactive(orientation) || typeof orientation === 'function'
        ? () => {
            const key = toValue(orientation)
            return Object.hasOwn(ui.tw.splitter, key) ? key : 'horizontal'
          }
        : Object.hasOwn(ui.tw.splitter, orientation)
          ? orientation
          : 'horizontal'
    this.attr('role', 'group').attr('aria-orientation', resolved)
    this.class(
      typeof resolved === 'function'
        ? () => ui.tw.splitter[toValue(resolved)]
        : ui.tw.splitter[resolved],
    )
  }
}
