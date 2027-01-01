import { Box, toValue } from '../../dist/index.js'
import { ui } from './theme.js'

export class Splitter extends Box {
  constructor(start, end, { orientation = 'horizontal' } = {}) {
    super([start, end])
    const resolved = () => {
      const key = toValue(orientation)
      return Object.hasOwn(ui.tw.splitter, key) ? key : 'horizontal'
    }
    this.attr('role', 'group').attr('aria-orientation', resolved)
    this.class(() => ui.tw.splitter[resolved()])
  }
}
